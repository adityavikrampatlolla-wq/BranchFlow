import math
from typing import List, Dict, Any
from backend.models.schemas import BranchRecommendationItem

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculates distance in kilometers between two geographic coordinates using the Haversine formula.
    """
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def rank_branches_for_customer(
    branches: List[Dict[str, Any]],
    user_lat: float = 17.4100,
    user_lon: float = 78.4500,
    specialist_required: bool = False
) -> List[BranchRecommendationItem]:
    """
    Ranks branches for customer routing considering:
    40% Wait Time | 30% Distance | 20% Specialist Availability | 10% Future Pressure
    """
    # Mock live metrics for branches in network
    mock_metrics = {
        "BR001": {"wait": 24.8, "pressure": 91.0, "has_specialist": True},
        "BR002": {"wait": 7.0, "pressure": 42.0, "has_specialist": True},
        "BR003": {"wait": 11.4, "pressure": 61.0, "has_specialist": True},
        "BR004": {"wait": 5.1, "pressure": 39.0, "has_specialist": False},
        "BR005": {"wait": 14.6, "pressure": 74.0, "has_specialist": True},
    }

    results = []
    for b in branches:
        b_id = b["branch_id"]
        b_lat = float(b["latitude"])
        b_lon = float(b["longitude"])

        dist = haversine_distance(user_lat, user_lon, b_lat, b_lon)
        metrics = mock_metrics.get(b_id, {"wait": 10.0, "pressure": 50.0, "has_specialist": True})
        
        wait = metrics["wait"]
        pressure = metrics["pressure"]
        has_spec = metrics["has_specialist"]

        # Calculate composite score (0 - 100, higher is better)
        score_wait = max(0.0, 100.0 - (wait * 3.5))
        score_dist = max(0.0, 100.0 - (dist * 8.0))
        score_spec = 100.0 if (has_spec or not specialist_required) else 20.0
        score_press = max(0.0, 100.0 - pressure)

        total_score = (score_wait * 0.40) + (score_dist * 0.30) + (score_spec * 0.20) + (score_press * 0.10)

        reasons = []
        if wait < 10.0:
            reasons.append("✓ Short predicted wait time")
        if dist < 4.0:
            reasons.append("✓ Nearby location")
        if has_spec:
            reasons.append("✓ Qualified specialist available")
        if pressure < 50.0:
            reasons.append("✓ Low expected branch pressure")

        results.append(BranchRecommendationItem(
            branch_id=b_id,
            branch_name=b["branch_name"],
            area=b["area"],
            distance_km=dist,
            estimated_wait_minutes=wait,
            predicted_future_pressure=pressure,
            specialist_available=has_spec,
            match_score=round(total_score, 1),
            reasons=reasons
        ))

    # Sort descending by match score
    results.sort(key=lambda x: x.match_score, reverse=True)
    return results
