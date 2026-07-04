"""AI Security Copilot (Chat) Endpoint — Mock"""
import uuid
from datetime import datetime
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    context: Optional[dict] = None

MOCK_RESPONSES = {
    "default": "I'm the SOC Security Copilot. I can help you analyze threats, investigate incidents, search for IOCs, explain MITRE ATT&CK techniques, and provide security recommendations. How can I assist you today?",
    "threat": "Based on my analysis, this appears to be a potential threat. I recommend: 1) Isolating the affected system, 2) Collecting forensic evidence, 3) Checking related IOCs across your environment, 4) Escalating to the incident response team.",
    "mitre": "MITRE ATT&CK is a knowledge base of adversary tactics and techniques. The framework is organized into 14 tactics (the 'why') and hundreds of techniques (the 'how'). Common tactics include Initial Access, Execution, Persistence, Privilege Escalation, and Exfiltration.",
    "incident": "For incident investigation, I recommend: 1) Establish a timeline of events, 2) Identify all affected systems and accounts, 3) Collect and preserve evidence, 4) Determine the attack vector and scope, 5) Implement containment measures, 6) Begin remediation and recovery.",
}

@router.post("/chat")
async def security_copilot(request: ChatRequest):
    msg_lower = request.message.lower()
    if any(w in msg_lower for w in ["threat", "attack", "malware", "suspicious"]): response = MOCK_RESPONSES["threat"]
    elif any(w in msg_lower for w in ["mitre", "att&ck", "technique", "tactic"]): response = MOCK_RESPONSES["mitre"]
    elif any(w in msg_lower for w in ["incident", "investigate", "breach", "respond"]): response = MOCK_RESPONSES["incident"]
    else: response = MOCK_RESPONSES["default"]

    return {
        "request_id": str(uuid.uuid4()),
        "conversation_id": request.conversation_id or str(uuid.uuid4()),
        "response": response,
        "suggestions": ["Analyze recent alerts", "Show MITRE ATT&CK heatmap", "Investigate top threats", "Generate security report"],
        "sources": [{"type": "knowledge_base", "reference": "SOC Playbook v3.2"}],
        "timestamp": datetime.utcnow().isoformat(),
    }
