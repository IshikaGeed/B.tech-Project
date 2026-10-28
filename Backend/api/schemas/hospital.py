from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class HospitalBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    code: str = Field(..., min_length=2, max_length=30)
    location: Optional[str] = Field(None, max_length=255)
    contact_email: Optional[str] = Field(None, max_length=150)


class HospitalCreate(HospitalBase):
    pass


class HospitalResponse(HospitalBase):
    id: int
    status: str
    patient_count: Optional[int] = 0
    created_at: datetime

    class Config:
        from_attributes = True


class HospitalDetail(HospitalResponse):
    active_doctors_count: Optional[int] = 0
    fl_submissions_count: Optional[int] = 0
    current_global_model_version: Optional[str] = "v1.0-round14-best"
