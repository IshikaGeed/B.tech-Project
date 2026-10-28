from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from core.security import (
    verify_password,
    create_access_token,
    get_current_user,
)
from database.connection import get_db
from database.models import User, AuditEvent, Hospital
from api.schemas.auth import LoginRequest, TokenResponse, UserProfileResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(request_data: LoginRequest, request: Request, db: Session = Depends(get_db)):
    """Authenticate user with email and password, issuing a signed JWT."""
    user = db.query(User).filter(User.email == request_data.email).first()

    if not user or not verify_password(request_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is deactivated. Contact the system administrator.",
        )

    # Log successful login audit event
    ip = request.client.host if request.client else "unknown"
    audit = AuditEvent(
        user_id=user.id,
        action="USER_LOGIN",
        entity_type="USER",
        entity_id=str(user.id),
        details=f"User {user.email} logged in with role {user.role}",
        ip_address=ip,
    )
    db.add(audit)
    db.commit()

    token = create_access_token(
        subject=str(user.id),
        role=user.role,
        hospital_id=user.hospital_id,
    )

    hospital_name = user.hospital.name if user.hospital else None

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
            "hospital_id": user.hospital_id,
            "hospital_name": hospital_name,
            "is_active": user.is_active,
        },
    }


@router.get("/me", response_model=UserProfileResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Retrieve authenticated user's profile and permissions."""
    hospital_name = current_user.hospital.name if current_user.hospital else None
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "hospital_id": current_user.hospital_id,
        "hospital_name": hospital_name,
        "is_active": current_user.is_active,
    }
