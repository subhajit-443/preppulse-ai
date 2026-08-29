from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional, List, Any
from datetime import datetime

# AUTH SCHEMAS
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, description="Password must be at least 6 characters")
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    full_name: str
    avatar_url: Optional[str] = None
    auth_provider: str
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

# INTERVIEW SESSION SCHEMAS
class StartSessionRequest(BaseModel):
    candidate_name: Optional[str] = "Candidate"
    target_role: str = "Full-Stack Software Engineer"
    job_description: str
    resume_text: str

class QuestionResponse(BaseModel):
    question_number: int
    round_type: str
    round_name: str
    question_text: str
    context_tip: Optional[str] = None

class StartSessionResponse(BaseModel):
    session_id: str
    target_role: str
    total_rounds: int = 4
    current_question: QuestionResponse

class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_number: int
    user_answer: str
    audio_wpm: Optional[float] = 135.0
    filler_word_count: Optional[int] = 0
    silence_duration: Optional[float] = 0.0

class SubmitAnswerResponse(BaseModel):
    probing_required: bool
    probing_question: Optional[str] = None
    next_question: Optional[QuestionResponse] = None
    is_completed: bool = False

class SubmitProbeAnswerRequest(BaseModel):
    session_id: str
    question_number: int
    probing_answer: str

class SubmitProbeAnswerResponse(BaseModel):
    next_question: Optional[QuestionResponse] = None
    is_completed: bool = False

# ANALYTICS DASHBOARD SCHEMAS
class CompetencyScore(BaseModel):
    subject: str
    score: float

class RoundScore(BaseModel):
    round: str
    score: float

class StarBreakdownItem(BaseModel):
    label: str
    pct: float
    color: str

class AnalyticsDashboardResponse(BaseModel):
    session_id: str
    candidate_name: str
    target_role: str
    overall_score: float
    competencies: List[CompetencyScore]
    round_scores: List[RoundScore]
    communication: dict
    star_breakdown: List[StarBreakdownItem]
    strengths: List[str]
    improvements: List[str]
    transcripts: List[dict]
    created_at: str
