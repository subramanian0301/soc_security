"""
SOC Platform — FastAPI AI Service
Enterprise-grade AI/ML service for security intelligence, threat detection,
log analysis, incident summarization, and security copilot.
"""

import time
import uuid
import sys
import subprocess
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from api.v1 import threat_detection, log_analysis, incident_summary, malware, root_cause, risk_prediction, chat
from api.health import router as health_router


# Keep references to background processes to terminate them on exit
bg_processes = []

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    print(f"🚀 FastAPI AI Service starting in {settings.ENVIRONMENT} mode")
    
    # ─── Start Celery Worker ─────────────────────────────────
    try:
        celery_cmd = [sys.executable, "-m", "celery", "-A", "celery_app.celery_app", "worker", "--loglevel=info", "--pool=threads"]
        print(f"🔥 Starting Celery Worker: {' '.join(celery_cmd)}")
        worker_proc = subprocess.Popen(celery_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        bg_processes.append(worker_proc)
    except Exception as e:
        print(f"❌ Failed to start Celery worker: {str(e)}")
        
    # ─── Start RabbitMQ Consumer ─────────────────────────────
    try:
        consumer_cmd = [sys.executable, "consumer.py"]
        print(f"🔥 Starting RabbitMQ Consumer: {' '.join(consumer_cmd)}")
        consumer_proc = subprocess.Popen(consumer_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        bg_processes.append(consumer_proc)
    except Exception as e:
        print(f"❌ Failed to start RabbitMQ consumer: {str(e)}")
        
    yield
    
    print("🛑 FastAPI AI Service shutting down. Terminating background processes...")
    for proc in bg_processes:
        try:
            proc.terminate()
            proc.wait(timeout=5)
            print(f"✅ Terminated background process PID {proc.pid}")
        except Exception as e:
            print(f"⚠️ Error terminating process: {str(e)}")
            try:
                proc.kill()
            except:
                pass
