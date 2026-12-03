from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from core.security import (
    verify_password,
    hash_password,
    create_access_token,
    get_current_user,
    ROLE_DOCTOR,
    ROLE_HOSPITAL_ADMIN,
)
from database.connection import get_db
from database.models import User, AuditEvent, Hospital
from api.schemas.auth import LoginRequest, RegisterRequest, TokenResponse, UserProfileResponse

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


@router.post("/register", response_model=TokenResponse)
def register(request_data: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    """Register a new user account with doctor or hospital_admin role."""
    allowed_roles = [ROLE_DOCTOR, ROLE_HOSPITAL_ADMIN]
    if request_data.role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Registration is only available for roles: {', '.join(allowed_roles)}.",
        )

    clean_email = request_data.email.strip().lower()
    existing = db.query(User).filter(User.email == clean_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    hospital_id = request_data.hospital_id
    if hospital_id:
        h = db.query(Hospital).filter(Hospital.id == hospital_id).first()
        if not h:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Hospital ID {hospital_id} does not exist.",
            )
    else:
        # Assign to first active hospital by default if none specified
        first_h = db.query(Hospital).filter(Hospital.status == "active").first()
        if first_h:
            hospital_id = first_h.id

    new_user = User(
        email=clean_email,
        password_hash=hash_password(request_data.password),
        full_name=request_data.full_name.strip(),
        role=request_data.role,
        hospital_id=hospital_id,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    ip = request.client.host if request.client else "unknown"
    audit = AuditEvent(
        user_id=new_user.id,
        action="USER_REGISTER",
        entity_type="USER",
        entity_id=str(new_user.id),
        details=f"User {new_user.email} registered account with role {new_user.role}",
        ip_address=ip,
    )
    db.add(audit)
    db.commit()

    token = create_access_token(
        subject=str(new_user.id),
        role=new_user.role,
        hospital_id=new_user.hospital_id,
    )

    hospital_name = new_user.hospital.name if new_user.hospital else None

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
            "hospital_id": new_user.hospital_id,
            "hospital_name": hospital_name,
            "is_active": new_user.is_active,
        },
    }


@router.get("/hospitals")
def get_registration_hospitals(db: Session = Depends(get_db)):
    """Public list of active hospitals for user registration."""
    hospitals = db.query(Hospital).filter(Hospital.status == "active").all()
    return [{"id": h.id, "name": h.name, "code": h.code, "location": h.location} for h in hospitals]
