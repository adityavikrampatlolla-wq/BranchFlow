import asyncio
import os
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

from backend.config import DEFAULT_BRANCH_ID, SERVICES_FILE
from backend.models.schemas import (
    BranchInfo, StaffInfo, ServiceInfo, BranchLiveState, ForecastResponse,
    SurgeEvent, Recommendation, SimulationRequest, SimulationResponse,
    ActionSimulationRequest, CustomerIntentRequest, CustomerIntentResponse,
    DecisionLogEntry, AIHealth
)
from backend.models.forecasting import forecaster
from backend.engines.live_state import state_manager
from backend.engines.simulation import run_what_if_simulation
from backend.engines.customer_assistant import assistant_engine
from backend.engines.branch_routing import rank_branches_for_customer
from backend.services.websocket_manager import ws_manager
from backend.services.ai_explainer import ai_explainer

# Background tick task
sim_task = None

async def simulation_loop():
    while True:
        await asyncio.sleep(3.0) # Tick every 3 seconds
        if state_manager.is_simulation_running:
            state_manager.tick_simulation_clock(DEFAULT_BRANCH_ID)
            live_data = state_manager.live_states[DEFAULT_BRANCH_ID].dict()
            await ws_manager.broadcast_live_state(DEFAULT_BRANCH_ID, live_data)

@asynccontextmanager
async def lifespan(app: FastAPI):
    global sim_task
    print("Starting up BranchFlow Intelligence Engine...")
    # Train ML Models on startup
    forecaster.train_models()
    # Launch simulation clock background task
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

# Enable CORS for local Vite dev server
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

@app.get("/api/branches", response_model=List[BranchInfo])
def get_branches():
    return [BranchInfo(**b) for b in state_manager.branches.values()]

@app.get("/api/branch/{branch_id}/overview", response_model=BranchLiveState)
def get_branch_overview(branch_id: str = DEFAULT_BRANCH_ID):
    if branch_id not in state_manager.live_states:
        raise HTTPException(status_code=404, detail="Branch not found")
    return state_manager.live_states[branch_id]

@app.get("/api/branch/{branch_id}/forecast", response_model=ForecastResponse)
def get_branch_forecast(branch_id: str = DEFAULT_BRANCH_ID):
    state = state_manager.live_states.get(branch_id, state_manager.live_states[DEFAULT_BRANCH_ID])
    
    # Run ML Forecaster
    fc = forecaster.forecast_demand(
        hour=state_manager.sim_hour,
        minute=state_manager.sim_minute,
        day_of_week=2, # Wednesday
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

@app.post("/api/customer/intent", response_model=CustomerIntentResponse)
def customer_intent(req: CustomerIntentRequest):
    return assistant_engine.process_intent(req)

@app.post("/api/branches/recommend")
def recommend_branches(lat: float = 17.4100, lon: float = 78.4500, specialist: bool = False):
    return rank_branches_for_customer(list(state_manager.branches.values()), user_lat=lat, user_lon=lon, specialist_required=specialist)

@app.websocket("/ws/branch/{branch_id}")
async def websocket_endpoint(websocket: WebSocket, branch_id: str):
    await ws_manager.connect(websocket, branch_id)
    try:
        # Send initial state immediately
        if branch_id in state_manager.live_states:
            await websocket.send_json(state_manager.live_states[branch_id].dict())
        while True:
            msg = await websocket.receive_text()
            # Echo or process client messages if needed
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, branch_id)
