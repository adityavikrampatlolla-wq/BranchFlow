import math
from backend.config import (
    WEIGHT_WORKLOAD_CAPACITY,
    WEIGHT_QUEUE_GROWTH,
    WEIGHT_AVG_WAIT,
    WEIGHT_DEVIATION,
    WEIGHT_ABANDONMENT,
    TARGET_WAIT_SLA_MINUTES
)

def calculate_pressure_score(
    predicted_workload: float,
    available_capacity: float,
    queue_length: int,
    queue_growth_rate: float,
    average_wait: float,
    forecast_deviation: float,
    abandonment_risk: float
) -> tuple[float, str, float]:
    """
    Computes a transparent 0-100 Branch Pressure Score, label, and SLA breach risk.
    """
    capacity = max(available_capacity, 1.0)
    capacity_ratio = predicted_workload / capacity

    # Component 1: Workload/Capacity (35%)
    # 0.5 capacity_ratio = 20 points, 1.0 = 70 points, 1.5+ = 100 points
    norm_capacity = min(100.0, max(0.0, (capacity_ratio - 0.5) * 100.0))

    # Component 2: Queue Growth (25%)
    # Growth > 2.0/min is max score
    norm_growth = min(100.0, max(0.0, queue_growth_rate * 40.0))

    # Component 3: Average Wait (15%)
    # Wait > 25m is max score
    norm_wait = min(100.0, max(0.0, (average_wait / 25.0) * 100.0))

    # Component 4: Forecast Deviation (15%)
    # Deviation > 80% is max score
    norm_dev = min(100.0, max(0.0, (abs(forecast_deviation) / 0.80) * 100.0))

    # Component 5: Abandonment Risk (10%)
    norm_abandon = min(100.0, max(0.0, abandonment_risk * 100.0))

    raw_score = (
        norm_capacity * WEIGHT_WORKLOAD_CAPACITY +
        norm_growth * WEIGHT_QUEUE_GROWTH +
        norm_wait * WEIGHT_AVG_WAIT +
        norm_dev * WEIGHT_DEVIATION +
        norm_abandon * WEIGHT_ABANDONMENT
    )

    pressure_score = round(min(100.0, max(0.0, raw_score)), 1)

    if pressure_score >= 80.0:
        label = "Critical"
    elif pressure_score >= 60.0:
        label = "High"
    elif pressure_score >= 40.0:
        label = "Watch"
    else:
        label = "Stable"

    # SLA breach risk: probability of exceeding 10 minutes wait
    if average_wait < 5.0:
        sla_risk = 0.05
    elif average_wait < 10.0:
        sla_risk = 0.20 + (average_wait - 5.0) * 0.05
    elif average_wait < 20.0:
        sla_risk = 0.50 + (average_wait - 10.0) * 0.04
    else:
        sla_risk = min(0.98, 0.90 + (average_wait - 20.0) * 0.008)

    return pressure_score, label, round(sla_risk, 2)

def calculate_abandonment_risk(average_wait: float, queue_length: int) -> float:
    """
    Computes customer abandonment risk percentage based on queue wait time.
    """
    if average_wait <= 5.0:
        return 0.02
    elif average_wait <= 10.0:
        return 0.06
    elif average_wait <= 18.0:
        return 0.12
    elif average_wait <= 25.0:
        return 0.18
    else:
        return min(0.45, 0.25 + (average_wait - 25.0) * 0.01)
