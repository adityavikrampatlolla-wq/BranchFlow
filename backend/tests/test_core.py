import sys
import os
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_customer_branches():
    response = client.get("/api/customer/branches")
    assert response.status_code == 200
    branches = response.json()
    assert len(branches) == 5
    first = branches[0]
    assert "staff" not in first
    assert "pressure_score" not in first

def test_customer_account_types():
    response = client.get("/api/customer/account-types")
    assert response.status_code == 200
    types = response.json()
    assert len(types) == 3

def test_service_load_endpoint():
    response = client.get("/api/branch/BR001/service-load")
    assert response.status_code == 200
    data = response.json()
    assert data["branch_id"] == "BR001"
    assert len(data["services"]) == 5
    assert data["primary_bottleneck"] == "account_opening"

def test_surge_service_load_update():
    client.post("/api/demo/reset")
    # Trigger surge
    surge_res = client.post("/api/simulate/surge?branch_id=BR001")
    assert surge_res.status_code == 200
    
    # Check service load under surge
    load_res = client.get("/api/branch/BR001/service-load")
    assert load_res.status_code == 200
    data = load_res.json()
    primary = next((s for s in data["services"] if s["is_primary_bottleneck"]), None)
    assert primary is not None
    assert primary["service_id"] == "account_opening"
    assert primary["load_percent"] == 94.0
    assert primary["status"] == "BOTTLENECK"
    assert primary["queue"] == 17

def test_apply_action_service_load_improvement():
    payload = {
        "branch_id": "BR001",
        "staff_id": "S007",
        "target_service": "Account Services"
    }
    client.post("/api/simulate/action", json=payload)
    load_res = client.get("/api/branch/BR001/service-load")
    assert load_res.status_code == 200
    data = load_res.json()
    acc = next((s for s in data["services"] if s["service_id"] == "account_opening"), None)
    assert acc is not None
    assert acc["load_percent"] == 67.0
    assert acc["status"] == "WATCH"

def test_demo_reset_service_load():
    client.post("/api/demo/reset")
    load_res = client.get("/api/branch/BR001/service-load")
    assert load_res.status_code == 200
    data = load_res.json()
    acc = next((s for s in data["services"] if s["service_id"] == "account_opening"), None)
    assert acc["load_percent"] == 62.0

if __name__ == "__main__":
    pytest.main(["-v", __file__])
