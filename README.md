# BranchFlow — AI Branch Decision and Customer Flow Orchestrator

> **Tagline**: *"Predict the pressure. Prevent the queue. Empower the customer."*

**BranchFlow** is an intelligent AI-powered decision support and customer flow orchestration platform built for retail banking operations. The system helps bank branch teams predict branch load, understand service pressure, detect real-time arrival surges, recommend skill-aware staff reallocations, run what-if operational simulations, and guide customers toward digital self-service or optimal branch visits.

---

## 🌟 Key Capabilities

### 1. 📊 AI Branch Command Center
- **Real-Time Operational Metrics**: Live monitoring of queue length, average wait time, active staff, transparent 0–100 Branch Pressure Score, and 10-minute SLA breach risk.
- **ML Load & Demand Forecasting**: Scikit-Learn `RandomForestRegressor` models trained on historical interval operations data to predict customer volume and service workload (service-minutes) for the next 15, 30, and 60 minutes.
- **Service Workload Breakdown**: Workload decomposition across Account Services, KYC Updates, Cash Transactions, and Loans & Advisory.

### 2. 🚨 Real-Time Unexpected Surge Detection
- **Anomaly Detection**: Compares real-time arrival velocity against baseline ML forecasts. Triggers alert when deviation $\ge 30\%$.
- **Deterministic Hero Surge Scenario**: Integrated live demo scenario ($8 \to 27$ queue spike, $+80\%$ deviation, $48 \to 91$ Critical pressure score).
- **AI Root-Cause Analysis**: Identifies service-mix shifts vs footfall increases.
- **Skill-Aware Staff Reallocation**: Evaluates staff skills, availability, and roles to recommend optimal reallocations (e.g. moving Universal Banker S007 Neha Reddy to Account Services), reducing wait times from 24.8m to 10.3m.

### 3. 💬 Smart Branch Visit Assistant
- **Intent Classification**: Evaluates customer banking queries ("bank statement", "address update", "mobile number change", "KYC", "loan") into `DIGITAL`, `GUIDED_DIGITAL`, `BRANCH`, or `SPECIALIST`.
- **Digital Diversion**: Directs customers to online self-service channels for digital-eligible requests.
- **Haversine Distance Branch Router**: For branch-required services, ranks nearest branches based on 40% predicted wait, 30% Haversine distance, 20% specialist availability, and 10% pressure.

### 4. 🎛️ What-If AI Operational Simulator
- **Interactive Parameters**: Sliders for Available Staff Count, Customer Arrival Rate, Digital Diversion Target, and Service Complexity.
- **Dynamic Decision Support**: Side-by-side comparison of Current Baseline vs Simulated State (Queue, Wait Time, Pressure, Abandonment Risk, Staff Utilization, SLA Risk).

---

## 🏗️ System Architecture

```text
Existing Banking Ecosystem (TCS BaNCS / Core Banking)
                     ↓
Transaction / Queue / Staff / Appointment Signals
                     ↓
       BranchFlow Intelligence Layer
       (FastAPI + Scikit-Learn ML + WebSocket)
                     ↓
 ┌───────────────────┴───────────────────┐
 ↓                                       ↓
Branch Manager Command Center    Customer Smart Assistant
(1-Click Decision Support)       (Digital Diversion & Haversine)
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Generate synthetic dataset (if needed)
python generate_data.py

# Run FastAPI backend server
python -m uvicorn backend.main:app --port 8000
```
Backend API will be available at `http://localhost:8000`. API Documentation: `http://localhost:8000/docs`.

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Launch Vite development server
npm run dev
```
Frontend Web App will be available at `http://localhost:5173`.

---

## 🧪 Testing

### Backend Unit & Integration Tests
```bash
python -m pytest backend/tests/test_core.py
```

### Frontend Production Build
```bash
cd frontend
npm run build
```

---

## 🛡️ Responsible AI & Governance

- **Explainable Recommendations**: Transparent scoring matrix and natural language rationale.
- **Human Approval Required**: Branch managers review and approve all staff reallocations.
- **No Real Customer PII**: Operates on synthetic banking metrics.
- **Policy-Grounded**: Bounded by banking service rules and regulatory compliance.

---

## 📜 License & Positioning

*BranchFlow — Prototype concept for TCS Banking Services Hackathon.*
