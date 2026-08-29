import enum
import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy import String, DateTime, Enum, ForeignKey, Float, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID

from database import Base

class AuthProvider(str, enum.Enum):
    LOCAL = "local"
    GOOGLE = "google"

class InterviewStatus(str, enum.Enum):
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ABORTED = "aborted"

class RoundType(str, enum.Enum):
    HR_BEHAVIORAL = "hr_behavioral"
    TECHNICAL_THEORY = "technical_theory"
    SYSTEM_DESIGN = "system_design"
    MANAGERIAL = "managerial"

class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    auth_provider: Mapped[str] = mapped_column(String(32), default=AuthProvider.LOCAL, nullable=False)
    google_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    sessions: Mapped[List["InterviewSession"]] = relationship("InterviewSession", back_populates="user", cascade="all, delete-orphan")

class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    candidate_name: Mapped[str] = mapped_column(String(255), default="Candidate")
    target_role: Mapped[str] = mapped_column(String(255), nullable=False)
    job_description: Mapped[str] = mapped_column(Text, nullable=False)
    resume_text: Mapped[str] = mapped_column(Text, nullable=False)
    overall_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    current_round: Mapped[str] = mapped_column(String(64), default=RoundType.HR_BEHAVIORAL)
    current_question_index: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(32), default=InterviewStatus.IN_PROGRESS, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    user: Mapped[Optional["User"]] = relationship("User", back_populates="sessions")
    transcripts: Mapped[List["Transcript"]] = relationship("Transcript", back_populates="session", cascade="all, delete-orphan")
    analytics: Mapped[Optional["Analytics"]] = relationship("Analytics", back_populates="session", uselist=False, cascade="all, delete-orphan")

class Transcript(Base):
    __tablename__ = "transcripts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id: Mapped[str] = mapped_column(String(36), ForeignKey("interview_sessions.id", ondelete="CASCADE"), nullable=False)
    round_type: Mapped[str] = mapped_column(String(64), nullable=False)
    question_number: Mapped[int] = mapped_column(Integer, nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    user_answer: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ai_probing_followup: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    probing_answer: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    feedback: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    session: Mapped["InterviewSession"] = relationship("InterviewSession", back_populates="transcripts")

class Analytics(Base):
    __tablename__ = "analytics"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id: Mapped[str] = mapped_column(String(36), ForeignKey("interview_sessions.id", ondelete="CASCADE"), unique=True, nullable=False)
    wpm: Mapped[float] = mapped_column(Float, default=135.0)
    filler_word_count: Mapped[int] = mapped_column(Integer, default=3)
    silence_duration_seconds: Mapped[float] = mapped_column(Float, default=10.0)
    technical_score: Mapped[float] = mapped_column(Float, default=85.0)
    communication_score: Mapped[float] = mapped_column(Float, default=90.0)
    problem_solving_score: Mapped[float] = mapped_column(Float, default=82.0)
    confidence_score: Mapped[float] = mapped_column(Float, default=88.0)
    system_architecture_score: Mapped[float] = mapped_column(Float, default=84.0)
    star_score: Mapped[float] = mapped_column(Float, default=88.0)
    situation_pct: Mapped[float] = mapped_column(Float, default=30.0)
    action_pct: Mapped[float] = mapped_column(Float, default=50.0)
    result_pct: Mapped[float] = mapped_column(Float, default=20.0)
    hr_round_score: Mapped[float] = mapped_column(Float, default=90.0)
    tech_round_score: Mapped[float] = mapped_column(Float, default=85.0)
    system_design_round_score: Mapped[float] = mapped_column(Float, default=84.0)
    managerial_round_score: Mapped[float] = mapped_column(Float, default=88.0)
    strengths_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    improvements_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    session: Mapped["InterviewSession"] = relationship("InterviewSession", back_populates="analytics")
