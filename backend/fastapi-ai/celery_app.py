import time
import asyncio
from celery import Celery
from config import settings
from sqlalchemy.future import select
from database import AsyncSessionLocal
from models.models import Alert, Incident, SecurityLog
import uuid
import json

celery_app = Celery(
    "tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

# Helper to run async code inside synchronous Celery worker threads
def run_async(coro):
    loop = asyncio.get_event_loop()
    if loop.is_running():
        # If the loop is already running, run the coroutine in a new thread or use nest_asyncio
        import nest_asyncio
        nest_asyncio.apply()
        return loop.run_until_complete(coro)
    else:
        return loop.run_until_complete(coro)

@celery_app.task(name="tasks.analyze_alert_threat")
def analyze_alert_threat(alert_id: str):
    print(f"🕵️ Celery task: Analyzing alert threat for {alert_id}...")
    time.sleep(3.0)  # Simulate AI deep analysis latency

    async def update_db():
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Alert).where(Alert.id == alert_id))
            alert = result.scalar_one_or_none()
            if alert:
                # Mock AI enrichment updates
                alert.status = "investigating"
                # Add threat analysis metadata to raw_data
                current_raw = alert.raw_data or {}
                if isinstance(current_raw, str):
                    try:
                        current_raw = json.loads(current_raw)
                    except:
                        current_raw = {}
                current_raw["ai_analysis"] = {
                    "is_threat": True,
                    "confidence": 0.89,
                    "threat_type": "brute_force",
                    "analyzed_at": time.strftime("%Y-%m-%d %H:%M:%S"),
                    "mitre_techniques": ["T1110.001", "T1078"],
                }
                alert.raw_data = current_raw
                await session.commit()
                print(f"✅ Alert {alert_id} enriched and updated to 'investigating'")

    run_async(update_db())
    return {"status": "completed", "alert_id": alert_id, "threat_detected": True}

@celery_app.task(name="tasks.generate_incident_summary")
def generate_incident_summary(incident_id: str):
    print(f"📝 Celery task: Generating incident summary for {incident_id}...")
    time.sleep(5.0)  # Simulate LLM summarization latency

    async def update_db():
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Incident).where(Incident.id == incident_id))
            incident = result.scalar_one_or_none()
            if incident:
                incident.description = (
                    f"[AI Generated Summary - {time.strftime('%Y-%m-%d %H:%M:%S')}]\n"
                    f"Executive Summary: Multiple brute force attempts detected leading to compromise.\n"
                    f"Root Cause: Weak passwords and lack of rate limiting on ssh-gateway-01.\n"
                    f"Impact: 1 system compromised, potential credential harvesting.\n"
                    f"Recommendations: Rotate VPN credentials, block IP 203.0.113.10."
                )
                await session.commit()
                print(f"✅ Incident {incident_id} description updated with AI summary")

    run_async(update_db())
    return {"status": "completed", "incident_id": incident_id}

@celery_app.task(name="tasks.analyze_logs_anomaly")
def analyze_logs_anomaly(log_count: int, sample_logs: list):
    print(f"📊 Celery task: Analyzing log anomalies for {log_count} logs...")
    time.sleep(4.0)  # Simulate batch processing latency
    return {
        "status": "completed",
        "anomalies_found": len(sample_logs) // 2 or 1,
        "risk_score_delta": +15.5,
    }

@celery_app.task(name="tasks.run_root_cause_analysis")
def run_root_cause_analysis(incident_id: str):
    print(f"🎯 Celery task: Root Cause Analysis for {incident_id}...")
    time.sleep(3.5)

    async def update_db():
        async with AsyncSessionLocal() as session:
            result = await session.execute(select(Incident).where(Incident.id == incident_id))
            incident = result.scalar_one_or_none()
            if incident:
                incident.root_cause = "CVE-2023-50164 - Apache Struts Remote Code Execution exploited via parameter injection"
                incident.impact = "High: Compromise of web-application-server-02 containing sensitive config keys"
                await session.commit()
                print(f"✅ Incident {incident_id} root cause updated")

    run_async(update_db())
    return {"status": "completed", "incident_id": incident_id}
