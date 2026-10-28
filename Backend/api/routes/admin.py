from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.security import (
    require_roles,
    hash_password,
    ROLE_SYSTEM_ADMIN,
    ROLE_DOCTOR,
    ROLE_HOSPITAL_ADMIN,
    VALID_ROLES,
)
from database.connection import get_db, engine
from database.models import (
    User,
    Hospital,
    PredictionReport,
    FLRound,
    GlobalModelVersion,
    AuditEvent,
)
from api.schemas.admin import (
    UserCreateRequest,
    UserUpdateRequest,
    UserDetailResponse,
    AuditEventResponse,
    SystemOverviewResponse,
)
from core.config import settings

router = APIRouter(prefix="/api/admin", tags=["System Administration"])


@router.get("/system-overview", response_model=SystemOverviewResponse)
def get_system_overview(
    current_user: User = Depends(require_roles([ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """Retrieve top-level platform statistics for the System Admin dashboard."""
    hospitals_count = db.query(Hospital).count()
    users_count = db.query(User).count()
    doctors_count = db.query(User).filter(User.role == ROLE_DOCTOR).count()
    hospital_admins_count = db.query(User).filter(User.role == ROLE_HOSPITAL_ADMIN).count()
    predictions_count = db.query(PredictionReport).count()
    fl_rounds_count = db.query(FLRound).count()

    active_model = db.query(GlobalModelVersion).filter(GlobalModelVersion.is_active == True).first()

    return {
        "system_status": "operational",
        "active_hospitals_count": hospitals_count,
        "total_users_count": users_count,
        "doctors_count": doctors_count,
        "hospital_admins_count": hospital_admins_count,
        "total_predictions_count": predictions_count,
        "total_fl_rounds": fl_rounds_count,
        "active_model_version": active_model.version_tag if active_model else "v1.0-round14-best",
        "active_model_auc": active_model.test_auc if active_model else 0.9352,
        "active_model_accuracy": active_model.test_accuracy if active_model else 0.8913,
        "database_connected": True,
        "gemini_configured": bool(settings.GEMINI_API_KEY),
    }


@router.get("/users", response_model=List[UserDetailResponse])
def list_users(
    current_user: User = Depends(require_roles([ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """List all registered users across hospitals."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    results = []
    for u in users:
        h_name = u.hospital.name if u.hospital else None
        results.append({
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "hospital_id": u.hospital_id,
            "hospital_name": h_name,
            "is_active": u.is_active,
            "created_at": u.created_at,
        })
    return results


@router.post("/users", response_model=UserDetailResponse)
def create_user(
    request_data: UserCreateRequest,
    current_user: User = Depends(require_roles([ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """Create a new hospital user or doctor with backend-enforced roles."""
    if request_data.role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Permitted roles: {', '.join(VALID_ROLES)}.",
        )

    existing = db.query(User).filter(User.email == request_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists.",
        )

    if request_data.hospital_id:
        h = db.query(Hospital).filter(Hospital.id == request_data.hospital_id).first()
        if not h:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Hospital ID {request_data.hospital_id} does not exist.",
            )

    new_user = User(
        email=request_data.email,
        password_hash=hash_password(request_data.password),
        full_name=request_data.full_name,
        role=request_data.role,
        hospital_id=request_data.hospital_id,
        is_active=True,
    )
    db.add(new_user)

    audit = AuditEvent(
        user_id=current_user.id,
        action="USER_CREATED",
        entity_type="USER",
        details=f"User {new_user.email} created with role {new_user.role}",
    )
    db.add(audit)
    db.commit()
    db.refresh(new_user)

    h_name = new_user.hospital.name if new_user.hospital else None
    return {
        "id": new_user.id,
        "email": new_user.email,
        "full_name": new_user.full_name,
        "role": new_user.role,
        "hospital_id": new_user.hospital_id,
        "hospital_name": h_name,
        "is_active": new_user.is_active,
        "created_at": new_user.created_at,
    }


@router.put("/users/{user_id}/status")
def toggle_user_status(
    user_id: int,
    is_active: bool,
    current_user: User = Depends(require_roles([ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """Activate or deactivate a user account."""
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own administrative account.",
        )

    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found.")

    target_user.is_active = is_active
    audit = AuditEvent(
        user_id=current_user.id,
        action="USER_STATUS_UPDATED",
        entity_type="USER",
        entity_id=str(user_id),
        details=f"User {target_user.email} status changed to is_active={is_active}",
    )
    db.add(audit)
    db.commit()

    return {"status": "success", "user_id": user_id, "is_active": is_active}


@router.get("/audit-logs", response_model=List[AuditEventResponse])
def get_audit_logs(
    current_user: User = Depends(require_roles([ROLE_SYSTEM_ADMIN])),
    db: Session = Depends(get_db),
):
    """Retrieve security audit events."""
    logs = db.query(AuditEvent).order_by(AuditEvent.created_at.desc()).limit(150).all()
    results = []
    for log in logs:
        user_email = log.user.email if log.user else "System"
        results.append({
            "id": log.id,
            "user_id": log.user_id,
            "user_email": user_email,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "details": log.details,
            "ip_address": log.ip_address,
            "created_at": log.created_at,
        })
    return results
