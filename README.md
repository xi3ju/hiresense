<div align="center">

<img src="assets/banner.png" width="100%" alt="HireSense Ã¢ÂÂ AI Resume Analyzer"/>

[![Live Website](https://img.shields.io/badge/Live_Website-Try_it_now-2563EB?style=for-the-badge)](https://xi3ju.github.io/hiresense/)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-2563EB?style=for-the-badge)

**Upload a resume and get a real, explainable analysis Ã¢ÂÂ skill match score, ATS score, salary estimate, and the jobs you can apply for, ranked by match %.**

</div>

---

> The live website (`index.html`) runs entirely in your browser Ã¢ÂÂ no server, no uploads. The `backend/` + `frontend/` folders are the full-stack version of the same product (FastAPI + Next.js + PostgreSQL/SQLite).

## Ã°ÂÂÂ Live website

Open https://xi3ju.github.io/hiresense/ Ã¢ÂÂ upload a PDF or DOCX resume (or paste the text) and see your results. No account needed; history is saved in your browser only.

- **Resume analysis** Ã¢ÂÂ skill match score, matched vs. missing skills, skill-by-category breakdown
- **Jobs you can apply for** Ã¢ÂÂ 32 tech + non-tech roles ranked by match %, required skills shown as have vs. missing, best match highlighted. No job description needed.
- **Job description matching** Ã¢ÂÂ paste any job description (optional) for a match score and semantic similarity
- **ATS score** Ã¢ÂÂ 0Ã¢ÂÂ100 with a 13-point breakdown and fixes
- **Salary estimate** Ã¢ÂÂ rough India-market range per role, labelled as an estimate
- **Experience level** Ã¢ÂÂ Fresher / Junior / Mid-level / Senior, detected from the resume
- **Skill-gap learning plan** Ã¢ÂÂ steps and free resource links for missing skills
- **Job links** Ã¢ÂÂ real LinkedIn / Indeed / Naukri searches per role, Chennai / Bangalore / Remote filters
- **Resume builder** Ã¢ÂÂ auto-fixes headings, bullets and duplicates, download an improved PDF
- **Compare** Ã¢ÂÂ score two resumes side by side
- **Dashboard** Ã¢ÂÂ analysis history, saved/shortlisted jobs, PDF/CSV reports
## Which version to use

- **For a quick analysis:** use the **live website** (`index.html`) — it runs entirely in your browser, with no server and no uploads.
- **For login, history and the API:** use the **full-stack version** — the `backend/` + `frontend/` folders (FastAPI + Next.js).


**Coverage:** 199 skills across 18 categories, 32 roles Ã¢ÂÂ Data Scientist, Machine Learning Engineer, AI Engineer, Data Analyst, Backend / Frontend / Full Stack Developer, DevOps, Cloud, Cybersecurity, UI/UX Designer, Digital Marketing, Content Writer, HR / Recruiter, Accountant, Sales, Customer Support, Business Analyst, Operations, Logistics, Teacher / Trainer, Nurse / Healthcare, Event Manager, and more.

> Note: the live website covers 199 skills; the backend taxonomy in `backend/` covers about 100 core skills with aliases. Both rank the same 32 roles.

### Supported resume formats

- PDF and DOCX, up to 5 MB, with file-signature validation
- Or paste the resume text instead of uploading a file
- A job description is optional — paste one to get a match score for that role


---

## Ã°ÂÂÂ Ã¯Â¸Â Full-stack version

A full-stack project using **Python + FastAPI + Next.js + PostgreSQL (SQLite fallback)**.

### Features

- PDF and DOCX text extraction (file-signature validation, 5 MB limit)
- ~100-skill taxonomy with aliases and categories (Languages, Data & AI, Web, Cloud & DevOps, Security, Testing, Ã¢ÂÂ¦)
- Matched and missing skills, explainable skill-coverage score
- Semantic similarity: TF-IDF cosine by default; optional sentence-transformers embeddings (`HIRESENSE_SEMANTIC_MODEL=1`)
- Recommendations for missing skills, grounded in the job description, with real free resources
- JWT register/login (bcrypt password hashing); analysis works anonymously, history needs login
- Persistence: SQLite by default (`./hiresense.db`), PostgreSQL via `DATABASE_URL`
- Analysis history API: `GET /api/history`, `GET /api/analysis/{id}`, `DELETE /api/analysis/{id}`
- PDF and CSV report downloads: `GET /api/analysis/{id}/report.pdf` / `.csv`
- Next.js frontend: upload + results with charts, login/register, dashboard with history, detail pages, dark/light theme
- Rate limiting (10 uploads/minute per IP by default), no resume text stored or logged
- Pytest suite (16 tests Ã¢ÂÂ all passing)

### Requirements

- Python 3.11+ (tested on Python 3.12; on Windows, Python 3.13/3.15 works Ã¢ÂÂ create the venv with your Python)
- Node.js 20+, npm
- PostgreSQL only if you want it (or Docker Desktop); SQLite works with zero setup

### Quick start Ã¢ÂÂ Windows (PowerShell)

**Backend**
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Optional: edit .env to set a long random SECRET_KEY and a DATABASE_URL for Postgres
uvicorn app.main:app --reload
```
API: http://localhost:8000 Ã¢ÂÂ Docs: http://localhost:8000/docs Ã¢ÂÂ Health: http://localhost:8000/api/health

**Frontend** (second terminal)
```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```
Frontend: http://localhost:3000

**Try it:** open the frontend, sign up (optional Ã¢ÂÂ anonymous analysis works too), choose a PDF/DOCX resume, paste a job description, and click **Analyze resume**.

### Quick start Ã¢ÂÂ Docker

```bash
docker compose up --build
```
Backend on :8000, frontend on :3000, Postgres on :5432. Change the placeholder password in `.env.example` before any real deployment.

### API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | Ã¢ÂÂ | Health check |
| POST | `/api/analyze-upload` | optional | multipart: `file` (PDF/DOCX Ã¢ÂÂ¤ 5 MB), `job_description`, `job_title` |
| POST | `/api/auth/register` | Ã¢ÂÂ | `{name, email, password}` Ã¢ÂÂ JWT |
| POST | `/api/auth/login` | Ã¢ÂÂ | `{email, password}` Ã¢ÂÂ JWT |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/history` | JWT | Saved analyses |
| GET | `/api/analysis/{id}` | JWT | One analysis |
| DELETE | `/api/analysis/{id}` | JWT | Delete an analysis |
| GET | `/api/analysis/{id}/report.pdf` | JWT | PDF report |
| GET | `/api/analysis/{id}/report.csv` | JWT | CSV report |

### Scoring

Skill coverage: `matched unique required skills / total unique required skills ÃÂ 100`. Semantic similarity is a separate TF-IDF (or embedding) document-similarity signal, shown alongside Ã¢ÂÂ it does not change the skill score. Neither measures seniority, quality, experience depth, or hiring suitability.

> This is a development project, not a production-ready hiring or ATS system. The score is a keyword-based skill coverage metric, not a probability of getting hired. Review the privacy and security checklist before deploying with real resumes.

---

### Privacy

- The live website runs entirely in your browser â no server, no uploads.
- In the full-stack version, analysis works anonymously; history is saved only when you are logged in.
- No resume text is stored or logged, and uploads are rate-limited to 10 per minute per IP by default.

### Tests

`cd backend` then `pytest -q`

16 tests, all passing Ã¢ÂÂ API, auth, analysis, history and reports.

## Ã°ÂÂÂ Project structure

```text
HireSense/
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ index.html          # live website (GitHub Pages) Ã¢ÂÂ standalone, runs in the browser
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ README.md
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ LICENSE             # MIT
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ .gitignore
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ docker-compose.yml  # db + backend + frontend
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ backend/            # FastAPI: api, core, models, services, tests
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ frontend/           # Next.js: upload, results, dashboard, login/register
Ã¢ÂÂÃ¢ÂÂÃ¢ÂÂ docs/               # ARCHITECTURE.md, ROADMAP.md
```

---

## Ã°ÂÂÂ©Ã¢ÂÂÃ°ÂÂÂ» Author

Built by **Viju B** (xi3ju) Ã¢ÂÂ B.E. CSE, Sathyabama Institute of Science and Technology, Data Science & ML.

## License

MIT Ã¢ÂÂ see [LICENSE](LICENSE).

Live demo: https://xi3ju.github.io/hiresense/
Made with Ã°ÂÂÂ by Viju B Ã¢ÂÂ try the live demo above!


## What the ATS score means

The ATS (Applicant Tracking System) score is a 0-100 estimate of how easily a typical applicant-tracking system can read and parse the resume. It is not a hiring decision and not a guarantee of an interview.

- It is calculated from the resume text by 13 checks, including contact information, a summary, experience and education sections, a skills section, measurable results, action verbs, length, and keyword/skill coverage. Each check is shown with a pass/fail result and a fix to apply.
- A higher score means fewer parsing and formatting problems were found; a lower score means more of the listed fixes are worth applying.
- Use the fixes listed under the score, then re-run the analysis (or use the resume builder, which re-scores the resume after fixes) to see the score change.
- The score is based only on the text of the resume uploaded in the browser; it does not compare the resume with a specific employer's ATS.


## How the salary estimate is calculated

- The salary shown for a role is a rough India-market range stored in the app for that role. It is not fetched from a live salary source, and it is not an offer.
- The range depends on the detected experience level (Fresher, Junior, Mid-level or Senior): the same role can show a different range at a different level.
- The estimate is shown alongside the best-matching role for the uploaded resume.
- Treat it as a starting point for research, not a precise figure: check current listings for the role and level before relying on it.


## How to interpret the skill-gap plan

- The skill-gap plan is built for the best-matching role: it lists the skills that role requires but the resume does not show, in priority order.
- For each missing skill it gives learning steps and free resource links. Work through the list from the top, since the first skills are the ones that matter most for that role.
- The plan is a guide, not a course: a skill stays on the list until the resume shows it, so re-upload the updated resume to see the plan shrink.
- If a skill is listed that you already have, add it to the resume in a skills section using the same name the role uses, then re-run the analysis.


## How the compare-2-resumes feature works

- Open the Compare view and upload a second resume. Both resumes are analyzed with the same scoring, so the comparison is like-for-like.
- The results are shown side by side: skill-match score, skills found, ATS score and best-matching role for each resume.
- Use it to compare two versions of the same resume, for example before and after applying the ATS fixes or adding missing skills, or to compare two different resumes.
- The comparison shows the two results side by side rather than picking a winner: read the scores together with the skill-gap plan for each resume to decide what to change next.


## How experience level is detected

- The experience level (Fresher, Junior, Mid-level or Senior) is detected from the resume text, including any years of experience mentioned. When years are found, they are shown next to the level as "~N yrs".
- The level is shown as part of the analysis, alongside the skill-match score and ATS score.
- The same level is used for the salary estimate: the salary range for the best-matching role depends on the detected level, so a resume that shows more experience can get a different range for the same role.
- If the level looks wrong, check that the resume states experience clearly (for example, dates or a total number of years in a summary or experience section) and re-upload it.
