import io
from fastapi import APIRouter, HTTPException, UploadFile, File
from pypdf import PdfReader
import docx

from app.services import ai_service

router = APIRouter(prefix="/api/upload", tags=["upload"])


def _extract_text(file: UploadFile, content: bytes) -> str:
    name = (file.filename or "").lower()
    if name.endswith(".pdf"):
        reader = PdfReader(io.BytesIO(content))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    elif name.endswith(".docx"):
        d = docx.Document(io.BytesIO(content))
        return "\n".join(p.text for p in d.paragraphs)
    elif name.endswith(".txt"):
        return content.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(status_code=400, detail="Unsupported file type. Use PDF, DOCX, or TXT.")


@router.post("/resume")
async def upload_resume(file: UploadFile = File(...)):
    content = await file.read()
    raw_text = _extract_text(file, content)
    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract any text from this file.")

    system = (
        "You convert raw resume text into structured JSON. Extract and organize the content into "
        "this exact JSON shape (omit fields you truly cannot find, use empty string/array instead of null): "
        '{"personal_info": {"full_name": "", "email": "", "phone": "", "location": "", "links": []}, '
        '"summary": "", '
        '"experience": [{"title": "", "company": "", "location": "", "start_date": "", "end_date": "", "bullets": []}], '
        '"education": [{"degree": "", "institution": "", "location": "", "start_date": "", "end_date": ""}], '
        '"skills": {"technical": [], "soft": []}, '
        '"certifications": [], "projects": [], "languages": [], "awards": []}'
        " Respond ONLY with the JSON, no other text."
    )
    try:
        raw = ai_service._call(system, raw_text[:12000], max_tokens=3000)
        structured = ai_service._extract_json(raw)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Could not parse resume with AI: {e}")

    return {"raw_text": raw_text, "structured": structured}
