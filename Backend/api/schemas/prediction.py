from datetime import datetime
from typing import Optional, List, Dict, Any, Literal
from pydantic import BaseModel, Field


class ClinicalFeatures(BaseModel):
    age: int = Field(..., ge=1, le=120, description="Patient age in years (1-120)")
    sex: Literal["M", "F"] = Field(..., description="Biological sex (M: Male, F: Female)")
    chest_pain_type: Literal["ASY", "ATA", "NAP", "TA"] = Field(
        ...,
        description="Chest pain type (ASY: Asymptomatic, ATA: Atypical Angina, NAP: Non-Anginal, TA: Typical Angina)",
    )
    resting_bp: float = Field(..., ge=50.0, le=250.0, description="Resting blood pressure in mm Hg")
    cholesterol: float = Field(..., ge=0.0, le=650.0, description="Serum cholesterol in mm/dl")
    fasting_bs: Literal[0, 1] = Field(..., description="Fasting blood sugar > 120 mg/dl (1: Yes, 0: No)")
    resting_ecg: Literal["Normal", "LVH", "ST"] = Field(
        ...,
        description="Resting electrocardiogram (Normal, LVH: Left ventricular hypertrophy, ST: ST-T wave abnormality)",
    )
    max_hr: float = Field(..., ge=40.0, le=250.0, description="Maximum heart rate achieved (40-250)")
    exercise_angina: Literal["Y", "N"] = Field(..., description="Exercise-induced angina (Y: Yes, N: No)")
    oldpeak: float = Field(..., ge=-5.0, le=10.0, description="ST depression induced by exercise relative to rest")
    st_slope: Literal["Down", "Flat", "Up"] = Field(
        ..., description="Slope of the peak exercise ST segment (Down, Flat, Up)"
    )


class PredictionRequest(ClinicalFeatures):
    patient_identifier: Optional[str] = Field(None, max_length=64, description="Optional hospital patient ID")


class ShapFeatureContribution(BaseModel):
    feature: str
    feature_value: float
    shap_value: float
    absolute_shap: float
    direction: Literal["increases_risk", "decreases_risk", "neutral"]


class PredictionResponse(BaseModel):
    report_id: Optional[int] = None
    patient_identifier: Optional[str] = None
    predicted_class: int = Field(..., description="0: Low Risk of Heart Disease, 1: High Risk of Heart Disease")
    prediction_probability: float = Field(..., description="Model output probability (0.0 to 1.0)")
    risk_label: str = Field(..., description="Low Risk or Elevated Risk")
    model_version: str
    threshold: float = 0.5
    shap_features: List[ShapFeatureContribution] = []
    genai_explanation: Optional[str] = None
    genai_status: str = "success"  # success, fallback, disabled
    clinical_disclaimer: str
    created_at: datetime


class PredictionHistoryItem(BaseModel):
    id: int
    patient_identifier: Optional[str] = None
    predicted_class: int
    prediction_probability: float
    model_version: str
    created_at: datetime

    class Config:
        from_attributes = True
