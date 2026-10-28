from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field


class PatientRecordCreate(BaseModel):
    patient_identifier: str = Field(..., min_length=2, max_length=64)
    age: int = Field(..., ge=1, le=120)
    sex: Literal["M", "F"]
    chest_pain_type: Literal["ASY", "ATA", "NAP", "TA"]
    resting_bp: float = Field(..., ge=50.0, le=250.0)
    cholesterol: float = Field(..., ge=0.0, le=650.0)
    fasting_bs: Literal[0, 1]
    resting_ecg: Literal["Normal", "LVH", "ST"]
    max_hr: float = Field(..., ge=40.0, le=250.0)
    exercise_angina: Literal["Y", "N"]
    oldpeak: float = Field(..., ge=-5.0, le=10.0)
    st_slope: Literal["Down", "Flat", "Up"]
    heart_disease: Optional[Literal[0, 1]] = None


class PatientRecordResponse(BaseModel):
    id: int
    hospital_id: int
    patient_identifier: str
    age: int
    sex: str
    chest_pain_type: str
    resting_bp: float
    cholesterol: float
    fasting_bs: int
    resting_ecg: str
    max_hr: float
    exercise_angina: str
    oldpeak: float
    st_slope: str
    heart_disease: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
