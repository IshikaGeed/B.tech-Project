import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from api.main import app
from database.connection import SessionLocal
from database.models import User, Hospital
from core.security import hash_password, create_access_token, ROLE_DOCTOR, ROLE_SYSTEM_ADMIN

client = TestClient(app)


def test_health_check_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "mssql+pyodbc"


def test_prediction_status_endpoint():
    response = client.get("/api/predictions/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["model_loaded"] is True
    assert data["feature_count"] == 20


def test_unauthenticated_access_rejected():
    response = client.post("/api/predictions", json={})
    assert response.status_code == 401


def test_prediction_endpoint_with_auth():
    # Setup test doctor user
    db = SessionLocal()
    try:
        hospital = db.query(Hospital).first()
        test_email = "test.doctor@hospital.local"
        doctor = db.query(User).filter(User.email == test_email).first()
        if not doctor:
            doctor = User(
                email=test_email,
                password_hash=hash_password("DoctorPass_2026!"),
                full_name="Dr. Test Physician",
                role=ROLE_DOCTOR,
                hospital_id=hospital.id if hospital else None,
                is_active=True,
            )
            db.add(doctor)
            db.commit()
            db.refresh(doctor)

        token = create_access_token(
            subject=str(doctor.id),
            role=ROLE_DOCTOR,
            hospital_id=doctor.hospital_id,
        )
    finally:
        db.close()

    headers = {"Authorization": f"Bearer {token}"}
    payload = {
        "patient_identifier": "TEST-PT-001",
        "age": 52,
        "sex": "M",
        "chest_pain_type": "ASY",
        "resting_bp": 140.0,
        "cholesterol": 240.0,
        "fasting_bs": 1,
        "resting_ecg": "Normal",
        "max_hr": 145.0,
        "exercise_angina": "Y",
        "oldpeak": 2.0,
        "st_slope": "Flat",
    }

    response = client.post("/api/predictions", json=payload, headers=headers)
    assert response.status_code == 200
    result = response.json()
    assert "report_id" in result
    assert result["predicted_class"] in (0, 1)
    assert 0.0 <= result["prediction_probability"] <= 1.0
    assert len(result["shap_features"]) > 0
    assert "Research Prototype Only" in result["clinical_disclaimer"]
