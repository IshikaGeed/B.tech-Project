import json
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.security import (
    get_current_user,
    require_roles,
    enforce_hospital_isolation,
    ROLE_DOCTOR,
    ROLE_SYSTEM_ADMIN,
)
from database.connection import get_db
from database.models import User, PredictionReport, AuditEvent
from api.schemas.prediction import (
    PredictionRequest,
    PredictionResponse,
    PredictionHistoryItem,
)
from services.ml_service import ml_service
from services.explainability_service import explainability_service
from services.genai_service import genai_service, CLINICAL_DISCLAIMER

router = APIRouter(prefix="/api/predictions", tags=["Predictions"])


@router.get("/status")
def prediction_status():
    """Health check for prediction engine dependencies."""
    return {
        "status": "online",
        "model_loaded": ml_service.model is not None,
        "preprocessor_loaded": ml_service.preprocessor is not None,
        "model_version": ml_service.model_version,
        "feature_count": len(ml_service.feature_names),
    }


@router.post("", response_model=PredictionResponse)
def create_prediction(
    request_data: PredictionRequest,
    current_user: User = Depends(require_roles([ROLE_DOCTOR, ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """
    Submits patient measurements for heart disease risk classification,
    computes local SHAP explanations, and requests a GenAI narrative.
    """
    data_dict = request_data.model_dump()

    # 1. Run inference
    try:
        pred_result = ml_service.predict(data_dict)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference execution failed: {str(exc)}",
        )

    # 2. Run SHAP local explanation
    try:
        shap_features, _ = explainability_service.explain_instance(
            pred_result["processed_vector"],
            nsamples=50,
            top_k=8,
        )
    except Exception as exc:
        shap_features = []

    # 3. Generate GenAI explanation
    genai_res = genai_service.generate_explanation(
        patient_data=data_dict,
        prediction_result=pred_result,
        shap_features=shap_features,
    )

    # 4. Persist to Microsoft SQL Server
    now = datetime.now(timezone.utc)
    report = PredictionReport(
        doctor_id=current_user.id,
        hospital_id=current_user.hospital_id,
        patient_identifier=request_data.patient_identifier or f"PAT-{int(now.timestamp())}",
        input_features=json.dumps(data_dict),
        predicted_class=pred_result["predicted_class"],
        prediction_probability=pred_result["prediction_probability"],
        model_version=pred_result["model_version"],
        shap_summary=json.dumps(shap_features),
        genai_explanation=genai_res.get("explanation"),
        clinical_disclaimer=CLINICAL_DISCLAIMER,
        created_at=now,
    )
    db.add(report)

    # 5. Log audit event
    audit = AuditEvent(
        user_id=current_user.id,
        action="PREDICTION_CREATED",
        entity_type="PREDICTION_REPORT",
        details=f"Prediction generated: class={pred_result['predicted_class']}, prob={pred_result['prediction_probability']:.4f}",
    )
    db.add(audit)
    db.commit()
    db.refresh(report)

    return {
        "report_id": report.id,
        "patient_identifier": report.patient_identifier,
        "predicted_class": pred_result["predicted_class"],
        "prediction_probability": pred_result["prediction_probability"],
        "risk_label": pred_result["risk_label"],
        "model_version": pred_result["model_version"],
        "threshold": pred_result["threshold"],
        "shap_features": shap_features,
        "genai_explanation": genai_res.get("explanation"),
        "genai_status": genai_res.get("status", "success"),
        "clinical_disclaimer": CLINICAL_DISCLAIMER,
        "created_at": report.created_at,
    }


@router.get("/history", response_model=List[PredictionHistoryItem])
def get_prediction_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Returns prediction history scoped to authorized hospital / doctor.
    """
    query = db.query(PredictionReport)

    if current_user.role == ROLE_DOCTOR:
        # Doctors see reports from their hospital
        query = query.filter(PredictionReport.hospital_id == current_user.hospital_id)
    elif current_user.role != ROLE_SYSTEM_ADMIN:
        # Hospital admin sees reports for their hospital
        query = query.filter(PredictionReport.hospital_id == current_user.hospital_id)

    reports = query.order_by(PredictionReport.created_at.desc()).limit(100).all()
    return reports


@router.get("/{report_id}", response_model=PredictionResponse)
def get_prediction_detail(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retrieve full prediction report with SHAP and GenAI explanation."""
    report = db.query(PredictionReport).filter(PredictionReport.id == report_id).first()
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prediction report not found.",
        )

    # Hospital data isolation
    if report.hospital_id:
        enforce_hospital_isolation(report.hospital_id, current_user)

    shap_features = json.loads(report.shap_summary) if report.shap_summary else []
    risk_label = "Elevated Risk" if report.predicted_class == 1 else "Low Risk"

    return {
        "report_id": report.id,
        "patient_identifier": report.patient_identifier,
        "predicted_class": report.predicted_class,
        "prediction_probability": report.prediction_probability,
        "risk_label": risk_label,
        "model_version": report.model_version,
        "threshold": 0.5,
        "shap_features": shap_features,
        "genai_explanation": report.genai_explanation,
        "genai_status": "success",
        "clinical_disclaimer": report.clinical_disclaimer,
        "created_at": report.created_at,
    }
