import sys
from pathlib import Path
import pytest
from sqlalchemy import text, inspect

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database.connection import engine, SessionLocal
from database.models import Hospital, User, FLRound, GlobalModelVersion


def test_sql_server_connection():
    """Verify live connectivity to SQL Server 2025 Developer via ODBC Driver 18."""
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1 AS is_alive")).scalar()
        assert result == 1


def test_required_tables_exist():
    """Verify that all 8 core entities exist in HealthcareFLDB."""
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    expected = {
        "hospitals",
        "users",
        "patient_records",
        "prediction_reports",
        "fl_rounds",
        "client_submissions",
        "global_model_versions",
        "audit_events",
    }
    assert expected.issubset(set(tables)), f"Missing tables: {expected - set(tables)}"


def test_seeded_data_integrity():
    """Ensure seeded hospitals, FL rounds, and global model versions match verified metrics."""
    db = SessionLocal()
    try:
        hospitals = db.query(Hospital).all()
        assert len(hospitals) >= 3, "Expected at least 3 seeded hospitals"

        rounds = db.query(FLRound).all()
        assert len(rounds) >= 20, "Expected at least 20 historical FL rounds"

        active_model = db.query(GlobalModelVersion).filter(GlobalModelVersion.is_active == True).first()
        assert active_model is not None, "Active global model version not found"
        assert active_model.version_tag == "v1.0-round14-best"
        assert round(active_model.test_accuracy, 4) == 0.8913
        assert round(active_model.test_auc, 4) == 0.9352
    finally:
        db.close()
