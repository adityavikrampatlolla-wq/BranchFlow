from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class BranchInfo(BaseModel):
    branch_id: str
    branch_name: str
    city: str
    area: str
    latitude: float
    longitude: float
    total_staff: int
    total_counters: int

class CustomerBranchItem(BaseModel):
    branch_id: str
    branch_name: str
    city: str
    area: str
    latitude: float
    longitude: float
    distance_km: float = 0.0
    estimated_wait_minutes: float
    service_available: bool
    availability_status: str  # "Good availability", "Moderate demand", "High demand"

class AccountOpeningType(BaseModel):
    account_type_id: str
    title: str
    subtitle: str
    estimated_minutes: int
    digital_available: bool
    branch_required: bool
    documents: List[str]
    benefits: List[str]

class StaffInfo(BaseModel):
    staff_id: str
    branch_id: str
    name: str
    role: str
    skills: List[str]
    available: bool
    on_break: bool
    experience_level: str
    status: str  # AVAILABLE, BUSY, BREAK, REALLOCATED
    current_assignment: str

class ServiceInfo(BaseModel):
    service_id: str
    name: str
    category: str
    digital_available: bool
    branch_required: bool
    specialist_required: bool
    avg_service_minutes: float
    complexity: str
    required_skills: List[str]
    documents: List[str]

class ServiceLoadItem(BaseModel):
    service_id: str
    service_name: str
    category: str
    queue: int
    load_percent: float
    status: str  # NORMAL, WATCH, HIGH, BOTTLENECK, CRITICAL
    is_primary_bottleneck: bool = False
    is_forecast_bottleneck: bool = False
    demand_deviation_percent: float = 0.0
    avg_service_minutes: float
    staff_available: int
    staff_required: int
    forecast_load_15m: float
    root_cause_summary: Optional[str] = None

class ServiceLoadResponse(BaseModel):
    branch_id: str
    timestamp: str
    primary_bottleneck: Optional[str] = None
    services: List[ServiceLoadItem]

class ForecastItem(BaseModel):
    interval_minutes: int  # 15, 30, 60
    predicted_arrivals: int
    predicted_workload_minutes: float
    confidence_level: str  # "HIGH", "MEDIUM"

class ForecastResponse(BaseModel):
    branch_id: str
    forecast_timestamp: str
    mae: float
    forecasts: List[ForecastItem]
    past_60m_history: List[Dict[str, Any]]
    next_60m_trend: List[Dict[str, Any]]
    primary_driver: str
    peak_expected_time: str

class SurgeEvent(BaseModel):
    surge_detected: bool
    surge_severity: str  # NORMAL, WATCH, CRITICAL
    baseline_arrivals: int
    actual_arrivals: int
    deviation_percent: float
    queue_before: int
    queue_after: int
    pressure_before: float
    pressure_after: float
    wait_before: float
    wait_after: float
    root_cause_breakdown: Dict[str, float]
    detected_at: str

class Recommendation(BaseModel):
    recommendation_id: str
    staff_id: str
    staff_name: str
    current_role: str
    current_assignment: str
    target_service: str
    recommended_duration_minutes: int
    expected_wait_reduction: float
    expected_queue_reduction: int
    recommendation_strength: str  # HIGH, MODERATE
    score: float
    explanation: str

class BranchLiveState(BaseModel):
    branch_id: str
    branch_name: str
    timestamp: str
    queue_length: int
    arrivals_last_5m: int
    arrivals_last_15m: int
    served_last_5m: int
    served_last_15m: int
    average_wait: float
    longest_wait: float
    active_staff: int
    available_staff: int
    busy_staff: int
    staff_on_break: int
    forecast_15m: int
    forecast_30m: int
    forecast_60m: int
    forecast_deviation: float
    predicted_workload: float
    available_capacity: float
    capacity_ratio: float
    pressure_score: float
    pressure_label: str  # Stable, Watch, High, Critical
    abandonment_risk: float  # Percentage 0-1
    sla_breach_risk: float    # Percentage 0-1
    surge_detected: bool
    surge_severity: str
    service_workload: Dict[str, float]
    appointments_next_60m: int
    service_loads: List[ServiceLoadItem] = []
    active_recommendation: Optional[Recommendation] = None
    simulation_running: bool = True
    data_source: str = "DEMO_SYNTHETIC"  # DEMO_SYNTHETIC or LIVE_OPERATOR
    last_operator_update_time: Optional[str] = None
    operator_notes: Optional[str] = None

class SimulationRequest(BaseModel):
    branch_id: str = "BR001"
    staff_count: int = 8
    arrival_multiplier: float = 1.0
    digital_diversion: float = 0.0
    workload_complexity: float = 1.0

class SimulationResponse(BaseModel):
    baseline_wait: float
    simulated_wait: float
    baseline_queue: int
    simulated_queue: int
    baseline_pressure: float
    simulated_pressure: float
    baseline_abandonment: float
    simulated_abandonment: float
    baseline_sla_risk: float
    simulated_sla_risk: float
    impact_score: float

class ActionSimulationRequest(BaseModel):
    branch_id: str
    staff_id: str
    target_service: str

class CustomerIntentRequest(BaseModel):
    query: str
    user_latitude: Optional[float] = 17.4000
    user_longitude: Optional[float] = 78.4500

class BranchRecommendationItem(BaseModel):
    branch_id: str
    branch_name: str
    area: str
    distance_km: float
    estimated_wait_minutes: float
    predicted_future_pressure: float
    specialist_available: bool
    match_score: float
    reasons: List[str]

class CustomerIntentResponse(BaseModel):
    query: str
    matched_service: str
    classification: str  # DIGITAL, GUIDED_DIGITAL, ASSISTED_DIGITAL, BRANCH, SPECIALIST
    digital_eligible: bool
    branch_required: bool
    summary: str
    explanation: str
    estimated_time: str
    digital_options: List[str]
    required_documents: List[str]
    recommended_branches: List[BranchRecommendationItem]

class DecisionLogEntry(BaseModel):
    entry_id: str
    timestamp: str
    event_type: str  # FORECAST, SURGE_DETECTED, ROOT_CAUSE, RECOMMENDATION, ACTION_SIMULATED, ACTION_APPLIED, RESET
    title: str
    description: str
    impact_summary: str

class AIHealth(BaseModel):
    forecast_model_status: str
    surge_detection_status: str
    recommendation_engine_status: str
    customer_ai_status: str
    knowledge_base_status: str
    websocket_status: str
    forecast_mae: float

class OperatorLoginRequest(BaseModel):
    operator_id: str
    password: str

class OperatorLoginResponse(BaseModel):
    operator_id: str
    branch_id: str
    branch_name: str
    role: str = "BRANCH_OPERATOR"

class ServiceQueueItemInput(BaseModel):
    waiting: int = 0
    being_served: int = 0

class OperatorStaffStatusInput(BaseModel):
    staff_id: str
    name: str
    role: str
    status: str  # AVAILABLE, BUSY, BREAK, OFFLINE
    current_assignment: str

class OperatorUpdatePayload(BaseModel):
    operator_id: str
    branch_id: str
    people_in_branch: int
    customers_waiting: int
    customers_being_served: int
    arrivals_15m: Optional[int] = 0
    served_15m: Optional[int] = 0
    abandoned_15m: Optional[int] = 0
    staff_available: int
    staff_busy: int = 0
    staff_break: int = 0
    staff_offline: int = 0
    service_queues: Dict[str, ServiceQueueItemInput] = {}
    staff_statuses: List[OperatorStaffStatusInput] = []
    notes: Optional[str] = None

class OperatorUpdateRecord(BaseModel):
    update_id: str
    operator_id: str
    branch_id: str
    branch_name: str
    timestamp: str
    iso_timestamp: str
    people_in_branch: int
    customers_waiting: int
    customers_being_served: int
    arrivals_15m: int
    served_15m: int
    abandoned_15m: int
    staff_available: int
    staff_busy: int
    staff_break: int
    staff_offline: int
    service_queues: Dict[str, ServiceQueueItemInput]
    staff_statuses: List[OperatorStaffStatusInput]
    notes: Optional[str] = None
    source: str = "LIVE_OPERATOR"

