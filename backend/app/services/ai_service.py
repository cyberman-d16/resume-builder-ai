import json
import re
from anthropic import Anthropic
from app.config import settings

_client = None


def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=settings.anthropic_api_key)
    return _client


def _extract_json(text: str) -> dict:
    """Anthropic sometimes wraps JSON in prose/fences; pull the JSON object out."""
    text = text.strip()
    text = re.sub(r"^```json", "", text)
    text = re.sub(r"^```", "", text)
    text = re.sub(r"```$", "", text)
    text = text.strip()
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        text = match.group(0)
    return json.loads(text)


def _call(system: str, user: str, max_tokens: int = 1500) -> str:
    client = get_client()
    resp = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    return "".join(block.text for block in resp.content if block.type == "text")


def generate_summary(role_title: str, years_experience: str, key_skills: str, tone: str) -> str:
    system = (
        "You are an expert resume writer. Write a concise, powerful professional summary "
        "(3-4 sentences, no fluff, ATS-friendly, no first-person pronouns). "
        "Return ONLY the summary text, nothing else."
    )
    user = (
        f"Role/title: {role_title}\n"
        f"Years of experience: {years_experience}\n"
        f"Key skills: {key_skills}\n"
        f"Tone: {tone}"
    )
    return _call(system, user, max_tokens=400).strip()


def rewrite_bullet(text: str, context: str) -> str:
    system = (
        "You are an expert resume writer. Rewrite the given work experience bullet point to use "
        "a strong action verb, include a measurable achievement or impact where plausible, and be "
        "ATS-friendly. Keep it to one line. Return ONLY the rewritten bullet, nothing else."
    )
    user = f"Context/role: {context}\nOriginal bullet: {text}"
    return _call(system, user, max_tokens=200).strip()


def ats_score(resume_data: dict) -> dict:
    system = (
        "You are an ATS (Applicant Tracking System) resume analyzer. Analyze the resume JSON given "
        "and score it out of 100 based on: formatting, keyword usage, grammar, readability, use of "
        "action verbs, appropriate length, presence of key sections, and industry relevance. "
        "Respond ONLY with valid JSON matching exactly this shape, no other text: "
        '{"score": <int 0-100>, "breakdown": {"formatting": <int>, "keywords": <int>, '
        '"grammar": <int>, "action_verbs": <int>, "sections": <int>}, '
        '"missing_sections": [<string>], "suggestions": [<string>, ...]}'
    )
    user = f"Resume JSON:\n{json.dumps(resume_data)}"
    raw = _call(system, user, max_tokens=1200)
    return _extract_json(raw)


def job_match(resume_data: dict, job_description: str) -> dict:
    system = (
        "You are an expert recruiter and ATS keyword-matching system. Compare the resume JSON to the "
        "job description. Respond ONLY with valid JSON matching exactly this shape, no other text: "
        '{"match_percentage": <int 0-100>, "missing_keywords": [<string>, ...], '
        '"recommended_skills_to_add": [<string>, ...], "strengths": [<string>, ...], '
        '"weaknesses": [<string>, ...], "tailoring_suggestions": [<string>, ...]}'
    )
    user = f"Resume JSON:\n{json.dumps(resume_data)}\n\nJob description:\n{job_description}"
    raw = _call(system, user, max_tokens=1500)
    return _extract_json(raw)


def generate_cover_letter(resume_data: dict, job_title: str, company_name: str,
                           hiring_manager: str, tone: str, extra_notes: str) -> str:
    system = (
        "You are an expert cover letter writer. Write a compelling, personalized cover letter "
        "(3-4 paragraphs) based on the candidate's resume and the target job. Do not invent "
        "specific facts not present or implied in the resume. Return ONLY the cover letter text."
    )
    greeting = f"Dear {hiring_manager}," if hiring_manager else "Dear Hiring Manager,"
    user = (
        f"Resume JSON:\n{json.dumps(resume_data)}\n\n"
        f"Job title: {job_title}\nCompany: {company_name}\nGreeting to use: {greeting}\n"
        f"Tone: {tone}\nExtra notes from candidate: {extra_notes}"
    )
    return _call(system, user, max_tokens=1000).strip()


def interview_questions(role_title: str, seniority: str, question_types: list) -> dict:
    system = (
        "You are an expert technical interviewer and career coach. Generate interview questions "
        "with sample answers. Respond ONLY with valid JSON matching this shape: "
        '{"questions": [{"type": <string>, "question": <string>, "sample_answer": <string>, '
        '"tip": <string>}]}'
    )
    user = f"Role: {role_title}\nSeniority: {seniority}\nQuestion types wanted: {question_types}\nGenerate 8 questions total, distributed across the requested types."
    raw = _call(system, user, max_tokens=2500)
    return _extract_json(raw)
