import json
import os
from typing import Dict, Any, List
from backend.config import KNOWLEDGE_FILE, BRANCHES_FILE
from backend.models.schemas import CustomerIntentRequest, CustomerIntentResponse
from backend.engines.branch_routing import rank_branches_for_customer
import pandas as pd

class CustomerAssistantEngine:
    def __init__(self):
        self.knowledge = {}
        self.branches = []
        self.load_data()

    def load_data(self):
        if os.path.exists(KNOWLEDGE_FILE):
            with open(KNOWLEDGE_FILE, "r", encoding="utf-8") as f:
                self.knowledge = json.load(f)

        if os.path.exists(BRANCHES_FILE):
            df = pd.read_csv(BRANCHES_FILE)
            self.branches = df.to_dict(orient="records")

    def process_intent(self, req: CustomerIntentRequest) -> CustomerIntentResponse:
        query_str = req.query.lower().strip()

        # Keyword Matching Logic
        service_key = "bank_statement" # Default fallback
        if "statement" in query_str:
            service_key = "bank_statement"
        elif "balance" in query_str or "money" in query_str:
            service_key = "balance_enquiry"
        elif "address" in query_str or "location" in query_str:
            service_key = "address_update"
        elif "mobile" in query_str or "phone" in query_str or "number" in query_str:
            service_key = "mobile_number_change"
        elif "deposit" in query_str or "pay in" in query_str:
            service_key = "cash_deposit"
        elif "kyc" in query_str or "verification" in query_str or "re-kyc" in query_str:
            service_key = "kyc_update"
        elif "loan" in query_str or "borrow" in query_str or "mortgage" in query_str:
            service_key = "loan_enquiry"

        info = self.knowledge.get(service_key, {
            "title": "General Banking Inquiry",
            "digital_eligible": True,
            "classification": "DIGITAL",
            "summary": "This request can be completed online or through self-service.",
            "digital_options": ["BranchFlow Mobile App"],
            "estimated_minutes_digital": 3,
            "required_documents": ["Account Number"],
            "branch_needed": False,
            "explanation": "Digital self-service handles this request."
        })

        is_digital = info.get("digital_eligible", True)
        is_branch = info.get("branch_needed", False)
        is_spec = info.get("specialist_required", False)

        user_lat = req.user_latitude or 17.4100
        user_lon = req.user_longitude or 78.4500

        branch_recommendations = rank_branches_for_customer(
            self.branches,
            user_lat=user_lat,
            user_lon=user_lon,
            specialist_required=is_spec
        )

        est_time = f"{info.get('estimated_minutes_digital', 3)} mins digital" if is_digital else f"{info.get('estimated_minutes_branch', 15)} mins at branch"

        return CustomerIntentResponse(
            query=req.query,
            matched_service=info.get("title", "Banking Service"),
            classification=info.get("classification", "DIGITAL"),
            digital_eligible=is_digital,
            branch_required=is_branch,
            summary=info.get("summary", ""),
            explanation=info.get("explanation", ""),
            estimated_time=est_time,
            digital_options=info.get("digital_options", []),
            required_documents=info.get("required_documents", []),
            recommended_branches=branch_recommendations[:3] # Top 3 recommended branches
        )

assistant_engine = CustomerAssistantEngine()
