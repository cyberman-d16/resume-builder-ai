from pydantic import BaseModel
from typing import Optional


# ---- AI ----
class SummaryRequest(BaseModel):
    role_title: str
    years_experience: Optional[str] = ""
    key_skills: Optional[str] = ""
    tone: Optional[str] = "professional"


class RewriteRequest(BaseModel):
    text: str
    context: Optional[str] = ""  # e.g. job title


class ATSCheckRequest(BaseModel):
    resume_data: dict


class JobMatchRequest(BaseModel):
    resume_data: dict
    job_description: str


class CoverLetterRequest(BaseModel):
    resume_data: dict
    job_title: str
    company_name: str
    hiring_manager: Optional[str] = ""
    tone: Optional[str] = "professional"
    extra_notes: Optional[str] = ""
