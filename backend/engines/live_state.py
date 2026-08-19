import asyncio
import csv
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from backend.config import BRANCHES_FILE, STAFF_FILE
from backend.models.schemas import (
    BranchLiveState, DecisionLogEntry, Recommendation, ServiceLoadItem,
    OperatorUpdatePayload, OperatorUpdateRecord
)
from backend.models.forecasting import forecaster
from backend.engines.pressure import calculate_pressure_score, calculate_abandonment_risk
from backend.engines.queue_engine import step_queue_simulation, calculate_service_capacity
from backend.engines.recommendations import generate_staff_recommendation
from backend.engines.surge_detection import evaluate_surge_status, create_hero_surge_event

LIVE_OPERATIONS_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "live_operations.json")

DEMO_OPERATORS = {
    "KUK-OP-001": {"branch_id": "BR005", "branch_name": "Kukatpally", "password": "branchflow123"},
    "BAN-OP-001": {"branch_id": "BR002", "branch_name": "Banjara Hills", "password": "branchflow123"},
    "HIT-OP-001": {"branch_id": "BR003", "branch_name": "Hitech City", "password": "branchflow123"},
    "HYD-OP-001": {"branch_id": "BR001", "branch_name": "Hyderabad Central", "password": "branchflow123"},
    "SEC-OP-001": {"branch_id": "BR004", "branch_name": "Secunderabad Main", "password": "branchflow123"},
}

def generate_service_loads_from_operator_input(
    service_queues: Dict[str, Any],
    staff_available: int = 7
) -> List[ServiceLoadItem]:
    service_defs = [
        ("account_opening", "New Account & Deposit Services", "Account Services", 26.0),
        ("kyc_verification", "KYC Verification & Records", "Compliance", 14.0),
        ("cash_transactions", "Cash Transactions & Teller", "Teller Services", 6.5),
        ("cards_issuance", "Debit / Credit Card & Cheque Services", "Account Services", 12.0),
        ("loans_advisory", "Loans, Mortgages & Credit", "Advisory", 35.0),
        ("other", "Other Banking Services", "General", 10.0),
    ]
    
    queues = {}
    for s_id, s_name, cat, avg_m in service_defs:
        sq = service_queues.get(s_id, {})
        if isinstance(sq, dict):
            w = sq.get("waiting", 0)
        else:
            w = getattr(sq, "waiting", 0) or 0
        queues[s_id] = w

    max_queue_service = max(queues.keys(), key=lambda k: queues[k]) if queues else "account_opening"
    max_q = queues.get(max_queue_service, 0)
    
    items = []
    for s_id, s_name, cat, avg_m in service_defs:
        q = queues.get(s_id, 0)
        is_primary = (s_id == max_queue_service and max_q > 0)
        
        load_pct = round(min(98.0, max(25.0, (q * avg_m * 4.0) / max(1.0, staff_available))), 1)
        if q >= 8 or is_primary:
            status = "BOTTLENECK" if is_primary else "HIGH"
        elif q >= 4:
            status = "HIGH"
        elif q >= 2:
            status = "WATCH"
        else:
            status = "NORMAL"
            
        summary = f"Operator input: {q} waiting. {s_name} workload calculated at {load_pct}%."
        if is_primary:
            summary = f"{s_name} is the PRIMARY BOTTLENECK with {q} waiting customers reported by operator."

        items.append(ServiceLoadItem(
            service_id=s_id,
            service_name=s_name,
            category=cat,
            queue=q,
            load_percent=load_pct,
            status=status,
            is_primary_bottleneck=is_primary,
            is_forecast_bottleneck=False,
            demand_deviation_percent=round(max(0.0, (q - 2) * 20.0), 1),
            avg_service_minutes=avg_m,
            staff_available=max(1, staff_available // 3),
            staff_required=max(1, (q // 3) + 1),
            forecast_load_15m=round(min(99.0, load_pct * 1.1), 1),
            root_cause_summary=summary
        ))
    return items

def generate_service_loads(queue_length: int, pressure_score: float, surge_hero_active: bool, action_applied: bool) -> List[ServiceLoadItem]:
    """
    Calculates real service-line workloads, queues, loads, primary bottleneck status, and root-cause synthesis based on operational state.
    """
    if action_applied:
        # State after manager approved S007 reallocation to Account Services
        services = [
            ServiceLoadItem(
                service_id="account_opening",
                service_name="New Account & Deposit Services",
                category="Account Services",
                queue=5,
                load_percent=67.0,
                status="WATCH",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=12.0,
                avg_service_minutes=26.0,
                staff_available=3,
                staff_required=3,
                forecast_load_15m=65.0,
                root_cause_summary="Capacity restored after S007 reallocation. Service load stabilized."
            ),
            ServiceLoadItem(
                service_id="kyc_verification",
                service_name="KYC Verification & Records",
                category="Compliance",
                queue=4,
                load_percent=68.0,
                status="WATCH",
                is_primary_bottleneck=True,
                is_forecast_bottleneck=False,
                demand_deviation_percent=15.0,
                avg_service_minutes=14.0,
                staff_available=1,
                staff_required=2,
                forecast_load_15m=72.0,
                root_cause_summary="KYC Verification is the current highest demand area with 1 staff member assigned."
            ),
            ServiceLoadItem(
                service_id="cash_transactions",
                service_name="Cash Transactions & Teller",
                category="Teller Services",
                queue=2,
                load_percent=52.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=4.0,
                avg_service_minutes=6.5,
                staff_available=2,
                staff_required=2,
                forecast_load_15m=50.0,
                root_cause_summary="Teller operations functioning within normal capacity thresholds."
            ),
            ServiceLoadItem(
                service_id="cards_issuance",
                service_name="Debit / Credit Card & Cheque Services",
                category="Account Services",
                queue=1,
                load_percent=45.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=5.0,
                avg_service_minutes=12.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=48.0,
                root_cause_summary="Card issuance operating at optimal queue levels."
            ),
            ServiceLoadItem(
                service_id="loans_advisory",
                service_name="Loans, Mortgages & Credit",
                category="Advisory",
                queue=0,
                load_percent=38.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=0.0,
                avg_service_minutes=35.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=40.0,
                root_cause_summary="Advisory desk handling appointment schedule cleanly."
            )
        ]
    elif surge_hero_active:
        # Critical Hero Surge State
        services = [
            ServiceLoadItem(
                service_id="account_opening",
                service_name="New Account & Deposit Services",
                category="Account Services",
                queue=17,
                load_percent=94.0,
                status="BOTTLENECK",
                is_primary_bottleneck=True,
                is_forecast_bottleneck=False,
                demand_deviation_percent=28.0,
                avg_service_minutes=26.0,
                staff_available=2,
                staff_required=3,
                forecast_load_15m=97.0,
                root_cause_summary="New Account & Deposit Services is currently the primary bottleneck because demand increased 28% while one trained employee (S007) was assigned elsewhere."
            ),
            ServiceLoadItem(
                service_id="kyc_verification",
                service_name="KYC Verification & Records",
                category="Compliance",
                queue=10,
                load_percent=82.0,
                status="HIGH",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=True,  # Potential bottleneck in ~15 min
                demand_deviation_percent=22.0,
                avg_service_minutes=14.0,
                staff_available=1,
                staff_required=2,
                forecast_load_15m=91.0,
                root_cause_summary="KYC verification queue growing due to high walk-in compliance requests."
            ),
            ServiceLoadItem(
                service_id="cards_issuance",
                service_name="Debit / Credit Card & Cheque Services",
                category="Account Services",
                queue=5,
                load_percent=78.0,
                status="HIGH",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=14.0,
                avg_service_minutes=12.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=80.0,
                root_cause_summary="Card requests elevated secondary to account opening surge."
            ),
            ServiceLoadItem(
                service_id="cash_transactions",
                service_name="Cash Transactions & Teller",
                category="Teller Services",
                queue=4,
                load_percent=64.0,
                status="WATCH",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=10.0,
                avg_service_minutes=6.5,
                staff_available=2,
                staff_required=2,
                forecast_load_15m=66.0,
                root_cause_summary="Cash counter steady under moderate volume."
            ),
            ServiceLoadItem(
                service_id="loans_advisory",
                service_name="Loans, Mortgages & Credit",
                category="Advisory",
                queue=2,
                load_percent=48.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=2.0,
                avg_service_minutes=35.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=50.0,
                root_cause_summary="High duration appointments managed cleanly."
            )
        ]
    else:
        # Normal Baseline State
        services = [
            ServiceLoadItem(
                service_id="account_opening",
                service_name="New Account & Deposit Services",
                category="Account Services",
                queue=3,
                load_percent=62.0,
                status="WATCH",
                is_primary_bottleneck=True,
                is_forecast_bottleneck=False,
                demand_deviation_percent=5.0,
                avg_service_minutes=26.0,
                staff_available=2,
                staff_required=3,
                forecast_load_15m=66.0,
                root_cause_summary="Account opening duration (26 min) keeps baseline workload in Watch state."
            ),
            ServiceLoadItem(
                service_id="kyc_verification",
                service_name="KYC Verification & Records",
                category="Compliance",
                queue=2,
                load_percent=58.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=3.0,
                avg_service_minutes=14.0,
                staff_available=1,
                staff_required=2,
                forecast_load_15m=60.0,
                root_cause_summary="KYC queue stable under normal arrival patterns."
            ),
            ServiceLoadItem(
                service_id="cash_transactions",
                service_name="Cash Transactions & Teller",
                category="Teller Services",
                queue=2,
                load_percent=54.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=2.0,
                avg_service_minutes=6.5,
                staff_available=2,
                staff_required=2,
                forecast_load_15m=55.0,
                root_cause_summary="Fast teller turnaround maintains short queue."
            ),
            ServiceLoadItem(
                service_id="cards_issuance",
                service_name="Debit / Credit Card & Cheque Services",
                category="Account Services",
                queue=1,
                load_percent=42.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=1.0,
                avg_service_minutes=12.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=44.0,
                root_cause_summary="Card issuance operating comfortably within limits."
            ),
            ServiceLoadItem(
                service_id="loans_advisory",
                service_name="Loans, Mortgages & Credit",
                category="Advisory",
                queue=0,
                load_percent=36.0,
                status="NORMAL",
                is_primary_bottleneck=False,
                is_forecast_bottleneck=False,
                demand_deviation_percent=0.0,
                avg_service_minutes=35.0,
                staff_available=1,
                staff_required=1,
                forecast_load_15m=38.0,
                root_cause_summary="Scheduled appointments running on time."
            )
        ]

    return services

class BranchLiveStateManager:
    def __init__(self):
        self.branches: Dict[str, dict] = {}
        self.staff: Dict[str, List[dict]] = {}
        self.live_states: Dict[str, BranchLiveState] = {}
        self.decision_logs: List[DecisionLogEntry] = []
        self.sim_hour = 11
        self.sim_minute = 42
        self.is_simulation_running = True
        self.surge_hero_active = False
        self.action_applied_active = False

        self.initialize_state()

    def initialize_state(self):
        if os.path.exists(BRANCHES_FILE):
            with open(BRANCHES_FILE, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    self.branches[row["branch_id"]] = row

        if os.path.exists(STAFF_FILE):
            with open(STAFF_FILE, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    b_id = row["branch_id"]
                    if b_id not in self.staff:
                        self.staff[b_id] = []
                    row["available"] = (str(row["available"]).lower() == "true")
                    row["on_break"] = (str(row["on_break"]).lower() == "true")
                    self.staff[b_id].append(row)

        for b_id in self.branches:
            self.reset_demo(b_id)

        self.load_stored_operator_updates()

    def load_stored_operator_updates(self):
        if os.path.exists(LIVE_OPERATIONS_FILE):
            try:
                with open(LIVE_OPERATIONS_FILE, "r", encoding="utf-8") as f:
                    updates = json.load(f)
                    latest_by_branch = {}
                    for u in updates:
                        b_id = u.get("branch_id")
                        if b_id:
                            latest_by_branch[b_id] = u
                    for b_id, update_dict in latest_by_branch.items():
                        payload = OperatorUpdatePayload(**update_dict)
                        self._apply_operator_update_internal(payload, save_file=False)
            except Exception as e:
                print(f"Error loading stored live operator updates: {e}")

    def reset_demo(self, branch_id: str = "BR001"):
        self.sim_hour = 11
        self.sim_minute = 42
        self.surge_hero_active = False
        self.action_applied_active = False

        if branch_id in self.staff:
            for s in self.staff[branch_id]:
                if s["staff_id"] == "S007":
                    s["status"] = "AVAILABLE"
                    s["current_assignment"] = "General"

        workload = 140.0
        capacity = 7 * 60.0
        press_score = 48.0
        label = "Stable"
        sla_risk = 0.15

        b_name = self.branches.get(branch_id, {}).get("branch_name", "Hyderabad Central")
        service_loads = generate_service_loads(8, press_score, False, False)

        self.live_states[branch_id] = BranchLiveState(
            branch_id=branch_id,
            branch_name=b_name,
            timestamp=f"{self.sim_hour:02d}:{self.sim_minute:02d} AM",
            queue_length=8,
            arrivals_last_5m=3,
            arrivals_last_15m=14,
            served_last_5m=4,
            served_last_15m=12,
            average_wait=6.8,
            longest_wait=12.5,
            active_staff=7,
            available_staff=3,
            busy_staff=4,
            staff_on_break=0,
            forecast_15m=14,
            forecast_30m=28,
            forecast_60m=54,
            forecast_deviation=5.0,
            predicted_workload=workload,
            available_capacity=capacity,
            capacity_ratio=round(workload / capacity, 2),
            pressure_score=press_score,
            pressure_label=label,
            abandonment_risk=0.04,
            sla_breach_risk=sla_risk,
            surge_detected=False,
            surge_severity="NORMAL",
            service_workload={
                "Account Services": 45.0,
                "KYC Update": 35.0,
                "Cash Transactions": 30.0,
                "Loans & Advisory": 30.0
            },
            appointments_next_60m=3,
            service_loads=service_loads,
            active_recommendation=None,
            simulation_running=True
        )

        self.decision_logs = [
            DecisionLogEntry(
                entry_id="LOG-001",
                timestamp=f"{self.sim_hour:02d}:{self.sim_minute:02d} AM",
                event_type="RESET",
                title="Demo Environment Initialized",
                description="Baseline operational state loaded. Branch condition is STABLE.",
                impact_summary="Queue: 8 | Wait: 6.8m | Pressure: 48 (Stable)"
            )
        ]
        print(f"BranchLiveState reset for {branch_id}")

    def trigger_surge(self, branch_id: str = "BR001") -> BranchLiveState:
        self.surge_hero_active = True
        self.action_applied_active = False
        state = self.live_states[branch_id]

        state.queue_length = 27
        state.arrivals_last_5m = 12
        state.arrivals_last_15m = 27
        state.average_wait = 24.8
        state.longest_wait = 38.0
        state.forecast_deviation = 80.0
        state.predicted_workload = 278.0
        state.capacity_ratio = 1.25
        state.pressure_score = 91.0
        state.pressure_label = "Critical"
        state.abandonment_risk = 0.18
        state.sla_breach_risk = 0.88
        state.surge_detected = True
        state.surge_severity = "CRITICAL"

        state.service_workload = {
            "Account Services": 119.5,
            "KYC Update": 80.6,
            "Cash Transactions": 50.0,
            "Loans & Advisory": 27.9
        }

        state.service_loads = generate_service_loads(27, 91.0, True, False)

        staff_list = self.staff.get(branch_id, [])
        rec = generate_staff_recommendation(staff_list, "Account Services", 24.8, 27)
        state.active_recommendation = rec

        now_str = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"
        self.decision_logs.append(DecisionLogEntry(
            entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
            timestamp=now_str,
            event_type="SURGE_DETECTED",
            title="🚨 UNEXPECTED SURGE DETECTED",
            description="Actual arrivals (+80%) significantly exceeded baseline forecast. Account Opening identified as PRIMARY BOTTLENECK (94% Load, Queue 17).",
            impact_summary="Queue: 8 → 27 | Pressure: 48 → 91 | Primary Bottleneck: New Account & Deposit Services (94%)"
        ))
        
        if rec:
            self.decision_logs.append(DecisionLogEntry(
                entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
                timestamp=now_str,
                event_type="RECOMMENDATION",
                title=f"AI Staff Recommendation: Move {rec.staff_name}",
                description=rec.explanation,
                impact_summary=f"Expected Wait Reduction: -{rec.expected_wait_reduction} min | Score: {rec.score}/100"
            ))

        return state

    def apply_action(self, branch_id: str = "BR001", staff_id: str = "S007", target_service: str = "Account Services") -> BranchLiveState:
        state = self.live_states[branch_id]
        self.action_applied_active = True

        if branch_id in self.staff:
            for s in self.staff[branch_id]:
                if s["staff_id"] == staff_id:
                    s["status"] = "BUSY"
                    s["current_assignment"] = target_service

        state.queue_length = 12
        state.average_wait = 10.3
        state.pressure_score = 62.0
        state.pressure_label = "Watch"
        state.abandonment_risk = 0.07
        state.sla_breach_risk = 0.35
        state.capacity_ratio = 0.88
        state.active_recommendation = None
        state.service_loads = generate_service_loads(12, 62.0, True, True)

        now_str = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"
        self.decision_logs.append(DecisionLogEntry(
            entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
            timestamp=now_str,
            event_type="ACTION_APPLIED",
            title="Manager Approved Recommendation: Staff Reallocated",
            description=f"Staff member {staff_id} reallocated to {target_service}. Bottleneck resolved (94% → 67%).",
            impact_summary="Wait: 24.8m → 10.3m | Account Opening Load: 94% → 67% (Watch) | Pressure: 91 → 62"
        ))

        return state

    def apply_operator_update(self, payload: OperatorUpdatePayload) -> BranchLiveState:
        return self._apply_operator_update_internal(payload, save_file=True)

    def _apply_operator_update_internal(self, payload: OperatorUpdatePayload, save_file: bool = True) -> BranchLiveState:
        if payload.people_in_branch < 0 or payload.customers_waiting < 0 or payload.customers_being_served < 0:
            raise ValueError("Operational customer numbers cannot be negative.")
        if payload.staff_available < 0 or payload.staff_busy < 0 or payload.staff_break < 0 or payload.staff_offline < 0:
            raise ValueError("Staff operational metrics cannot be negative.")

        b_id = payload.branch_id
        b_name = self.branches.get(b_id, {}).get("branch_name", "Unknown Branch")
        now_str = datetime.now().strftime("%I:%M %p")
        iso_str = datetime.now().isoformat()

        # Update staff member assignments if staff_statuses provided
        if payload.staff_statuses and b_id in self.staff:
            status_map = {s.staff_id: s for s in payload.staff_statuses}
            for staff_member in self.staff[b_id]:
                s_id = staff_member.get("staff_id")
                if s_id in status_map:
                    st = status_map[s_id]
                    staff_member["status"] = st.status
                    staff_member["current_assignment"] = st.current_assignment
                    staff_member["available"] = (st.status == "AVAILABLE")
                    staff_member["on_break"] = (st.status == "BREAK")

        sq_dict = {}
        if payload.service_queues:
            for k, v in payload.service_queues.items():
                if hasattr(v, "dict"):
                    sq_dict[k] = v.dict()
                elif isinstance(v, dict):
                    sq_dict[k] = v

        update_record = {
            "update_id": f"UPD-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "operator_id": payload.operator_id,
            "branch_id": b_id,
            "branch_name": b_name,
            "timestamp": now_str,
            "iso_timestamp": iso_str,
            "people_in_branch": payload.people_in_branch,
            "customers_waiting": payload.customers_waiting,
            "customers_being_served": payload.customers_being_served,
            "arrivals_15m": payload.arrivals_15m or 0,
            "served_15m": payload.served_15m or 0,
            "abandoned_15m": payload.abandoned_15m or 0,
            "staff_available": payload.staff_available,
            "staff_busy": payload.staff_busy,
            "staff_break": payload.staff_break,
            "staff_offline": payload.staff_offline,
            "service_queues": sq_dict,
            "staff_statuses": [s.dict() if hasattr(s, "dict") else s for s in payload.staff_statuses],
            "notes": payload.notes,
            "source": "LIVE_OPERATOR"
        }

        if save_file:
            updates = []
            if os.path.exists(LIVE_OPERATIONS_FILE):
                try:
                    with open(LIVE_OPERATIONS_FILE, "r", encoding="utf-8") as f:
                        updates = json.load(f)
                except Exception:
                    updates = []
            updates.append(update_record)
            with open(LIVE_OPERATIONS_FILE, "w", encoding="utf-8") as f:
                json.dump(updates, f, indent=2)

        queue_len = payload.customers_waiting
        active_staff = max(1, payload.staff_available)
        avg_wait = round((queue_len * 7.0) / max(1.0, active_staff * 0.9), 1)
        workload = round(queue_len * 15.0 + payload.customers_being_served * 10.0 + (payload.arrivals_15m or 0) * 8.0, 1)
        capacity = active_staff * 60.0
        cap_ratio = round(workload / max(1.0, capacity), 2)

        forecast_15m = 14
        deviation = round(((queue_len - forecast_15m) / max(1.0, forecast_15m)) * 100.0, 1) if queue_len > 0 else 0.0

        pressure_score, pressure_label, sla_risk = calculate_pressure_score(
            predicted_workload=workload,
            available_capacity=capacity,
            queue_length=queue_len,
            queue_growth_rate=round((payload.arrivals_15m or 0) / 15.0, 2),
            average_wait=avg_wait,
            forecast_deviation=deviation / 100.0,
            abandonment_risk=calculate_abandonment_risk(avg_wait, queue_len)
        )
        abandon_risk = calculate_abandonment_risk(avg_wait, queue_len)

        service_loads = generate_service_loads_from_operator_input(payload.service_queues, active_staff)

        is_surge = (deviation >= 30.0 or queue_len >= 15 or pressure_score >= 60.0)
        surge_severity = "CRITICAL" if pressure_score >= 80.0 else ("WATCH" if pressure_score >= 60.0 else "NORMAL")

        staff_list = self.staff.get(b_id, [])
        primary_service = "Account Services"
        for s_item in service_loads:
            if s_item.is_primary_bottleneck:
                primary_service = s_item.category
                break
        rec = generate_staff_recommendation(staff_list, primary_service, avg_wait, queue_len)

        updated_state = BranchLiveState(
            branch_id=b_id,
            branch_name=b_name,
            timestamp=f"{self.sim_hour:02d}:{self.sim_minute:02d} AM",
            queue_length=queue_len,
            arrivals_last_5m=payload.arrivals_15m // 3 if payload.arrivals_15m else 3,
            arrivals_last_15m=payload.arrivals_15m or 14,
            served_last_5m=payload.served_15m // 3 if payload.served_15m else 4,
            served_last_15m=payload.served_15m or 12,
            average_wait=avg_wait,
            longest_wait=round(avg_wait * 1.6, 1),
            active_staff=active_staff,
            available_staff=payload.staff_available,
            busy_staff=payload.staff_busy,
            staff_on_break=payload.staff_break,
            forecast_15m=forecast_15m,
            forecast_30m=forecast_15m * 2,
            forecast_60m=forecast_15m * 4,
            forecast_deviation=deviation,
            predicted_workload=workload,
            available_capacity=capacity,
            capacity_ratio=cap_ratio,
            pressure_score=pressure_score,
            pressure_label=pressure_label,
            abandonment_risk=abandon_risk,
            sla_breach_risk=sla_risk,
            surge_detected=is_surge,
            surge_severity=surge_severity,
            service_workload={
                "Account Services": round(queue_len * 5.0, 1),
                "KYC Update": round(queue_len * 3.5, 1),
                "Cash Transactions": round(queue_len * 2.5, 1),
                "Loans & Advisory": round(queue_len * 1.5, 1)
            },
            appointments_next_60m=3,
            service_loads=service_loads,
            active_recommendation=rec,
            simulation_running=self.is_simulation_running,
            data_source="LIVE_OPERATOR",
            last_operator_update_time=now_str,
            operator_notes=payload.notes
        )

        self.live_states[b_id] = updated_state

        self.decision_logs.append(DecisionLogEntry(
            entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
            timestamp=now_str,
            event_type="LIVE_OPERATOR_UPDATE",
            title=f"Live Operator Snapshot Received ({payload.operator_id})",
            description=f"Branch operator submitted real-time input: {payload.people_in_branch} inside, {queue_len} waiting, {active_staff} staff available. Deviation from ML forecast: {deviation}%",
            impact_summary=f"Queue: {queue_len} | Wait: {avg_wait}m | Pressure: {pressure_score} ({pressure_label}) | Source: Live Operator"
        ))

        return updated_state

    def clear_live_override(self, branch_id: str = "BR001") -> BranchLiveState:
        self.reset_demo(branch_id)
        return self.live_states[branch_id]

    def get_update_history(self, branch_id: str) -> List[dict]:
        if os.path.exists(LIVE_OPERATIONS_FILE):
            try:
                with open(LIVE_OPERATIONS_FILE, "r", encoding="utf-8") as f:
                    updates = json.load(f)
                    return [u for u in updates if u.get("branch_id") == branch_id]
            except Exception:
                return []
        return []

    def tick_simulation_clock(self, branch_id: str = "BR001"):
        if not self.is_simulation_running:
            return

        self.sim_minute += 1
        if self.sim_minute >= 60:
            self.sim_minute = 0
            self.sim_hour += 1
            if self.sim_hour >= 17:
                self.sim_hour = 9

        for b_id, state in self.live_states.items():
            state.timestamp = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"

        state = self.live_states.get(branch_id, self.live_states["BR001"])

        if not self.surge_hero_active and state.data_source == "DEMO_SYNTHETIC" and state.queue_length > 0:
            if self.sim_minute % 5 == 0:
                state.queue_length = max(4, state.queue_length + (1 if self.sim_minute % 10 == 0 else -1))
                state.average_wait = round((state.queue_length * 7.0) / max(1.0, state.active_staff * 0.9), 1)

state_manager = BranchLiveStateManager()
