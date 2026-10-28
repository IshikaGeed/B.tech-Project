import sys
import argparse
import secrets
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database.connection import SessionLocal
from database.models import User
from core.security import hash_password, ROLE_SYSTEM_ADMIN


def create_admin(email: str, full_name: str, password: str = None):
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"Error: User with email '{email}' already exists (ID: {existing.id}, Role: {existing.role}).")
            return existing

        if not password:
            password = secrets.token_urlsafe(12)
            is_generated = True
        else:
            is_generated = False

        admin_user = User(
            email=email,
            full_name=full_name,
            password_hash=hash_password(password),
            role=ROLE_SYSTEM_ADMIN,
            hospital_id=None,
            is_active=True,
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

        print("\n=======================================================")
        print("SYSTEM ADMIN CREATED SUCCESSFULLY")
        print("=======================================================")
        print(f"User ID:    {admin_user.id}")
        print(f"Email:      {admin_user.email}")
        print(f"Full Name:  {admin_user.full_name}")
        print(f"Role:       {admin_user.role}")
        if is_generated:
            print(f"Generated Password: {password}")
            print("IMPORTANT: Save this password now; it will not be displayed again.")
        else:
            print("Password:   [Stored as Argon2id Hash]")
        print("=======================================================\n")
        return admin_user
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Securely create an initial System Administrator")
    parser.add_argument("--email", default="admin@healthcare-fl.local", help="Admin email address")
    parser.add_argument("--name", default="System Administrator", help="Admin full name")
    parser.add_argument("--password", default=None, help="Optional password (if omitted, a secure random one is generated)")

    args = parser.parse_args()
    create_admin(args.email, args.name, args.password)
