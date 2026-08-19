import os
import csv
import json
import random
from datetime import datetime, timedelta

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)

def generate_branches():
    branches = [
        {"branch_id": "BR001", "branch_name": "Hyderabad Central", "city": "Hyderabad", "area": "Abids", "latitude": 17.3900, "longitude": 78.4744, "total_staff": 10, "total_counters": 6},
        {"branch_id": "BR002", "branch_name": "Banjara Hills", "city": "Hyderabad", "area": "Banjara Hills", "latitude": 17.4156, "longitude": 78.4347, "total_staff": 8, "total_counters": 5},
        {"branch_id": "BR003", "branch_name": "Hitech City", "city": "Hyderabad", "area": "Hitech City", "latitude": 17.4435, "longitude": 78.3772, "total_staff": 9, "total_counters": 5},
        {"branch_id": "BR004", "branch_name": "Secunderabad Main", "city": "Hyderabad", "area": "Secunderabad", "latitude": 17.4399, "longitude": 78.4983, "total_staff": 8, "total_counters": 5},
        {"branch_id": "BR005", "branch_name": "Kukatpally", "city": "Hyderabad", "area": "Kukatpally", "latitude": 17.4849, "longitude": 78.4010, "total_staff": 7, "total_counters": 4},
    ]
    with open(os.path.join(DATA_DIR, "branches.csv"), "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["branch_id", "branch_name", "city", "area", "latitude", "longitude", "total_staff", "total_counters"])
        writer.writeheader()
        writer.writerows(branches)
    print("Generated branches.csv")

def generate_staff():
    staff_members = [
        # BR001 Hyderabad Central
        {"staff_id": "S001", "branch_id": "BR001", "name": "Ananya Rao", "role": "Teller", "skills": "cash,withdrawal,deposit", "available": True, "on_break": False, "experience_level": "senior", "status": "AVAILABLE", "current_assignment": "Cash"},
        {"staff_id": "S002", "branch_id": "BR001", "name": "Rahul Mehta", "role": "Service Executive", "skills": "account,statement,address", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "Account"},
        {"staff_id": "S003", "branch_id": "BR001", "name": "Priya Shah", "role": "KYC Officer", "skills": "kyc,address,account", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "KYC"},
        {"staff_id": "S004", "branch_id": "BR001", "name": "Arjun Nair", "role": "Teller", "skills": "cash,deposit,withdrawal", "available": True, "on_break": False, "experience_level": "mid", "status": "AVAILABLE", "current_assignment": "Cash"},
        {"staff_id": "S005", "branch_id": "BR001", "name": "Kavya Iyer", "role": "Relationship Manager", "skills": "loan,investment,account", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "Loans"},
        {"staff_id": "S006", "branch_id": "BR001", "name": "Vikram Das", "role": "Service Executive", "skills": "account,statement,cheque", "available": True, "on_break": False, "experience_level": "mid", "status": "AVAILABLE", "current_assignment": "General"},
        {"staff_id": "S007", "branch_id": "BR001", "name": "Neha Reddy", "role": "Universal Banker", "skills": "cash,account,kyc", "available": True, "on_break": False, "experience_level": "senior", "status": "AVAILABLE", "current_assignment": "General"},
        {"staff_id": "S008", "branch_id": "BR001", "name": "Rohan Singh", "role": "Teller", "skills": "cash,withdrawal,deposit", "available": True, "on_break": False, "experience_level": "junior", "status": "BUSY", "current_assignment": "Cash"},
        {"staff_id": "S009", "branch_id": "BR001", "name": "Meera Joshi", "role": "Service Executive", "skills": "account,address,statement", "available": True, "on_break": False, "experience_level": "mid", "status": "BUSY", "current_assignment": "Account"},
        {"staff_id": "S010", "branch_id": "BR001", "name": "Aditya Kumar", "role": "Universal Banker", "skills": "cash,account,kyc", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "KYC"},

        # BR002 Banjara Hills
        {"staff_id": "S011", "branch_id": "BR002", "name": "Siddharth Verma", "role": "Teller", "skills": "cash,withdrawal,deposit", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "Cash"},
        {"staff_id": "S012", "branch_id": "BR002", "name": "Pooja Sharma", "role": "Service Executive", "skills": "account,statement,address", "available": True, "on_break": False, "experience_level": "mid", "status": "AVAILABLE", "current_assignment": "General"},
        {"staff_id": "S013", "branch_id": "BR002", "name": "Karan Malhotra", "role": "KYC Officer", "skills": "kyc,account,address", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "KYC"},
        {"staff_id": "S014", "branch_id": "BR002", "name": "Sneha Patel", "role": "Relationship Manager", "skills": "loan,investment", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "Loans"},
        {"staff_id": "S015", "branch_id": "BR002", "name": "Manish Gupta", "role": "Universal Banker", "skills": "cash,account,kyc", "available": True, "on_break": False, "experience_level": "senior", "status": "AVAILABLE", "current_assignment": "General"},

        # BR003 Hitech City
        {"staff_id": "S016", "branch_id": "BR003", "name": "Varun Tej", "role": "Teller", "skills": "cash,withdrawal,deposit", "available": True, "on_break": False, "experience_level": "mid", "status": "AVAILABLE", "current_assignment": "Cash"},
        {"staff_id": "S017", "branch_id": "BR003", "name": "Divya Nambiar", "role": "KYC Officer", "skills": "kyc,account", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "KYC"},
        {"staff_id": "S018", "branch_id": "BR003", "name": "Deepak Roy", "role": "Universal Banker", "skills": "cash,account,kyc,loan", "available": True, "on_break": False, "experience_level": "senior", "status": "AVAILABLE", "current_assignment": "General"},

        # BR004 Secunderabad
        {"staff_id": "S019", "branch_id": "BR004", "name": "Ravi Kanth", "role": "Teller", "skills": "cash,withdrawal", "available": True, "on_break": False, "experience_level": "senior", "status": "BUSY", "current_assignment": "Cash"},
        {"staff_id": "S020", "branch_id": "BR004", "name": "Swati Deshmukh", "role": "Service Executive", "skills": "account,statement", "available": True, "on_break": False, "experience_level": "mid", "status": "AVAILABLE", "current_assignment": "General"},

        # BR005 Kukatpally
        {"staff_id": "S021", "branch_id": "BR005", "name": "Tarun Kumar", "role": "Teller", "skills": "cash,deposit", "available": True, "on_break": False, "experience_level": "junior", "status": "BUSY", "current_assignment": "Cash"},
        {"staff_id": "S022", "branch_id": "BR005", "name": "Lata Srinivasan", "role": "Universal Banker", "skills": "cash,account,kyc", "available": True, "on_break": False, "experience_level": "senior", "status": "AVAILABLE", "current_assignment": "General"},
    ]
    with open(os.path.join(DATA_DIR, "staff.csv"), "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["staff_id", "branch_id", "name", "role", "skills", "available", "on_break", "experience_level", "status", "current_assignment"])
        writer.writeheader()
        writer.writerows(staff_members)
    print("Generated staff.csv")

def generate_services():
    services = [
        {
            "service_id": "SRV001",
            "name": "Balance Enquiry",
            "category": "Information",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 3,
            "complexity": "low",
            "required_skills": ["statement", "account"],
            "documents": ["Account Number / Debit Card"]
        },
        {
            "service_id": "SRV002",
            "name": "Bank Statement",
            "category": "Information",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 4,
            "complexity": "low",
            "required_skills": ["statement", "account"],
            "documents": ["Account Number"]
        },
        {
            "service_id": "SRV003",
            "name": "Address Update",
            "category": "Account Services",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 8,
            "complexity": "medium",
            "required_skills": ["address", "account"],
            "documents": ["Valid Address Proof (Utility Bill / Passport)", "Identity Proof"]
        },
        {
            "service_id": "SRV004",
            "name": "Mobile Number Change",
            "category": "Verification",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": False,
            "avg_service_minutes": 12,
            "complexity": "medium",
            "required_skills": ["kyc", "account"],
            "documents": ["Valid Identity Document", "Aadhaar Card", "Re-registration Form"]
        },
        {
            "service_id": "SRV005",
            "name": "Cash Deposit",
            "category": "Transactions",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": False,
            "avg_service_minutes": 5,
            "complexity": "low",
            "required_skills": ["cash", "deposit"],
            "documents": ["Account Number / Deposit Slip", "PAN Card (if > Rs. 50,000)"]
        },
        {
            "service_id": "SRV006",
            "name": "Cash Withdrawal",
            "category": "Transactions",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": False,
            "avg_service_minutes": 5,
            "complexity": "low",
            "required_skills": ["cash", "withdrawal"],
            "documents": ["Cheque Book / Passbook", "Valid ID"]
        },
        {
            "service_id": "SRV007",
            "name": "KYC Update",
            "category": "Compliance",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": False,
            "avg_service_minutes": 18,
            "complexity": "high",
            "required_skills": ["kyc"],
            "documents": ["Aadhaar Card", "PAN Card", "Recent Passport Photo", "Address Proof"]
        },
        {
            "service_id": "SRV008",
            "name": "Cheque Book Request",
            "category": "Account Services",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 6,
            "complexity": "low",
            "required_skills": ["cheque", "account"],
            "documents": ["Account Number", "ID Proof"]
        },
        {
            "service_id": "SRV009",
            "name": "Account Opening",
            "category": "Account Services",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": False,
            "avg_service_minutes": 22,
            "complexity": "high",
            "required_skills": ["account", "kyc"],
            "documents": ["PAN Card", "Aadhaar Card", "2 Passport Photos", "Initial Deposit Cash/Cheque"]
        },
        {
            "service_id": "SRV010",
            "name": "Loan Enquiry",
            "category": "Advisory",
            "digital_available": False,
            "branch_required": True,
            "specialist_required": True,
            "avg_service_minutes": 25,
            "complexity": "high",
            "required_skills": ["loan", "investment"],
            "documents": ["Salary Slips (3 months)", "6 Months Bank Statement", "ITR Returns", "KYC Docs"]
        },
        {
            "service_id": "SRV011",
            "name": "Fixed Deposit",
            "category": "Investments",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 10,
            "complexity": "medium",
            "required_skills": ["investment", "account"],
            "documents": ["PAN Card", "Savings Account"]
        },
        {
            "service_id": "SRV012",
            "name": "Complaint / Dispute",
            "category": "Support",
            "digital_available": True,
            "branch_required": False,
            "specialist_required": False,
            "avg_service_minutes": 15,
            "complexity": "medium",
            "required_skills": ["account", "statement"],
            "documents": ["Transaction Reference ID", "Written Complaint / Dispute Form"]
        }
    ]
    with open(os.path.join(DATA_DIR, "services.json"), "w", encoding="utf-8") as f:
        json.dump(services, f, indent=2)
    print("Generated services.json")

def generate_service_knowledge():
    knowledge = {
        "bank_statement": {
            "title": "Bank Statement Request",
            "digital_eligible": True,
            "classification": "DIGITAL",
            "summary": "You do not need to visit a branch to get your account statement.",
            "digital_options": ["BranchFlow Mobile App -> Accounts -> Statements", "NetBanking Portal -> e-Statements (PDF download)"],
            "estimated_minutes_digital": 2,
            "required_documents": ["Account Number", "Registered Mobile for OTP"],
            "branch_needed": False,
            "explanation": "Account statements are generated instantly through digital self-service without physical verification."
        },
        "balance_enquiry": {
            "title": "Balance Enquiry",
            "digital_eligible": True,
            "classification": "DIGITAL",
            "summary": "Instant balance check via Mobile App or SMS Banking.",
            "digital_options": ["BranchFlow Mobile App", "Missed Call Banking (1800-XXX-XXXX)", "WhatsApp Banking"],
            "estimated_minutes_digital": 1,
            "required_documents": ["Registered Mobile Number"],
            "branch_needed": False,
            "explanation": "Balance checks are 100% automated digitally."
        },
        "address_update": {
            "title": "Address Change / Update",
            "digital_eligible": True,
            "classification": "GUIDED_DIGITAL",
            "summary": "Address can be updated online if you have Aadhaar e-KYC authentication.",
            "digital_options": ["NetBanking Profile Update with Aadhaar OTP"],
            "estimated_minutes_digital": 5,
            "required_documents": ["Aadhaar Number with linked Mobile", "Utility Bill / Passport (if non-Aadhaar)"],
            "branch_needed": False,
            "explanation": "Aadhaar e-KYC permits instant online address verification."
        },
        "mobile_number_change": {
            "title": "Mobile Number Change",
            "digital_eligible": False,
            "classification": "BRANCH",
            "summary": "Physical branch visit is required for biometric/signature security verification.",
            "digital_options": [],
            "estimated_minutes_branch": 15,
            "required_documents": ["Original Valid ID (Aadhaar/Passport/Voter ID)", "Mobile Re-registration Form"],
            "branch_needed": True,
            "explanation": "Mobile number changes control OTP security and require strict face-to-face authentication."
        },
        "cash_deposit": {
            "title": "Cash Deposit",
            "digital_eligible": False,
            "classification": "BRANCH",
            "summary": "Cash deposit requires physical counter or Cash Deposit Machine (CDM).",
            "digital_options": ["24/7 Cash Deposit Machine (CDM) at Branch ATM Kiosk"],
            "estimated_minutes_branch": 5,
            "required_documents": ["Account Number / Deposit Slip", "PAN Card for cash > Rs. 50,000"],
            "branch_needed": True,
            "explanation": "Physical currency handling requires counter or CDM processing."
        },
        "kyc_update": {
            "title": "Re-KYC / KYC Verification",
            "digital_eligible": False,
            "classification": "BRANCH",
            "summary": "Branch verification required for full biometric and document verification.",
            "digital_options": [],
            "estimated_minutes_branch": 18,
            "required_documents": ["Aadhaar Card", "PAN Card", "Passport Photograph", "Address Proof"],
            "branch_needed": True,
            "explanation": "RBI regulatory guidelines require physical or Video-KYC verification for periodic re-KYC."
        },
        "loan_enquiry": {
            "title": "Loan Application & Advisory",
            "digital_eligible": False,
            "classification": "SPECIALIST",
            "summary": "Requires meeting with a Relationship Manager / Loan Specialist.",
            "digital_options": ["Online Pre-Approval Application"],
            "estimated_minutes_branch": 25,
            "required_documents": ["Salary Slips (last 3 months)", "6 Months Bank Statements", "Tax Returns (ITR)", "KYC"],
            "branch_needed": True,
            "specialist_required": True,
            "explanation": "Financial evaluation and customized credit structure require specialized relationship manager advice."
        }
    }
    with open(os.path.join(DATA_DIR, "service_knowledge.json"), "w", encoding="utf-8") as f:
        json.dump(knowledge, f, indent=2)
    print("Generated service_knowledge.json")

def generate_appointments():
    appointments = []
    branches = ["BR001", "BR002", "BR003", "BR004", "BR005"]
    services = ["KYC Update", "Account Opening", "Loan Enquiry", "Address Update"]
    customers = ["Suresh Kumar", "Anita Sharma", "Mohammed Ali", "Lakshmi Prasanna", "Venkat Rao", "Rajesh Gupta", "Priya Verma"]
    
    app_id = 100
    for branch_id in branches:
        for hour in [10, 11, 12, 14, 15]:
            for minute in [0, 30]:
                if random.random() > 0.4:
                    app_id += 1
                    appointments.append({
                        "appointment_id": f"APP{app_id}",
                        "branch_id": branch_id,
                        "time": f"{hour:02d}:{minute:02d}",
                        "service_type": random.choice(services),
                        "customer_name": random.choice(customers),
                        "expected_duration": random.choice([15, 20, 25])
                    })
    
    with open(os.path.join(DATA_DIR, "appointments.csv"), "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["appointment_id", "branch_id", "time", "service_type", "customer_name", "expected_duration"])
        writer.writeheader()
        writer.writerows(appointments)
    print("Generated appointments.csv")

def generate_branch_operations():
    # 30 days history, 15-minute intervals 09:00 to 17:00 (33 intervals / day)
    start_date = datetime.now() - timedelta(days=30)
    branches = ["BR001", "BR002", "BR003", "BR004", "BR005"]
    
    records = []
    for day in range(30):
        current_date = start_date + timedelta(days=day)
        day_of_week = current_date.weekday() # 0 = Mon, 4 = Fri, 5=Sat, 6=Sun
        if day_of_week >= 5: # Skip weekends for branch ops
            continue
        
        is_monday = (day_of_week == 0)
        is_friday = (day_of_week == 4)
        is_monthend = (current_date.day >= 28 or current_date.day <= 2)
        is_salary = (current_date.day in [1, 2, 3, 30, 31])
        
        for h in range(9, 17):
            for m in [0, 15, 30, 45]:
                if h == 16 and m > 45:
                    continue
                
                timestamp_str = current_date.strftime(f"%Y-%m-%d {h:02d}:{m:02d}:00")
                time_of_day_val = h + (m / 60.0)
                
                # Base arrival multiplier curve
                if 10.0 <= time_of_day_val <= 12.5:
                    time_factor = 1.8 # Morning peak
                elif 12.5 < time_of_day_val <= 14.0:
                    time_factor = 2.2 # Lunch / early afternoon peak
                elif 14.0 < time_of_day_val <= 16.0:
                    time_factor = 1.4 # Afternoon moderate
                else:
                    time_factor = 0.8 # Early morning / late afternoon
                
                if is_monday:
                    time_factor *= 1.25
                if is_friday:
                    time_factor *= 1.3
                if is_monthend:
                    time_factor *= 1.4
                if is_salary:
                    time_factor *= 1.35
                
                for b_id in branches:
                    base_rate = 8.0 if b_id in ["BR001", "BR003"] else 6.0
                    expected_arrivals = max(2, int(random.gauss(base_rate * time_factor / 2.0, 1.5)))
                    
                    active_staff = random.choice([7, 8, 9]) if b_id == "BR001" else random.choice([5, 6, 7])
                    served = min(expected_arrivals + random.randint(-1, 2), active_staff * 2)
                    queue_len = max(0, expected_arrivals - served + random.randint(1, 4))
                    avg_service_time = round(random.uniform(5.5, 9.5), 1)
                    
                    # Service mix percentages
                    if is_salary:
                        cash_pct = 0.35
                        account_pct = 0.30
                        kyc_pct = 0.20
                        loan_pct = 0.15
                    elif is_monthend:
                        account_pct = 0.40
                        kyc_pct = 0.30
                        cash_pct = 0.20
                        loan_pct = 0.10
                    else:
                        cash_pct = 0.30
                        account_pct = 0.25
                        kyc_pct = 0.25
                        loan_pct = 0.20
                    
                    records.append({
                        "timestamp": timestamp_str,
                        "branch_id": b_id,
                        "arrivals": expected_arrivals,
                        "served": served,
                        "queue_length": queue_len,
                        "avg_service_time": avg_service_time,
                        "active_staff": active_staff,
                        "appointments": random.randint(0, 3),
                        "abandoned": random.randint(0, 1) if queue_len > 12 else 0,
                        "cash_pct": round(cash_pct, 2),
                        "account_pct": round(account_pct, 2),
                        "kyc_pct": round(kyc_pct, 2),
                        "loan_pct": round(loan_pct, 2),
                        "digital_eligible_pct": round(random.uniform(0.25, 0.40), 2)
                    })
    
    with open(os.path.join(DATA_DIR, "branch_operations.csv"), "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=[
            "timestamp", "branch_id", "arrivals", "served", "queue_length", 
            "avg_service_time", "active_staff", "appointments", "abandoned", 
            "cash_pct", "account_pct", "kyc_pct", "loan_pct", "digital_eligible_pct"
        ])
        writer.writeheader()
        writer.writerows(records)
    print(f"Generated branch_operations.csv ({len(records)} rows)")

if __name__ == "__main__":
    generate_branches()
    generate_staff()
    generate_services()
    generate_service_knowledge()
    generate_appointments()
    generate_branch_operations()
    print("All synthetic datasets generated successfully!")
