"""ORM models: users, assessments, model_metrics."""
from sqlalchemy import (Boolean, CheckConstraint, Column, DateTime, Float, ForeignKey, Integer,
                        String, func)
from sqlalchemy.orm import relationship

from app.database.session import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(30), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    assessments = relationship("Assessment", back_populates="user",
                               cascade="all, delete-orphan")


class Assessment(Base):
    __tablename__ = "assessments"
    __table_args__ = (
        CheckConstraint("sleep_hours BETWEEN 0 AND 24", name="ck_sleep_hours"),
        CheckConstraint("sleep_quality BETWEEN 1 AND 10", name="ck_sleep_quality"),
        CheckConstraint("physical_activity BETWEEN 0 AND 600", name="ck_activity"),
        CheckConstraint("screen_time BETWEEN 0 AND 24", name="ck_screen"),
        CheckConstraint("stress_level BETWEEN 1 AND 10", name="ck_stress"),
        CheckConstraint("workload BETWEEN 1 AND 10", name="ck_workload"),
        CheckConstraint("social_interaction BETWEEN 0 AND 14", name="ck_social"),
        CheckConstraint("work_life_balance BETWEEN 1 AND 10", name="ck_balance"),
        CheckConstraint("mood_score BETWEEN 1 AND 10", name="ck_mood"),
        CheckConstraint("relaxation_frequency BETWEEN 0 AND 14", name="ck_relax"),
        CheckConstraint("predicted_score BETWEEN 0 AND 100", name="ck_score"),
    )
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    age_group = Column(String(10), nullable=True)            # optional
    sleep_hours = Column(Float, nullable=False)
    sleep_quality = Column(Integer, nullable=False)
    physical_activity = Column(Float, nullable=False)        # minutes/day
    screen_time = Column(Float, nullable=False)              # hours/day
    stress_level = Column(Integer, nullable=False)
    workload = Column(Integer, nullable=False)
    social_interaction = Column(Integer, nullable=False)     # per week
    work_life_balance = Column(Integer, nullable=False)
    mood_score = Column(Integer, nullable=False)
    relaxation_frequency = Column(Integer, nullable=False)   # per week
    water_intake = Column(Float, nullable=True)              # optional, litres/day
    predicted_score = Column(Float, nullable=False)
    score_category = Column(String(40), nullable=False)
    range_low = Column(Float, nullable=False)
    range_high = Column(Float, nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    user = relationship("User", back_populates="assessments")


class ModelMetric(Base):
    __tablename__ = "model_metrics"
    id = Column(Integer, primary_key=True, autoincrement=True)
    model_name = Column(String(60), nullable=False)
    mae = Column(Float, nullable=False)
    rmse = Column(Float, nullable=False)
    r2_score = Column(Float, nullable=False)
    is_best = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
