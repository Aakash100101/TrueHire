# TruHire

> **Trust Beyond the Application.**

An AI-powered recruitment integrity platform that analyzes potential AI-generated resume and cover-letter content and detects suspicious automated job applications.

---

## 1. Product Identity

- **Official Name:** TruHire
- **Tagline:** Trust Beyond the Application.
- **Brand Personality:** Premium, trustworthy, intelligent, modern, and professional.
- **Visual Palette:** Dark navy (`#070b14`), electric blue (`#0ea5e9`, `#2563eb`), slate typography, and subtle cyan accents.
- **Responsible Detection Philosophy:**
  > AI-content scores are estimates, not definitive proof of authorship. Generic phrases and sentence-length variation are imperfect indicators. Bot signals can also produce false positives. TruHire provides transparent, explainable evidence to support human recruiter review and never automatically rejects candidates based on algorithmic scores alone.

---

## 2. Technology Stack

### Frontend
- **Framework:** React 19 with Vite
- **Styling:** Tailwind CSS with custom Dark Navy & Electric Blue theme
- **Icons:** Lucide React
- **Analytics:** Recharts

### Backend
- **Framework:** Python 3.13+ with FastAPI & Uvicorn
- **Data Validation:** Pydantic v2 & Pydantic-Settings
- **Test Suite:** Pytest & HTTPX TestClient

### Persistence Decision
- **Development & Verification:** SQLite via local file (`truhire.db`) provides an immediate, zero-friction, self-contained development workflow without requiring external Docker containers or database daemon services.
- **Production Architecture:** Structured with ORM-compatible models (SQLAlchemy / SQLModel) configured via `DATABASE_URL` for direct migration to PostgreSQL in production environments.
- **Bot Rate Limiting Cache:** In-memory sliding-window bucket with bounded key TTL for fast, non-blocking bot request rate tracking.

---

## 3. Project Structure

```text
truhire/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application, CORS, lifespan, / and /health
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py        # Pydantic BaseSettings & environment configs
│   │   └── api/
│   │       ├── __init__.py
│   │       └── v1/
│   │           ├── __init__.py
│   │           └── router.py    # Versioned API routes (/api/v1)
│   ├── tests/
│   │   ├── __init__.py
│   │   └── test_health.py       # Automated test suite for health & metadata endpoints
│   ├── requirements.txt         # Backend Python dependencies
│   ├── .env.example             # Backend environment template
│   └── venv/                    # Python virtual environment (ignored by git)
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main React view with reactive health state
│   │   ├── main.jsx             # React entrypoint
│   │   ├── index.css            # Tailwind directives and custom glassmorphism styles
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Header with live health probe indicator
│   │   │   ├── HeroSection.jsx  # Hero presentation & integrity engine preview
│   │   │   ├── HealthStatusBadge.jsx # Dynamic loading, success, and error states
│   │   │   ├── FeatureGrid.jsx  # 6 core TruHire integrity pillars
│   │   │   ├── ArchitectureSection.jsx # System architecture breakdown
│   │   │   └── Footer.jsx       # Responsible detection disclaimer & links
│   │   └── services/
│   │       └── api.js           # Centralized API service using VITE_API_BASE_URL
│   ├── tailwind.config.js       # Custom colors, glows, and typography
│   ├── postcss.config.js        # PostCSS configuration
│   ├── vite.config.js           # Vite configuration
│   ├── package.json             # Frontend dependencies
│   ├── .env.example             # Frontend environment template
│   └── .env                     # Local frontend environment config
├── .gitignore                   # Multi-tier gitignore (Python, Node, DB, uploads)
├── .env.example                 # Root environment template
└── README.md                    # Project documentation
```

---

## 4. Windows PowerShell Setup & Run Instructions

### Prerequisites
- Python 3.10+ (Verified on Python 3.13.3)
- Node.js 18+ (Verified on Node.js v22.19.0 & npm 10.9.3)

---

### Step 1: Backend Setup & Execution

Open a Windows PowerShell terminal in the repository root:

```powershell
# 1. Navigate to backend directory
cd backend

# 2. Activate Python virtual environment (already created in backend/venv)
.\venv\Scripts\Activate.ps1

# 3. (Optional) Re-install or verify requirements
pip install -r requirements.txt

# 4. Run automated test suite (configured via pytest.ini)
pytest -v

# 5. Start the FastAPI development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend server will start on:
- API Root: `http://localhost:8000/`
- Health Probe: `http://localhost:8000/health`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`
- Versioned Router: `http://localhost:8000/api/v1/status`

---

### Step 2: Frontend Setup & Execution

Open a second Windows PowerShell terminal in the repository root:

```powershell
# 1. Navigate to frontend directory
cd frontend

# 2. (Optional) Install dependencies if cloning fresh
npm install

# 3. Start the Vite development server
npm run dev
```

The frontend will start at:
- Web Application: `http://localhost:5173/`

The frontend immediately connects to `http://localhost:8000/health` and displays the real-time operational status, roundtrip latency, service version, and uptime metrics.

---

## 5. Phase 1 Verification Results

| Component | Target | Status | Actual Result |
| :--- | :--- | :--- | :--- |
| **Backend Root Endpoint** | `GET /` | `PASSED` | Returns TruHire identity, tagline, status, and API routes |
| **Backend Health Endpoint** | `GET /health` | `PASSED` | Returns healthy status, uptime, service name, and timestamp |
| **API v1 Router** | `GET /api/v1/status` | `PASSED` | Returns modular engine capabilities |
| **Backend Unit Tests** | `pytest -v backend\tests` | `PASSED` | 3/3 tests passed in 0.61s |
| **Frontend Build** | `npm run build` | `PASSED` | Vite production build bundled cleanly in 809ms |
| **Tailwind Configuration** | Custom Navy/Electric palette | `ACTIVE` | Complete styling with custom glow, blur, and font stacks |
| **Reactive States** | Loading / Success / Error | `VERIFIED` | Full error handling, retry mechanism, and latency tracker |

---

## 6. Next Phase: Phase 2 Roadmap

Once Phase 1 is verified by the user:
- Candidate Application Form with honeypot fields & submission timing sensors
- Document parsers: `pdf_parser.py` (pdfplumber) & `docx_parser.py` (python-docx)
- Text analysis & feature extraction: `ai_analyzer.py`
- Behavioral bot signal processor: `bot_detector.py`
- SQLite database schema & repository persistence
