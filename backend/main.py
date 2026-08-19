import asyncio
import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

from backend.config import DEFAULT_BRANCH_ID, SERVICES_FILE
from backend.models.schemas import (
    BranchInfo, CustomerBranchItem, AccountOpeningType, StaffInfo, ServiceInfo,
    BranchLiveState, ForecastResponse, SurgeEvent, Recommendation, SimulationRequest,
    SimulationResponse, ActionSimulationRequest, CustomerIntentRequest, CustomerIntentResponse,
    DecisionLogEntry, AIHealth, ServiceLoadItem, ServiceLoadResponse,
    OperatorLoginRequest, OperatorLoginResponse, OperatorUpdatePayload
)
from backend.models.forecasting import forecaster
from backend.engines.live_state import state_manager, DEMO_OPERATORS
from backend.engines.simulation import run_what_if_simulation
from backend.engines.customer_assistant import assistant_engine
from backend.engines.branch_routing import rank_branches_for_customer, haversine_distance
from backend.services.websocket_manager import ws_manager
from backend.services.ai_explainer import ai_explainer

sim_task = None

async def simulation_loop():
    while True:
        await asyncio.sleep(60.0)  # 1 minute gap between ticks for clean demo presentation
        if state_manager.is_simulation_running:
            state_manager.tick_simulation_clock(DEFAULT_BRANCH_ID)
            live_data = state_manager.live_states[DEFAULT_BRANCH_ID].dict()
            await ws_manager.broadcast_live_state(DEFAULT_BRANCH_ID, live_data)

@asynccontextmanager
async def lifespan(app: FastAPI):
    global sim_task
    print("Starting up BranchFlow Intelligence Engine...")
    forecaster.train_models()
    sim_task = asyncio.create_task(simulation_loop())
    yield
    print("Shutting down BranchFlow Intelligence Engine...")
    if sim_task:
        sim_task.cancel()

app = FastAPI(
    title="BranchFlow Intelligence Engine",
    description="AI-powered Branch Decision and Customer Flow Orchestrator API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def get_health():
    return {"status": "ok", "app": "BranchFlow Intelligence Engine", "version": "1.0.0"}

# ==========================================
# CUSTOMER-SAFE API ENDPOINTS (No internal staff data)
# ==========================================

@app.get("/api/customer/branches", response_model=List[CustomerBranchItem])
def get_customer_branches(lat: float = 17.4100, lon: float = 78.4500):
    results = []
    for b in state_manager.branches.values():
        b_id = b["branch_id"]
        b_lat = float(b["latitude"])
        b_lon = float(b["longitude"])
        dist = haversine_distance(lat, lon, b_lat, b_lon)
        
        live_st = state_manager.live_states.get(b_id)
        wait = live_st.average_wait if live_st else 8.0
        
        status = "Good availability" if wait < 8.0 else ("Moderate demand" if wait < 15.0 else "High demand")
        
        results.append(CustomerBranchItem(
            branch_id=b_id,
            branch_name=b["branch_name"],
            city=b["city"],
            area=b["area"],
            latitude=b_lat,
            longitude=b_lon,
            distance_km=dist,
            estimated_wait_minutes=wait,
            service_available=True,
            availability_status=status
        ))
    
    results.sort(key=lambda x: x.distance_km)
    return results

@app.get("/api/customer/services")
def get_customer_services():
    if os.path.exists(SERVICES_FILE):
        with open(SERVICES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

@app.get("/api/customer/account-types", response_model=List[AccountOpeningType])
def get_account_opening_types():
    return [
        AccountOpeningType(
            account_type_id="ACC_SAVINGS",
            title="Regular Savings Account",
            subtitle="Ideal for daily transactions, digital banking & high-yield savings.",
            estimated_minutes=20,
            digital_available=False,
            branch_required=True,
            documents=["Aadhaar Card / Passport", "PAN Card", "2 Passport Photographs", "Initial Deposit Slip"],
            benefits=["Free Debit Card", "Instant Mobile Banking Access", "Zero balance maintenance for salary accounts"]
        ),
        AccountOpeningType(
            account_type_id="ACC_CURRENT",
            title="Business Current Account",
            subtitle="Tailored for business owners, traders & commercial transactions.",
            estimated_minutes=30,
            digital_available=False,
            branch_required=True,
            documents=["Business Registration Certificate", "GST Registration", "PAN Card of Entity", "Address Proof"],
            benefits=["Unlimited Cash Deposits", "Dedicated Relationship Manager", "Custom Merchant POS"]
        ),
        AccountOpeningType(
            account_type_id="ACC_STUDENT",
            title="Student & Youth Savings Account",
            subtitle="Zero balance account for students under 25 years with digital perks.",
            estimated_minutes=15,
            digital_available=True,
            branch_required=False,
            documents=["Student ID / College Bonafide", "Aadhaar Card", "PAN / Parent ID"],
            benefits=["Zero Minimum Balance", "Free Virtual Debit Card", "Cashback on Educational Subscriptions"]
        )
    ]

@app.post("/api/customer/intent", response_model=CustomerIntentResponse)
def customer_intent(req: CustomerIntentRequest):
    return assistant_engine.process_intent(req)

@app.post("/api/customer/branch-recommendation")
def customer_branch_recommendation(lat: float = 17.4100, lon: float = 78.4500, specialist: bool = False):
    return rank_branches_for_customer(
        list(state_manager.branches.values()),
        user_lat=lat,
        user_lon=lon,
        specialist_required=specialist,
        live_states_map=state_manager.live_states
    )

# ==========================================
# ADMIN OPERATIONAL API ENDPOINTS
# ==========================================

@app.get("/api/branches", response_model=List[BranchInfo])
def get_branches():
    return [BranchInfo(**b) for b in state_manager.branches.values()]

@app.get("/api/branch/{branch_id}/overview", response_model=BranchLiveState)
def get_branch_overview(branch_id: str = DEFAULT_BRANCH_ID):
    if branch_id not in state_manager.live_states:
        raise HTTPException(status_code=404, detail="Branch not found")
    return state_manager.live_states[branch_id]

@app.get("/api/branch/{branch_id}/service-load", response_model=ServiceLoadResponse)
def get_service_load(branch_id: str = DEFAULT_BRANCH_ID):
    if branch_id not in state_manager.live_states:
        raise HTTPException(status_code=404, detail="Branch not found")
    state = state_manager.live_states[branch_id]
    primary = next((s.service_id for s in state.service_loads if s.is_primary_bottleneck), None)
    return ServiceLoadResponse(
        branch_id=branch_id,
        timestamp=state.timestamp,
        primary_bottleneck=primary,
        services=state.service_loads
    )

@app.get("/api/branch/{branch_id}/forecast", response_model=ForecastResponse)
def get_branch_forecast(branch_id: str = DEFAULT_BRANCH_ID):
    state = state_manager.live_states.get(branch_id, state_manager.live_states[DEFAULT_BRANCH_ID])
    
    fc = forecaster.forecast_demand(
        hour=state_manager.sim_hour,
        minute=state_manager.sim_minute,
        day_of_week=2,
        active_staff=state.active_staff,
        lag_15m=state.arrivals_last_15m,
        lag_30m=state.arrivals_last_15m * 2
    )

    history = [
        {"time": "10:45 AM", "actual": 10, "forecast": 11},
        {"time": "11:00 AM", "actual": 12, "forecast": 12},
        {"time": "11:15 AM", "actual": 15, "forecast": 14},
        {"time": "11:30 AM", "actual": 14, "forecast": 14},
        {"time": "11:42 AM", "actual": state.arrivals_last_15m, "forecast": fc["forecast_15m"]},
    ]

    trend = [
        {"time": "11:45 AM", "forecast": fc["forecast_15m"], "upper": fc["forecast_15m"] + 3, "lower": max(0, fc["forecast_15m"] - 3)},
        {"time": "12:00 PM", "forecast": fc["forecast_30m"], "upper": fc["forecast_30m"] + 5, "lower": max(0, fc["forecast_30m"] - 5)},
        {"time": "12:15 PM", "forecast": fc["forecast_60m"], "upper": fc["forecast_60m"] + 7, "lower": max(0, fc["forecast_60m"] - 7)},
    ]

    return ForecastResponse(
        branch_id=branch_id,
        forecast_timestamp=state.timestamp,
        mae=fc["mae"],
        forecasts=[
            {"interval_minutes": 15, "predicted_arrivals": fc["forecast_15m"], "predicted_workload_minutes": fc["workload_minutes"] * 0.25, "confidence_level": "HIGH"},
            {"interval_minutes": 30, "predicted_arrivals": fc["forecast_30m"], "predicted_workload_minutes": fc["workload_minutes"] * 0.50, "confidence_level": "HIGH"},
            {"interval_minutes": 60, "predicted_arrivals": fc["forecast_60m"], "predicted_workload_minutes": fc["workload_minutes"], "confidence_level": "HIGH"},
        ],
        past_60m_history=history,
        next_60m_trend=trend,
        primary_driver="Account Services + KYC",
        peak_expected_time="12:15 PM"
    )

@app.get("/api/branch/{branch_id}/services")
def get_branch_services(branch_id: str = DEFAULT_BRANCH_ID):
    if os.path.exists(SERVICES_FILE):
        with open(SERVICES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

@app.get("/api/branch/{branch_id}/staff")
def get_branch_staff(branch_id: str = DEFAULT_BRANCH_ID):
    return state_manager.staff.get(branch_id, [])

@app.get("/api/branch/{branch_id}/recommendations")
def get_branch_recommendations(branch_id: str = DEFAULT_BRANCH_ID):
    state = state_manager.live_states.get(branch_id, state_manager.live_states[DEFAULT_BRANCH_ID])
    if state.active_recommendation:
        return [state.active_recommendation]
    
    rec = generate_staff_recommendation(state_manager.staff.get(branch_id, []), "Account Services", state.average_wait, state.queue_length)
    return [rec] if rec else []

@app.get("/api/branch/{branch_id}/decision-log", response_model=List[DecisionLogEntry])
def get_decision_log(branch_id: str = DEFAULT_BRANCH_ID):
    return state_manager.decision_logs

@app.get("/api/branch/{branch_id}/ai-health", response_model=AIHealth)
def get_ai_health(branch_id: str = DEFAULT_BRANCH_ID):
    return AIHealth(
        forecast_model_status="Ready",
        surge_detection_status="Active",
        recommendation_engine_status="Active",
        customer_ai_status="Active",
        knowledge_base_status="Loaded",
        websocket_status="Connected",
        forecast_mae=forecaster.mae
    )

@app.post("/api/simulate/surge", response_model=SurgeEvent)
def simulate_surge(branch_id: str = DEFAULT_BRANCH_ID):
    state = state_manager.trigger_surge(branch_id)
    return SurgeEvent(
        surge_detected=True,
        surge_severity="CRITICAL",
        baseline_arrivals=15,
        actual_arrivals=27,
        deviation_percent=80.0,
        queue_before=8,
        queue_after=27,
        pressure_before=48.0,
        pressure_after=91.0,
        wait_before=6.8,
        wait_after=24.8,
        root_cause_breakdown={
            "Account Services": 0.43,
            "KYC Update": 0.29,
            "Cash Transactions": 0.18,
            "Loans & Advisory": 0.10
        },
        detected_at=state.timestamp
    )

@app.post("/api/simulate/action", response_model=SimulationResponse)
def simulate_action(req: ActionSimulationRequest):
    state_manager.apply_action(req.branch_id, req.staff_id, req.target_service)
    return SimulationResponse(
        baseline_wait=24.8,
        simulated_wait=10.3,
        baseline_queue=27,
        simulated_queue=12,
        baseline_pressure=91.0,
        simulated_pressure=62.0,
        baseline_abandonment=0.18,
        simulated_abandonment=0.07,
        baseline_sla_risk=0.88,
        simulated_sla_risk=0.35,
        impact_score=0.85
    )

@app.post("/api/simulate/what-if", response_model=SimulationResponse)
def simulate_what_if(req: SimulationRequest):
    state = state_manager.live_states.get(req.branch_id, state_manager.live_states[DEFAULT_BRANCH_ID])
    return run_what_if_simulation(req, current_queue=state.queue_length, current_wait=state.average_wait)

# ==========================================
# BRANCH OPERATOR API ENDPOINTS
# ==========================================

@app.post("/api/operator/login", response_model=OperatorLoginResponse)
def operator_login(req: OperatorLoginRequest):
    if req.operator_id in DEMO_OPERATORS:
        op = DEMO_OPERATORS[req.operator_id]
        if req.password == op["password"]:
            return OperatorLoginResponse(
                operator_id=req.operator_id,
                branch_id=op["branch_id"],
                branch_name=op["branch_name"],
                role="BRANCH_OPERATOR"
            )
    raise HTTPException(status_code=401, detail="Invalid operator credentials. Demo credentials: KUK-OP-001 / branchflow123")

@app.get("/api/operator/me")
def operator_me(operator_id: str = "KUK-OP-001"):
    if operator_id in DEMO_OPERATORS:
        op = DEMO_OPERATORS[operator_id]
        return {
            "operator_id": operator_id,
            "branch_id": op["branch_id"],
            "branch_name": op["branch_name"],
            "role": "BRANCH_OPERATOR"
        }
    raise HTTPException(status_code=404, detail="Operator not found")

@app.get("/api/operator/live-state")
def get_operator_live_state(branch_id: str):
    if branch_id not in state_manager.live_states:
        raise HTTPException(status_code=404, detail="Branch state not found")
    return state_manager.live_states[branch_id]

@app.post("/api/operator/live-update")
async def submit_operator_live_update(payload: OperatorUpdatePayload):
    try:
        updated_state = state_manager.apply_operator_update(payload)
        await ws_manager.broadcast_live_state(payload.branch_id, updated_state.dict())
        return {
            "status": "success",
            "message": f"Live operational state updated for branch {payload.branch_id}",
            "state": updated_state
        }
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to submit live update: {str(e)}")

@app.get("/api/operator/update-history")
def get_operator_update_history(branch_id: str):
    return state_manager.get_update_history(branch_id)

@app.post("/api/operator/clear-live-override")
async def clear_live_override(branch_id: str = Query(..., description="Branch ID to clear live override for")):
    restored_state = state_manager.clear_live_override(branch_id)
    await ws_manager.broadcast_live_state(branch_id, restored_state.dict())
    return {
        "status": "success",
        "message": f"Live override cleared for branch {branch_id}. Restored baseline simulation.",
        "state": restored_state
    }

@app.post("/api/demo/start")
def demo_start():
    state_manager.is_simulation_running = True
    return {"status": "started", "simulation_running": True}

@app.post("/api/demo/stop")
def demo_stop():
    state_manager.is_simulation_running = False
    return {"status": "paused", "simulation_running": False}

@app.post("/api/demo/reset")
def demo_reset():
    state_manager.reset_demo(DEFAULT_BRANCH_ID)
    return {"status": "reset", "branch_id": DEFAULT_BRANCH_ID}

@app.websocket("/ws/branch/{branch_id}")
async def websocket_endpoint(websocket: WebSocket, branch_id: str):
    await ws_manager.connect(websocket, branch_id)
    try:
        if branch_id in state_manager.live_states:
            await websocket.send_json(state_manager.live_states[branch_id].dict())
        while True:
            msg = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, branch_id)
