"""Pydantic request/response schemas with validation."""
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

AgeGroup = Literal["Under 18", "18-24", "25-34", "35-44", "45+"]


class RegisterIn(BaseModel):
    username: str = Field(min_length=3, max_length=30, pattern=r"^[A-Za-z0-9_]+$")
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def _password_rules(cls, v: str) -> str:
        if len(v.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes")
        if v.isdigit() or v.isalpha():
            raise ValueError("Password must mix letters and numbers/symbols")
        return v


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    email: EmailStr
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class AssessmentIn(BaseModel):
    """Only the minimum wellness inputs - no names, diagnoses or medication data."""
    model_config = ConfigDict(extra="forbid")
    age_group: Optional[AgeGroup] = None
    sleep_hours: float = Field(ge=0, le=24)
    sleep_quality: int = Field(ge=1, le=10)
    physical_activity: float = Field(ge=0, le=600, description="minutes per day")
    screen_time: float = Field(ge=0, le=24, description="hours per day")
    stress_level: int = Field(ge=1, le=10)
    workload: int = Field(ge=1, le=10)
    social_interaction: int = Field(ge=0, le=14, description="social contacts per week")
    work_life_balance: int = Field(ge=1, le=10)
    mood_score: int = Field(ge=1, le=10)
    relaxation_frequency: int = Field(ge=0, le=14, description="relaxation sessions per week")
    water_intake: Optional[float] = Field(default=None, ge=0, le=10, description="litres per day")


class AssessmentSummary(BaseModel):
    """One row of the history table."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    predicted_score: float
    score_category: str
    sleep_hours: float
    sleep_quality: int
    physical_activity: float
    screen_time: float
    stress_level: int
    workload: int
    social_interaction: int
    work_life_balance: int
    mood_score: int
    relaxation_frequency: int
    water_intake: Optional[float] = None
    age_group: Optional[str] = None
    created_at: datetime