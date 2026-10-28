from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class UserCreateRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=150)
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2, max_length=150)
    role: str = Field(..., description="hospital_admin, doctor, or system_admin")
    hospital_id: Optional[int] = None


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    hospital_id: Optional[int] = None
    is_active: Optional[bool] = None


class UserDetailResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    hospital_id: Optional[int] = None
    hospital_name: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AuditEventResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    user_email: Optional[str] = None
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SystemOverviewResponse(BaseModel):
    system_status: str
    active_hospitals_count: int
    total_users_count: int
    doctors_count: int
    hospital_admins_count: int
    total_predictions_count: int
    total_fl_rounds: int
    active_model_version: Optional[str] = None
    active_model_auc: Optional[float] = None
    active_model_accuracy: Optional[float] = None
    database_connected: bool
    gemini_configured: bool
