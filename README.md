# HireFlow AI

HireFlow AI is a recruitment platform for candidates and hiring teams. It provides job and application management, candidate profiles, resume uploads, and AI-assisted resume analysis and interview preparation.

## Features

- Candidate and recruiter/admin views
- Job posting and application tracking
- Resume upload and analysis with job-skill matching
- AI-generated resume feedback and interview questions using Google Gemini
- Supabase authentication and profile access
- FastAPI backend with a PostgreSQL database

## Technology

- Frontend: React 19, Vite, Tailwind CSS, Supabase JS
- Backend: Python, FastAPI, SQLAlchemy, PostgreSQL
- AI: Google Gemini (optional; AI features have fallback responses)
- Resume processing: PyMuPDF, python-docx, Pillow, pytesseract

## Prerequisites

- Node.js and npm
- Python 3.10 or later
- PostgreSQL, with a database created for HireFlow (the default setup below uses `hireflow`)
- A Supabase project for authentication and profiles
- Optional: a Google Gemini API key for AI-generated analysis and questions

## Configuration

Create `backend/.env` with the following settings. Use your own values; never commit this file or share service-role keys.

```env
DATABASE_URL=postgresql+psycopg2://postgres:YOUR_DATABASE_PASSWORD@localhost:5432/hireflow
JWT_SECRET_KEY=replace_with_a_long_random_secret
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-2.5-flash
```

`GEMINI_API_KEY` and `GEMINI_MODEL` are optional. Generate a strong JWT secret locally, for example with `python -c "import secrets; print(secrets.token_urlsafe(32))"`.

Create `frontend/.env` with your Supabase project URL and public anon key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

The Supabase project must have the tables and policies expected by the application. Do not put the Supabase service-role key in the frontend.

## Run locally

Install backend dependencies from the repository root, then start the API from the backend directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
Set-Location backend
uvicorn main:app --reload
```

The API is available at `http://127.0.0.1:8000`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

In a second terminal, install and start the frontend:

```powershell
Set-Location frontend
npm install
npm run dev
```

Vite prints the local frontend URL when it starts (normally `http://localhost:5173`).

## Project layout

```text
backend/     FastAPI application, database models, auth, and AI helpers
frontend/    React/Vite application
```

## Security

Keep `.env` files, database credentials, Supabase service-role keys, Gemini keys, and JWT secrets out of Git. If a credential has been exposed, revoke or rotate it before deploying or pushing the project.
