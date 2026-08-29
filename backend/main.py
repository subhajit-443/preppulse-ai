import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import json
import uuid
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, File, UploadFile, Form, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db
import auth_router
import ai_service
from auth_utils import get_current_user_id

# Initialize database schema tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PrepPulse API Gateway",
    description="Multi-Round AI Mock Interview Preparation Platform API",
    version="1.0.0"
)

# CORS setup for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Auth Router
app.include_router(auth_router.router)

@app.get("/")
def read_root():
    return {
        "platform": "InterviewIQ API",
        "status": "operational",
        "rounds": ["HR & Behavioral", "Technical Theory", "System Design", "Managerial"],
        "speech_engine": "Voice & Text Dual-Mode Enabled"
    }

@app.post("/api/v1/resume/parse-pdf")
async def parse_pdf_resume(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    contents = await file.read()
    extracted_text = ai_service.extract_pdf_text(contents)
    return {"extracted_text": extracted_text}

@app.post("/api/v1/interviews/start", response_model=schemas.StartSessionResponse)
def start_interview_session(
    payload: schemas.StartSessionRequest,
    user_id: Optional[str] = Depends(get_current_user_id),
    db: Session = Depends(get_db)
):
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in to start an interview session."
        )

    questions_plan = ai_service.generate_interview_plan(
        target_role=payload.target_role,
        job_description=payload.job_description,
        resume_text=payload.resume_text
    )

    session_obj = models.InterviewSession(
        user_id=user_id,
        candidate_name=payload.candidate_name or "Candidate",
        target_role=payload.target_role,
        job_description=payload.job_description,
        resume_text=payload.resume_text,
        current_round=questions_plan[0]["round_type"],
        current_question_index=0,
        status=models.InterviewStatus.IN_PROGRESS
    )
    db.add(session_obj)
    db.commit()
    db.refresh(session_obj)

    # Store initial question plan in Transcripts table
    for idx, q in enumerate(questions_plan):
        t = models.Transcript(
            session_id=session_obj.id,
            round_type=q["round_type"],
            question_number=idx + 1,
            question=q["question_text"]
        )
        db.add(t)
    db.commit()

    first_q = questions_plan[0]
    return schemas.StartSessionResponse(
        session_id=session_obj.id,
        target_role=payload.target_role,
        total_rounds=len(questions_plan),
        current_question=schemas.QuestionResponse(
            question_number=1,
            round_type=first_q["round_type"],
            round_name=first_q["round_name"],
            question_text=first_q["question_text"],
            context_tip=first_q.get("context_tip")
        )
    )

@app.post("/api/v1/interviews/submit-answer", response_model=schemas.SubmitAnswerResponse)
def submit_answer(payload: schemas.SubmitAnswerRequest, db: Session = Depends(get_db)):
    session_obj = db.query(models.InterviewSession).filter(models.InterviewSession.id == payload.session_id).first()
    if not session_obj:
        raise HTTPException(status_code=404, detail="Session not found")

    transcript = db.query(models.Transcript).filter(
        models.Transcript.session_id == payload.session_id,
        models.Transcript.question_number == payload.question_number
    ).first()

    if not transcript:
        raise HTTPException(status_code=404, detail="Question transcript record not found")

    transcript.user_answer = payload.user_answer

    # Generate adaptive probing question
    probing_q = ai_service.generate_probing_question(
        round_type=transcript.round_type,
        main_question=transcript.question,
        user_answer=payload.user_answer
    )
    transcript.ai_probing_followup = probing_q
    db.commit()

    return schemas.SubmitAnswerResponse(
        probing_required=True,
        probing_question=probing_q,
        is_completed=False
    )

@app.post("/api/v1/interviews/submit-probe-answer", response_model=schemas.SubmitProbeAnswerResponse)
def submit_probe_answer(payload: schemas.SubmitProbeAnswerRequest, db: Session = Depends(get_db)):
    session_obj = db.query(models.InterviewSession).filter(models.InterviewSession.id == payload.session_id).first()
    if not session_obj:
        raise HTTPException(status_code=404, detail="Session not found")

    transcript = db.query(models.Transcript).filter(
        models.Transcript.session_id == payload.session_id,
        models.Transcript.question_number == payload.question_number
    ).first()

    if transcript:
        transcript.probing_answer = payload.probing_answer
        db.commit()

    next_question_index = payload.question_number # 1-indexed
    all_transcripts = db.query(models.Transcript).filter(models.Transcript.session_id == payload.session_id).order_by(models.Transcript.question_number).all()

    if next_question_index < len(all_transcripts):
        next_t = all_transcripts[next_question_index]
        session_obj.current_question_index = next_question_index
        session_obj.current_round = next_t.round_type
        db.commit()

        round_names = {
            "hr_behavioral": "HR & Behavioral Round",
            "technical_theory": "Technical Theory & Fundamentals",
            "system_design": "System Design & Architecture",
            "managerial": "Managerial & Situational Round"
        }
        return schemas.SubmitProbeAnswerResponse(
            next_question=schemas.QuestionResponse(
                question_number=next_t.question_number,
                round_type=next_t.round_type,
                round_name=round_names.get(next_t.round_type, "Interview Round"),
                question_text=next_t.question
            ),
            is_completed=False
        )
    else:
        # Session completed - generate analytics
        session_obj.status = models.InterviewStatus.COMPLETED
        session_obj.overall_score = 88.5
        db.commit()
        return schemas.SubmitProbeAnswerResponse(
            next_question=None,
            is_completed=True
        )

@app.get("/api/v1/analytics/{session_id}", response_model=schemas.AnalyticsDashboardResponse)
def get_analytics(session_id: str, db: Session = Depends(get_db)):
    session_obj = db.query(models.InterviewSession).filter(models.InterviewSession.id == session_id).first()
    if not session_obj:
        raise HTTPException(status_code=404, detail="Session not found")

    transcripts = db.query(models.Transcript).filter(models.Transcript.session_id == session_id).order_by(models.Transcript.question_number).all()

    analytics_obj = db.query(models.Analytics).filter(models.Analytics.session_id == session_id).first()
    if not analytics_obj:
        # Create analytics record
        computed = ai_service.generate_session_analytics({"transcripts": [{"wpm": 135, "filler_count": 3} for _ in transcripts]})
        analytics_obj = models.Analytics(
            session_id=session_id,
            wpm=computed["wpm"],
            filler_word_count=computed["filler_word_count"],
            silence_duration_seconds=computed["silence_duration_seconds"],
            technical_score=computed["technical_score"],
            communication_score=computed["communication_score"],
            problem_solving_score=computed["problem_solving_score"],
            confidence_score=computed["confidence_score"],
            system_architecture_score=computed["system_architecture_score"],
            star_score=computed["star_score"],
            situation_pct=computed["situation_pct"],
            action_pct=computed["action_pct"],
            result_pct=computed["result_pct"],
            hr_round_score=computed["hr_round_score"],
            tech_round_score=computed["tech_round_score"],
            system_design_round_score=computed["system_design_round_score"],
            managerial_round_score=computed["managerial_round_score"],
            strengths_json=json.dumps(computed["strengths"]),
            improvements_json=json.dumps(computed["improvements"])
        )
        db.add(analytics_obj)
        db.commit()
        db.refresh(analytics_obj)

    strengths = json.loads(analytics_obj.strengths_json) if analytics_obj.strengths_json else ["Solid articulation", "Good technical domain knowledge"]
    improvements = json.loads(analytics_obj.improvements_json) if analytics_obj.improvements_json else ["Quantify metrics in STAR responses"]

    transcript_items = [
        {
            "question_number": t.question_number,
            "round_type": t.round_type,
            "question": t.question,
            "user_answer": t.user_answer,
            "ai_probing_followup": t.ai_probing_followup,
            "probing_answer": t.probing_answer
        }
        for t in transcripts
    ]

    return schemas.AnalyticsDashboardResponse(
        session_id=session_id,
        candidate_name=session_obj.candidate_name,
        target_role=session_obj.target_role,
        overall_score=session_obj.overall_score or 88.0,
        competencies=[
            {"subject": "Technical", "score": analytics_obj.technical_score},
            {"subject": "Communication", "score": analytics_obj.communication_score},
            {"subject": "Problem Solving", "score": analytics_obj.problem_solving_score},
            {"subject": "Confidence", "score": analytics_obj.confidence_score},
            {"subject": "System Arch", "score": analytics_obj.system_architecture_score},
        ],
        round_scores=[
            {"round": "HR & Behavioral", "score": analytics_obj.hr_round_score},
            {"round": "Technical Theory", "score": analytics_obj.tech_round_score},
            {"round": "System Design", "score": analytics_obj.system_design_round_score},
            {"round": "Managerial", "score": analytics_obj.managerial_round_score},
        ],
        communication={
            "wpm": analytics_obj.wpm,
            "silence_sec": analytics_obj.silence_duration_seconds,
            "filler_words": analytics_obj.filler_word_count
        },
        star_breakdown=[
            {"label": "Situation", "pct": analytics_obj.situation_pct, "color": "#3B82F6"},
            {"label": "Action", "pct": analytics_obj.action_pct, "color": "#10B981"},
            {"label": "Result", "pct": analytics_obj.result_pct, "color": "#F59E0B"}
        ],
        strengths=strengths,
        improvements=improvements,
        transcripts=transcript_items,
        created_at=session_obj.created_at.strftime("%b %d, %Y %H:%M")
    )
