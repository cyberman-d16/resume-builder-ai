from fastapi import APIRouter, HTTPException

from app.schemas.schemas import (
    SummaryRequest, RewriteRequest, ATSCheckRequest, JobMatchRequest, CoverLetterRequest
)
from app.services import ai_service

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/summary")
def summary(payload: SummaryRequest):
    try:
        text = ai_service.generate_summary(payload.role_title, payload.years_experience, payload.key_skills, payload.tone)
        return {"summary": text}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")


@router.post("/rewrite")
def rewrite(payload: RewriteRequest):
    try:
        text = ai_service.rewrite_bullet(payload.text, payload.context)
        return {"text": text}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")


@router.post("/ats-score")
def ats_score(payload: ATSCheckRequest):
    try:
        result = ai_service.ats_score(payload.resume_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI scoring failed: {e}")


@router.post("/job-match")
def job_match(payload: JobMatchRequest):
    try:
        result = ai_service.job_match(payload.resume_data, payload.job_description)
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI matching failed: {e}")


@router.post("/cover-letter")
def cover_letter(payload: CoverLetterRequest):
    try:
        text = ai_service.generate_cover_letter(
            payload.resume_data, payload.job_title, payload.company_name,
            payload.hiring_manager, payload.tone, payload.extra_notes
        )
        return {"cover_letter": text}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")


@router.post("/interview-questions")
def interview_questions(role_title: str, seniority: str = "mid", question_types: str = "technical,behavioral"):
    try:
        types_list = [t.strip() for t in question_types.split(",")]
        result = ai_service.interview_questions(role_title, seniority, types_list)
        return result
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")
