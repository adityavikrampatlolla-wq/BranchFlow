import asyncio
import csv
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from backend.config import BRANCHES_FILE, STAFF_FILE
from backend.models.schemas import BranchLiveState, DecisionLogEntry, Recommendation
from backend.models.forecasting import forecaster
from backend.engines.pressure import calculate_pressure_score, calculate_abandonment_risk
from backend.engines.queue_engine import step_queue_simulation, calculate_service_capacity
from backend.engines.recommendations import generate_staff_recommendation
from backend.engines.surge_detection import evaluate_surge_status, create_hero_surge_event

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

        self.initialize_state()

    def initialize_state(self):
        # Load branches
        if os.path.exists(BRANCHES_FILE):
            with open(BRANCHES_FILE, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    self.branches[row["branch_id"]] = row

        # Load staff
        if os.path.exists(STAFF_FILE):
            with open(STAFF_FILE, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    b_id = row["branch_id"]
                    if b_id not in self.staff:
                        self.staff[b_id] = []
                    # Parse bool fields
                    row["available"] = (str(row["available"]).lower() == "true")
                    row["on_break"] = (str(row["on_break"]).lower() == "true")
                    self.staff[b_id].append(row)

        # Build initial baseline live state for BR001
        self.reset_demo("BR001")

    def reset_demo(self, branch_id: str = "BR001"):
        self.sim_hour = 11
        self.sim_minute = 42
        self.surge_hero_active = False

        # Reset staff assignments to baseline
        if branch_id in self.staff:
            for s in self.staff[branch_id]:
                if s["staff_id"] == "S007":
                    s["status"] = "AVAILABLE"
                    s["current_assignment"] = "General"

        workload = 140.0
        capacity = 7 * 60.0 # 7 active staff
        press_score = 48.0
        label = "Stable"
        sla_risk = 0.15

        b_name = self.branches.get(branch_id, {}).get("branch_name", "Hyderabad Central")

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

        # Generate recommendation
        staff_list = self.staff.get(branch_id, [])
        rec = generate_staff_recommendation(staff_list, "Account Services", 24.8, 27)
        state.active_recommendation = rec

        # Log decision
        now_str = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"
        self.decision_logs.append(DecisionLogEntry(
            entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
            timestamp=now_str,
            event_type="SURGE_DETECTED",
            title="🚨 UNEXPECTED SURGE DETECTED",
            description="Actual arrivals (+80%) significantly exceeded baseline forecast. Queue rapidly built up.",
            impact_summary="Queue: 8 → 27 | Pressure: 48 → 91 | Wait: 6.8m → 24.8m"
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

        # Mutate staff assignment in memory
        if branch_id in self.staff:
            for s in self.staff[branch_id]:
                if s["staff_id"] == staff_id:
                    s["status"] = "BUSY"
                    s["current_assignment"] = target_service

        # Re-calculate improved metrics after staff reallocation
        state.queue_length = 12
        state.average_wait = 10.3
        state.pressure_score = 62.0
        state.pressure_label = "Watch"
        state.abandonment_risk = 0.07
        state.sla_breach_risk = 0.35
        state.capacity_ratio = 0.88
        state.active_recommendation = None

        now_str = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"
        self.decision_logs.append(DecisionLogEntry(
            entry_id=f"LOG-{len(self.decision_logs)+1:03d}",
            timestamp=now_str,
            event_type="ACTION_APPLIED",
            title="Manager Approved Recommendation: Staff Reallocated",
            description=f"Staff member {staff_id} reallocated to {target_service}. Additional capacity online.",
            impact_summary="Wait: 24.8m → 10.3m | Pressure: 91 → 62 (Watch) | Abandonment: 18% → 7%"
        ))

        return state

    def tick_simulation_clock(self, branch_id: str = "BR001"):
        if not self.is_simulation_running:
            return

        self.sim_minute += 1
        if self.sim_minute >= 60:
            self.sim_minute = 0
            self.sim_hour += 1
            if self.sim_hour >= 17:
                self.sim_hour = 9

        state = self.live_states[branch_id]
        state.timestamp = f"{self.sim_hour:02d}:{self.sim_minute:02d} AM"

        # Slight natural queue fluctuations if no hero surge active
        if not self.surge_hero_active and state.queue_length > 0:
            if self.sim_minute % 5 == 0:
                state.queue_length = max(4, state.queue_length + (1 if self.sim_minute % 10 == 0 else -1))
                state.average_wait = round((state.queue_length * 7.0) / max(1.0, state.active_staff * 0.9), 1)

state_manager = BranchLiveStateManager()
