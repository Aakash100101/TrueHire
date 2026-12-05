# TruHire

> **Trust Beyond the Application.**

An explainable, privacy-first recruitment integrity platform that analyzes candidate resumes and cover letters in memory, evaluates lightweight behavioral submission signals, and equips human recruiters with transparent decision support.

---

## Responsible AI & Privacy Philosophy

- **No Arbitrary AI Percentages:** TruHire surfaces deterministic, explainable linguistic and behavioral observations—never opaque black-box "AI probability %" scores.
- **Human-in-the-Loop Decisions:** Indicators are informational context only and **never** proof of AI authorship or candidate dishonesty. Automated rejections are strictly prohibited.
- **Zero Raw Document Retention:** Resumes (PDF/DOCX) and cover letters are parsed strictly in memory. Uploaded file bytes and extracted document text are **never** written to disk or stored in the database.
- **PII Redaction:** Email addresses and phone numbers are scrubbed (`[EMAIL REDACTED]`, `[PHONE REDACTED]`) from extracted text previews and linguistic evidence snippets.

---

## Implemented Features (Phases 1–2E)

1. **In-Memory Resume & Cover Letter Parsing (`Phase 2A`)**
   - Extracts text from `.pdf` (`pdfplumber`) and `.docx` (`python-docx`) uploads in memory with magic-byte validation and 5 MB size limits.
2. **Deterministic NLP Writing Pattern Analyzer (`Phase 2B`)**
   - Independently evaluates resume and optional cover-letter text using Python's standard library (`re`, `math`, `statistics`, `collections`).
   - Computes 5 explainable indicators: **Sentence Rhythm & Structural Uniformity** (mean, SD, CV), **Lexical Diversity** (TTR, Root-TTR), **Phrase/Opening & Transition Repetition**, **N-Gram Frequency Analysis** (filtered unigrams/bigrams/trigrams), and **Configurable Formulaic Expression Detection** (with a 40-word / 3-sentence minimum text guardrail).
3. **Explainable Behavioral Bot Detection (`Phase 2C`)**
   - Evaluates an accessible off-screen honeypot trap (`website`, `tabIndex={-1}`, `aria-hidden="true"`), form completion timing (`elapsed_ms`), and numeric-only interaction telemetry (`focus_count`, `keystroke_count`, `paste_count`, `pointer_or_keyboard_activity`) without logging typed characters or blocking submissions.
4. **Privacy-First Database Persistence (`Phase 2D`)**
   - SQLAlchemy 2.0+ ORM (`applications` table) supporting SQLite for local development (`sqlite:///./truhire.db`) and PostgreSQL in production via `DATABASE_URL`.
   - Persists safe candidate metadata, indexed observation/status keys, and structured JSON analysis insights—never raw resume/cover-letter text or file bytes.
5. **Interactive Recruiter Review Dashboard (`Phase 2E`)**
   - Live KPI summary cards, dark-themed Recharts observation distributions, multi-criteria filtering (`review_status`, `writing_observation`, `behavioral_observation`), a candidate detail inspection modal, and a human review status & notes workflow (`pending_review`, `reviewed`, `shortlisted`, `archived`).

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS, Lucide React, Recharts, Oxlint
- **Backend:** Python 3.13+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0+, `pdfplumber`, `python-docx`
- **Testing:** Pytest (`45` tests across 5 modules using isolated in-memory SQLite + `StaticPool`)

---

## Project Structure

```text
truhire/
├── backend/
│   ├── app/
│   │   ├── main.py                        # FastAPI app factory, CORS, lifespan init_db(), /, /health
│   │   ├── core/
│   │   │   └── config.py                  # Pydantic BaseSettings, DATABASE_URL, environment-aware docs
│   │   ├── db/
│   │   │   └── database.py                # SQLAlchemy 2.0 engine, SessionLocal, Base, init_db, get_db
│   │   ├── models/
│   │   │   └── application.py             # ApplicationRecord ORM model (metadata + analysis JSON only)
│   │   ├── schemas/
│   │   │   └── application.py             # Pydantic request/response schemas & ReviewStatus literals
│   │   ├── services/
│   │   │   ├── document_parser.py         # In-memory PDF/DOCX extraction & magic-byte validation
│   │   │   ├── writing_analyzer.py        # Deterministic explainable linguistic pattern analyzer
│   │   │   └── behavioral_analyzer.py     # Honeypot, timing & numeric telemetry analyzer
│   │   └── api/v1/
│   │       ├── router.py                  # /api/v1 router & /api/v1/status module readiness
│   │       └── applications.py            # Submit, list/filter, detail & recruiter review endpoints
│   ├── tests/
│   │   ├── conftest.py                    # Isolated in-memory SQLite (StaticPool) test fixture
│   │   ├── test_applications.py           # Intake validation, parsing & PII redaction tests (14)
│   │   ├── test_behavioral_analyzer.py    # Behavioral telemetry & honeypot tests (8)
│   │   ├── test_health.py                 # Health, status & docs security tests (7)
│   │   ├── test_persistence.py            # DB persistence, filtering, detail & review tests (5)
│   │   └── test_writing_analyzer.py       # Linguistic analyzer & API integration tests (11)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx                        # Root app with landing/dashboard view switching & health probe
│   │   ├── index.css                      # Tailwind directives, smooth scroll & dark navy glass styles
│   │   ├── services/
│   │   │   └── api.js                     # Centralized FastAPI client helpers
│   │   └── components/
│   │       ├── Navbar.jsx                 # Sticky header, view toggle & live system health pill
│   │       ├── HeroSection.jsx            # Full-viewport hero & unified "See How TruHire Works" demo
│   │       ├── ApplicationForm.jsx        # Candidate intake, honeypot, telemetry & live analysis view
│   │       ├── RecruiterDashboard.jsx     # Live KPIs, Recharts distributions, filters & review modal
│   │       ├── FeatureGrid.jsx            # Platform capabilities & live status matrix
│   │       ├── TrustPrivacySection.jsx    # Ethical AI & privacy commitments
│   │       ├── ArchitectureSection.jsx    # 3-tier system architecture overview
│   │       └── Footer.jsx                 # Branding & responsible detection notice
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
├── .env.example
├── .gitignore
├── pytest.ini
└── README.md
```

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root service identity and metadata (`docs_url` omitted in production) |
| `GET` | `/health` | Service readiness, uptime, environment, and database connectivity probe |
| `GET` | `/api/v1/status` | API v1 capability status across all active platform modules |
| `POST` | `/api/v1/applications/submit` | Validates multipart form + PDF/DOCX, runs in-memory writing & behavioral analysis, persists metadata, returns `201` |
| `GET` | `/api/v1/applications` | Paginated (`limit`, `offset`) list sorted newest first; supports `writing_observation`, `behavioral_observation`, `review_status` filters |
| `GET` | `/api/v1/applications/{application_id}` | Full stored metadata and deserialized writing & behavioral analysis (`404` if missing) |
| `PATCH` | `/api/v1/applications/{application_id}/review` | Updates human recruiter `review_status` (`pending_review`, `reviewed`, `shortlisted`, `archived`) and optional `recruiter_notes` |

---

## Windows PowerShell Setup, Run & Verification

### Prerequisites
- Python 3.10+ (verified on Python 3.13.3)
- Node.js 18+ (verified on Node.js v22.19.0)

### 1. Backend Setup & Run
```powershell
cd C:\Users\Aakash\Desktop\truhire\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup & Run
```powershell
cd C:\Users\Aakash\Desktop\truhire\frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Verification Commands
```powershell
# Backend test suite (45/45 tests in isolated in-memory SQLite)
cd C:\Users\Aakash\Desktop\truhire
.\backend\venv\Scripts\pytest

# Frontend lint (oxlint) & production build
npm --prefix frontend run lint
npm --prefix frontend run build
```
