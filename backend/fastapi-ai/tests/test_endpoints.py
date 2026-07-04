def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "fastapi-ai"

def test_threat_detection_endpoint(client):
    payload = {
        "title": "Unusual ssh attempts",
        "description": "50 failed logins",
        "severity": "high",
        "raw_data": {"ip": "203.0.113.10"}
    }
    response = client.post("/api/v1/ai/threat-detection", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "is_threat" in data
    assert "confidence" in data
    assert "recommendations" in data
    assert len(data["recommendations"]) > 0

def test_log_analysis_endpoint(client):
    payload = {
        "log_count": 500,
        "sample_logs": [{"message": "Login failed", "source": "ssh"}]
    }
    response = client.post("/api/v1/ai/log-analysis", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["total_analyzed"] == 500
    assert "anomalies_detected" in data
    assert "risk_score" in data

def test_chat_copilot_endpoint(client):
    payload = {"message": "What is MITRE ATT&CK?"}
    response = client.post("/api/v1/ai/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    assert "suggestions" in data
    assert "MITRE" in data["response"] or "adversary" in data["response"].lower()
