from fastapi import APIRouter
from fastapi.responses import JSONResponse
import time

router = APIRouter()
_start_time = time.time()


@router.get("/health")
async def health_check():
    return JSONResponse(content={
        "status": "healthy",
        "service": "fastapi-ai",
        "version": "1.0.0",
        "uptime": round(time.time() - _start_time, 2),
    })
