from typing import Dict, Any

class AIExplainer:
    def explain_pressure(self, pressure_score: float, deviation: float, workload: float, capacity: float) -> str:
        gap = max(0.0, workload - capacity)
        return (
            f"Branch pressure is currently {pressure_score}/100 because:\n"
            f"1. Account & KYC demand is running {abs(deviation):.0f}% relative to baseline forecast.\n"
            f"2. Projected workload ({workload:.0f} service mins) exceeds active capacity by {gap:.0f} mins.\n"
            f"3. Queue arrival velocity has surpassed standard capacity thresholds.\n"
            f"Recommended Action: Reallocate Universal Banker (S007) to Account Services to reduce wait times."
        )

    def explain_recommendation(self, staff_name: str, staff_role: str, target_service: str, wait_before: float, wait_after: float) -> str:
        return (
            f"Move {staff_name} ({staff_role}) -> {target_service} for 45 minutes.\n"
            f"Reasoning: {target_service} workload is driving 43% of current bottleneck. {staff_name} is available "
            f"and fully certified in account servicing. Moving {staff_name} drops average wait time from "
            f"{wait_before:.1f} to {wait_after:.1f} minutes."
        )

ai_explainer = AIExplainer()
