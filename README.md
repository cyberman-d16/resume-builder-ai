# ResumeAI Pro

An AI-powered resume builder: enter your info, and AI helps you build, score, and tailor
your resume. No sign-up, no login — resumes are saved in your browser's local storage.

**This is a real, working MVP** — tested end-to-end (resume builder, file upload/parsing,
all AI endpoints). It is NOT yet a complete launch-ready product — see "What's not built
yet" below.

## Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Axios
- **Backend:** FastAPI (a thin, stateless API — just proxies AI calls and parses uploaded files)
- **Storage:** Browser localStorage (no database, no accounts — resumes live only in the browser that created them)
- **AI:** Anthropic Claude (all AI features — summaries, rewriting, ATS scoring, job matching,
  cover letters, interview questions, resume-file parsing)

## Quick start (local)

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` and set `ANTHROPIC_API_KEY` (get one at https://console.anthropic.com — required
for every AI feature).

```bash
uvicorn app.main:app --reload --port 8000
```

Backend runs at http://localhost:8000. Interactive API docs at http://localhost:8000/docs.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Frontend runs at http://localhost:3000. Click "Build my resume" — you're straight in, no
account needed.

## What's fully working right now

- No-signup flow: land on the site, click through, start building immediately
- Resume builder: personal info, summary, experience (with bullets), education, skills
- AI summary generation, AI bullet-point rewriting
- ATS Score Checker (0-100 with breakdown + suggestions)
- Job Description Analyzer (match %, missing keywords, tailoring suggestions)
- AI Cover Letter Generator
- AI Interview Question generator (technical/behavioral/HR/situational)
- 10 distinct resume templates, switchable without losing content
- Resume upload (PDF/DOCX/TXT) → AI extracts and restructures into the builder
- Save / duplicate / delete resumes in the browser, autosave while editing
- PDF export via browser print (Ctrl/Cmd+P → Save as PDF) on the builder page

## What's NOT built yet

- **Cross-device access** — resumes are tied to one browser's local storage. Clearing
  browser data or switching devices loses them. Add accounts + a database (the previous
  version of this project had exactly that, if you want it back) if people need to access
  resumes from multiple devices.
- **Stripe billing / subscriptions, admin dashboard, social login, real email delivery** —
  not started (these need real third-party accounts only you can set up)
- **Cloud file storage** — uploaded resumes are parsed in-memory and discarded, not kept
- **Rate limiting** — the backend has no rate limiting; since it needs no auth, add
  `slowapi` or similar before exposing it publicly, or costs from repeated AI calls could
  add up quickly
- **LinkedIn Optimizer, Portfolio Generator, Networking Email Generator, Salary Estimator,
  Job Tracker** — future-expansion features from the original spec, not started
- **DOCX export** — PDF export works via browser print; native DOCX export needs a
  library like `python-docx` on the backend (straightforward to add, just not wired up)

## Deployment

- **Frontend:** Vercel (native Next.js support) — set `NEXT_PUBLIC_API_URL` to your deployed backend URL
- **Backend:** Railway or Render — set `ANTHROPIC_API_KEY` and `FRONTEND_ORIGINS` to your Vercel URL

## Project structure

```
resumeai-pro/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app + CORS + router wiring
│   │   ├── config.py         # env-based settings
│   │   ├── schemas/schemas.py
│   │   ├── services/ai_service.py   # all Anthropic API calls
│   │   └── routers/          # ai, upload (no auth — fully public/stateless)
│   └── requirements.txt
└── frontend/
    ├── pages/                # index, dashboard, builder/[id], interview-prep
    ├── components/           # templates (10 designs), UI (Button, AppLayout)
    └── lib/                  # api client, resumeStore (localStorage), resume data types
```
