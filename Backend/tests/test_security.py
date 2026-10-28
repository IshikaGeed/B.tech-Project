import sys
from pathlib import Path
import pytest
from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
    enforce_hospital_isolation,
    ROLE_HOSPITAL_ADMIN,
    ROLE_DOCTOR,
    ROLE_SYSTEM_ADMIN,
)
from database.models import User


def test_argon2_password_hashing():
    pwd = "SecUr3_P@ssword_2026!"
    hashed = hash_password(pwd)
    assert hashed != pwd
    assert verify_password(pwd, hashed) is True
    assert verify_password("Wrong_Password", hashed) is False


def test_jwt_generation_and_decoding():
    token = create_access_token(subject="42", role=ROLE_DOCTOR, hospital_id=1)
    payload = decode_access_token(token)
    assert payload["sub"] == "42"
    assert payload["role"] == ROLE_DOCTOR
    assert payload["hospital_id"] == 1


def test_hospital_isolation_enforcement():
    doctor_user = User(id=1, email="doc@test.local", role=ROLE_DOCTOR, hospital_id=1)
    admin_user = User(id=2, email="admin@test.local", role=ROLE_SYSTEM_ADMIN, hospital_id=None)

    # Doctor accessing own hospital: should succeed without error
    enforce_hospital_isolation(1, doctor_user)

    # Doctor accessing different hospital: must raise HTTP 403 Forbidden
    with pytest.raises(HTTPException) as excinfo:
        enforce_hospital_isolation(2, doctor_user)
    assert excinfo.value.status_code == 403

    # System Admin accessing any hospital: should succeed
    enforce_hospital_isolation(1, admin_user)
    enforce_hospital_isolation(2, admin_user)
