from backend.models.schemas import SimulationRequest, SimulationResponse
from backend.engines.pressure import calculate_pressure_score, calculate_abandonment_risk

def run_what_if_simulation(req: SimulationRequest, current_queue: int = 22, current_wait: float = 17.4) -> SimulationResponse:
    """
    Recalculates branch operational metrics based on dynamic What-If parameters.
    """
    baseline_staff = 7
    base_arrivals = 20
    base_workload = 180.0

    # Apply sliders
    effective_staff = max(1, req.staff_count)
    simulated_arrivals = base_arrivals * req.arrival_multiplier * (1.0 - req.digital_diversion)
    simulated_workload = (simulated_arrivals * 12.0 * req.workload_complexity)

    # Capacity calculations
    base_capacity = baseline_staff * 60.0
    sim_capacity = effective_staff * 60.0

    # Queue & Wait simulation
    capacity_ratio_sim = simulated_workload / max(1.0, sim_capacity)
    
    simulated_queue = max(1, int(round(current_queue * (simulated_arrivals / float(base_arrivals)) * (baseline_staff / float(effective_staff)))))
    simulated_wait = round(max(2.0, (simulated_queue * 7.0) / max(1.0, effective_staff * 0.85)), 1)

    baseline_abandonment = calculate_abandonment_risk(current_wait, current_queue)
    simulated_abandonment = calculate_abandonment_risk(simulated_wait, simulated_queue)

    baseline_pressure, _, baseline_sla = calculate_pressure_score(
        base_workload, base_capacity, current_queue, 1.2, current_wait, 0.20, baseline_abandonment
    )
    
    simulated_pressure, _, simulated_sla = calculate_pressure_score(
        simulated_workload, sim_capacity, simulated_queue, 0.4, simulated_wait, 0.05, simulated_abandonment
    )

    impact_score = round(max(0.0, min(1.0, (baseline_wait_diff(current_wait, simulated_wait) + (baseline_pressure - simulated_pressure) / 100.0) / 2.0)), 2)

    return SimulationResponse(
        baseline_wait=current_wait,
        simulated_wait=simulated_wait,
        baseline_queue=current_queue,
        simulated_queue=simulated_queue,
        baseline_pressure=baseline_pressure,
        simulated_pressure=simulated_pressure,
        baseline_abandonment=round(baseline_abandonment, 2),
        simulated_abandonment=round(simulated_abandonment, 2),
        baseline_sla_risk=baseline_sla,
        simulated_sla_risk=simulated_sla,
        impact_score=impact_score
    )

def baseline_wait_diff(base: float, sim: float) -> float:
    return max(0.0, (base - sim) / max(base, 1.0))
