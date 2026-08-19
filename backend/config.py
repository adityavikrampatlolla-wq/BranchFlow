import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

BRANCHES_FILE = os.path.join(DATA_DIR, "branches.csv")
STAFF_FILE = os.path.join(DATA_DIR, "staff.csv")
SERVICES_FILE = os.path.join(DATA_DIR, "services.json")
KNOWLEDGE_FILE = os.path.join(DATA_DIR, "service_knowledge.json")
OPERATIONS_FILE = os.path.join(DATA_DIR, "branch_operations.csv")
APPOINTMENTS_FILE = os.path.join(DATA_DIR, "appointments.csv")

DEFAULT_BRANCH_ID = "BR001"
TARGET_WAIT_SLA_MINUTES = 10.0
SIMULATION_TICK_SECONDS = 1.0  # 1 second real time = 1 minute simulation time

# Pressure Score Component Weights
WEIGHT_WORKLOAD_CAPACITY = 0.35
WEIGHT_QUEUE_GROWTH = 0.25
WEIGHT_AVG_WAIT = 0.15
WEIGHT_DEVIATION = 0.15
WEIGHT_ABANDONMENT = 0.10
