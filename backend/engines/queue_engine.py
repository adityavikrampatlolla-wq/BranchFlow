from typing import List, Dict, Any

def calculate_service_capacity(staff_list: List[Dict[str, Any]], counters: int = 6) -> float:
    """
    Calculates total productive service minutes available per hour across active staff.
    """
    total_minutes = 0.0
    active_count = 0

    for member in staff_list:
        if member.get("available", True) and not member.get("on_break", False):
            active_count += 1
            mult = 1.2 if member.get("experience_level") == "senior" else (0.9 if member.get("experience_level") == "junior" else 1.0)
            total_minutes += (60.0 * mult)

    # Restrict by physical counters available
    effective_counters = min(active_count, counters)
    capacity_ratio = effective_counters / max(1, active_count)
    return round(total_minutes * capacity_ratio, 1)

def step_queue_simulation(
    current_queue: int,
    arrivals: int,
    active_staff: int,
    avg_service_mins: float = 7.0
) -> tuple[int, int, int, float]:
    """
    Executes one simulation step for the queue.
    Returns: (new_queue, served, abandoned, new_avg_wait)
    """
    service_rate_per_staff = 60.0 / max(3.0, avg_service_mins)
    potential_served = int(round((active_staff * service_rate_per_staff) / 12.0)) # per 5 min step

    # Calculate actual served
    served = min(potential_served, current_queue + arrivals)

    # Calculate abandoned customers
    abandon_rate = 0.15 if current_queue > 20 else (0.05 if current_queue > 10 else 0.0)
    abandoned = int(round(current_queue * abandon_rate / 6.0)) if current_queue > 12 else 0

    new_queue = max(0, current_queue + arrivals - served - abandoned)

    # Calculate average wait time (minutes)
    new_avg_wait = round((new_queue * avg_service_mins) / max(1.0, active_staff * 0.9), 1)

    return new_queue, served, abandoned, new_avg_wait
