<div align="center">

<img src="assets/banner.png" width="100%" alt="HireSense â AI Resume Analyzer"/>

[![Live Website](https://img.shields.io/badge/Live_Website-Try_it_now-2563EB?style=for-the-badge)](https://xi3ju.github.io/hiresense/)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-2563EB?style=for-the-badge)

**Upload a resume and get a real, explainable analysis â skill match score, ATS score, salary estimate, and the jobs you can apply for, ranked by match %.**

</div>

---

> The live website (`index.html`) runs entirely in your browser â no server, no uploads. The `backend/` + `frontend/` folders are the full-stack version of the same product (FastAPI + Next.js + PostgreSQL/SQLite).

## ð Live website

Open https://xi3ju.github.io/hiresense/ â upload a PDF or DOCX resume (or paste the text) and see your results. No account needed; history is saved in your browser only.

- **Resume analysis** â skill match score, matched vs. missing skills, skill-by-category breakdown
- **Jobs you can apply for** â 32 tech + non-tech roles ranked by match %, required skills shown as have vs. missing, best match highlighted. No job description needed.
- **Job description matching** â paste any job description (optional) for a match score and semantic similarity
- **ATS score** â 0â100 with a 13-point breakdown and fixes
- **Salary estimate** â rough India-market range per role, labelled as an estimate
- **Experience level** â Fresher / Junior / Mid-level / Senior, detected from the resume
- **Skill-gap learning plan** â steps and free resource links for missing skills
- **Job links** â real LinkedIn / Indeed / Naukri searches per role, Chennai / Bangalore / Remote filters
- **Resume builder** â auto-fixes headings, bullets and duplicates, download an improved PDF
- **Compare** â score two resumes side by side
- **Dashboard** â analysis history, saved/shortlisted jobs, PDF/CSV reports

**Coverage:** 199 skills across 18 categories, 32 roles â Data Scientist, Machine Learning Engineer, AI Engineer, Data Analyst, Backend / Frontend / Full Stack Developer, DevOps, Cloud, Cybersecurity, UI/UX Designer, Digital Marketing, Content Writer, HR / Recruiter, Accountant, Sales, Customer Support, Business Analyst, Operations, Logistics, Teacher / Trainer, Nurse / Healthcare, Event Manager, and more.

> Note: the live website covers 199 skills; the backend taxonomy in `backend/` covers about 100 core skills with aliases. Both rank the same 32 roles.

---

## ð ï¸ Full-stack version

A full-stack project using **Python + FastAPI + Next.js + PostgreSQL (SQLite fallback)**.

### Features

- PDF and DOCX text extraction (file-signature validation, 5 MB limit)
- ~100-skill taxonomy with aliases and categories (Languages, Data & AI, Web, Cloud & DevOps, Security, Testing, â¦)
- Matched and missing skills, explainable skill-coverage score
- Semantic similarity: TF-IDF cosine by default; optional sentence-transformers embeddings (`HIRESENSE_SEMANTIC_MODEL=1`)
- Recommendations for missing skills, grounded in the job description, with real free resources
- JWT register/login (bcrypt password hashing); analysis works anonymously, history needs login
- Persistence: SQLite by default (`./hiresense.db`), PostgreSQL via `DATABASE_URL`
- Analysis history API: `GET /api/history`, `GET /api/analysis/{id}`, `DELETE /api/analysis/{id}`
- PDF and CSV report downloads: `GET /api/analysis/{id}/report.pdf` / `.csv`
- Next.js frontend: upload + results with charts, login/register, dashboard with history, detail pages, dark/light theme
- Rate limiting (10 uploads/minute per IP by default), no resume text stored or logged
- Pytest suite (16 tests â all passing)

### Requirements

- Python 3.11+ (tested on Python 3.12; on Windows, Python 3.13/3.15 works â create the venv with your Python)
- Node.js 20+, npm
- PostgreSQL only if you want it (or Docker Desktop); SQLite works with zero setup

### Quick start â Windows (PowerShell)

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
API: http://localhost:8000 â Docs: http://localhost:8000/docs â Health: http://localhost:8000/api/health

**Frontend** (second terminal)
```powershell
cd frontend
npm install
Copy-Item .env.local.example .env.local
npm run dev
```
Frontend: http://localhost:3000

**Try it:** open the frontend, sign up (optional â anonymous analysis works too), choose a PDF/DOCX resume, paste a job description, and click **Analyze resume**.

### Quick start â Docker

```bash
docker compose up --build
```
Backend on :8000, frontend on :3000, Postgres on :5432. Change the placeholder password in `.env.example` before any real deployment.

### API

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | â | Health check |
| POST | `/api/analyze-upload` | optional | multipart: `file` (PDF/DOCX â¤ 5 MB), `job_description`, `job_title` |
| POST | `/api/auth/register` | â | `{name, email, password}` â JWT |
| POST | `/api/auth/login` | â | `{email, password}` â JWT |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/history` | JWT | Saved analyses |
| GET | `/api/analysis/{id}` | JWT | One analysis |
| DELETE | `/api/analysis/{id}` | JWT | Delete an analysis |
| GET | `/api/analysis/{id}/report.pdf` | JWT | PDF report |
| GET | `/api/analysis/{id}/report.csv` | JWT | CSV report |

### Scoring

Skill coverage: `matched unique required skills / total unique required skills Ã 100`. Semantic similarity is a separate TF-IDF (or embedding) document-similarity signal, shown alongside â it does not change the skill score. Neither measures seniority, quality, experience depth, or hiring suitability.

> This is a development project, not a production-ready hiring or ATS system. The score is a keyword-based skill coverage metric, not a probability of getting hired. Review the privacy and security checklist before deploying with real resumes.

---

### Privacy

- The live website runs entirely in your browser — no server, no uploads.
- In the full-stack version, analysis works anonymously; history is saved only when you are logged in.
- No resume text is stored or logged, and uploads are rate-limited to 10 per minute per IP by default.

### Tests

`cd backend` then `pytest -q`

16 tests, all passing â API, auth, analysis, history and reports.

## ð Project structure

```text
HireSense/
âââ index.html          # live website (GitHub Pages) â standalone, runs in the browser
âââ README.md
âââ LICENSE             # MIT
âââ .gitignore
âââ docker-compose.yml  # db + backend + frontend
âââ backend/            # FastAPI: api, core, models, services, tests
âââ frontend/           # Next.js: upload, results, dashboard, login/register
âââ docs/               # ARCHITECTURE.md, ROADMAP.md
```

---

## ð©âð» Author

Built by **Viju B** (xi3ju) â B.E. CSE, Sathyabama Institute of Science and Technology, Data Science & ML.

## License

MIT â see [LICENSE](LICENSE).

Live demo: https://xi3ju.github.io/hiresense/
Made with ð by Viju B â try the live demo above!
