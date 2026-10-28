from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import relationship
from database.connection import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, nullable=False, index=True)
    code = Column(String(30), unique=True, nullable=False, index=True)
    location = Column(String(255), nullable=True)
    status = Column(String(30), default="active", nullable=False)
    contact_email = Column(String(150), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    users = relationship("User", back_populates="hospital")
    patient_records = relationship("PatientRecord", back_populates="hospital")
    prediction_reports = relationship("PredictionReport", back_populates="hospital")
    submissions = relationship("ClientSubmission", back_populates="hospital")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(150), nullable=False)
    role = Column(String(30), nullable=False, index=True)  # hospital_admin, doctor, system_admin
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="SET NULL"), nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    hospital = relationship("Hospital", back_populates="users")
    prediction_reports = relationship("PredictionReport", back_populates="doctor")
    audit_events = relationship("AuditEvent", back_populates="user")


class PatientRecord(Base):
    __tablename__ = "patient_records"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="CASCADE"), nullable=False, index=True)
    patient_identifier = Column(String(64), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    sex = Column(String(5), nullable=False)
    chest_pain_type = Column(String(10), nullable=False)
    resting_bp = Column(Float, nullable=False)
    cholesterol = Column(Float, nullable=False)
    fasting_bs = Column(Integer, nullable=False)
    resting_ecg = Column(String(15), nullable=False)
    max_hr = Column(Float, nullable=False)
    exercise_angina = Column(String(5), nullable=False)
    oldpeak = Column(Float, nullable=False)
    st_slope = Column(String(15), nullable=False)
    heart_disease = Column(Integer, nullable=True)  # Optional local ground-truth for FL simulation
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationship
    hospital = relationship("Hospital", back_populates="patient_records")


class PredictionReport(Base):
    __tablename__ = "prediction_reports"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="SET NULL"), nullable=True, index=True)
    patient_identifier = Column(String(64), nullable=True, index=True)
    input_features = Column(Text, nullable=False)  # JSON representation of patient clinical values
    predicted_class = Column(Integer, nullable=False)  # 0: Low Risk, 1: High Risk of Heart Disease
    prediction_probability = Column(Float, nullable=False)  # Uncalibrated model probability (0.0 to 1.0)
    model_version = Column(String(50), nullable=False)
    shap_summary = Column(Text, nullable=True)  # JSON of top feature contributions
    genai_explanation = Column(Text, nullable=True)  # Structured narrative from Gemini
    clinical_disclaimer = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    doctor = relationship("User", back_populates="prediction_reports")
    hospital = relationship("Hospital", back_populates="prediction_reports")


class FLRound(Base):
    __tablename__ = "fl_rounds"

    id = Column(Integer, primary_key=True, index=True)
    round_number = Column(Integer, unique=True, nullable=False, index=True)
    algorithm = Column(String(50), default="FedAvg", nullable=False)
    status = Column(String(30), default="completed", nullable=False)  # completed, in_progress, failed
    participating_clients = Column(Integer, default=3, nullable=False)
    validation_loss = Column(Float, nullable=True)
    validation_accuracy = Column(Float, nullable=True)
    validation_auc = Column(Float, nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationship
    submissions = relationship("ClientSubmission", back_populates="round")


class ClientSubmission(Base):
    __tablename__ = "client_submissions"

    id = Column(Integer, primary_key=True, index=True)
    round_id = Column(Integer, ForeignKey("fl_rounds.id", ondelete="CASCADE"), nullable=False, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id", ondelete="SET NULL"), nullable=True, index=True)
    client_label = Column(String(50), nullable=False)  # Simulated client label (e.g., Client-1)
    sample_count = Column(Integer, nullable=False)
    training_loss = Column(Float, nullable=True)
    training_accuracy = Column(Float, nullable=True)
    weight_hash = Column(String(64), nullable=True)
    status = Column(String(30), default="accepted", nullable=False)
    submitted_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationships
    round = relationship("FLRound", back_populates="submissions")
    hospital = relationship("Hospital", back_populates="submissions")


class GlobalModelVersion(Base):
    __tablename__ = "global_model_versions"

    id = Column(Integer, primary_key=True, index=True)
    version_tag = Column(String(50), unique=True, nullable=False, index=True)
    model_type = Column(String(50), default="ANN", nullable=False)
    round_number = Column(Integer, nullable=False)
    checkpoint_path = Column(String(255), nullable=False)
    test_accuracy = Column(Float, nullable=True)
    test_precision = Column(Float, nullable=True)
    test_recall = Column(Float, nullable=True)
    test_f1 = Column(Float, nullable=True)
    test_auc = Column(Float, nullable=True)
    test_sample_count = Column(Integer, default=184, nullable=False)
    is_active = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    action = Column(String(60), nullable=False, index=True)
    entity_type = Column(String(60), nullable=True)
    entity_id = Column(String(60), nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    # Relationship
    user = relationship("User", back_populates="audit_events")
