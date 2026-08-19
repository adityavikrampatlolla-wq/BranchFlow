import sys
import os
import pytest
from fastapi.testclient import TestClient

# Ensure root import path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.main import app
from backend.models.forecasting import forecaster
from backend.engines.live_state import state_manager
from backend.engines.branch_routing import haversine_distance, rank_branches_for_customer

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert "BranchFlow" in response.json()["app"]

def test_branches_list():
    response = client.get("/api/branches")
    assert response.status_code == 200
    branches = response.json()
    assert len(branches) == 5
    assert branches[0]["branch_id"] == "BR001"

def test_branch_overview():
    response = client.get("/api/branch/BR001/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["branch_id"] == "BR001"
    assert data["queue_length"] == 8
    assert data["pressure_score"] == 48.0
    assert data["pressure_label"] == "Stable"

def test_ml_forecast():
    response = client.get("/api/branch/BR001/forecast")
    assert response.status_code == 200
    data = response.json()
    assert "forecasts" in data
    assert len(data["forecasts"]) == 3
    assert data["mae"] >= 0.0

def test_simulate_surge_hero():
    response = client.post("/api/simulate/surge?branch_id=BR001")
    assert response.status_code == 200
    data = response.json()
    assert data["surge_detected"] is True
    assert data["pressure_after"] == 91.0
    assert data["queue_after"] == 27
    assert data["wait_after"] == 24.8

def test_simulate_action_apply():
    payload = {
        "branch_id": "BR001",
        "staff_id": "S007",
        "target_service": "Account Services"
    }
    response = client.post("/api/simulate/action", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["simulated_wait"] == 10.3
    assert data["simulated_pressure"] == 62.0

def test_what_if_simulator():
    payload = {
        "branch_id": "BR001",
        "staff_count": 9,
        "arrival_multiplier": 1.0,
        "digital_diversion": 0.20,
        "workload_complexity": 1.0
    }
    response = client.post("/api/simulate/what-if", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "simulated_wait" in data
    assert "simulated_pressure" in data

def test_customer_intent_digital():
    payload = {"query": "I need a bank statement"}
    response = client.post("/api/customer/intent", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] == "DIGITAL"
    assert data["digital_eligible"] is True
    assert data["branch_required"] is False

def test_customer_intent_branch_required():
    payload = {"query": "I want to change my mobile number"}
    response = client.post("/api/customer/intent", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["classification"] == "BRANCH"
    assert data["branch_required"] is True
    assert len(data["recommended_branches"]) > 0

def test_haversine_distance():
    dist = haversine_distance(17.3900, 78.4744, 17.4156, 78.4347)
    assert 4.0 <= dist <= 6.0

def test_demo_reset():
    response = client.post("/api/demo/reset")
    assert response.status_code == 200
    overview = client.get("/api/branch/BR001/overview").json()
    assert overview["queue_length"] == 8
    assert overview["pressure_score"] == 48.0
    assert overview["surge_detected"] is False

if __name__ == "__main__":
    pytest.main(["-v", __file__])
