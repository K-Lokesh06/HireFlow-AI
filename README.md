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
- Resume processing: pypdf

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
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
# Optional: public n8n webhook for application-status notifications
N8N_STATUS_WEBHOOK=
```

`GEMINI_API_KEY` and `GEMINI_MODEL` are optional. Generate a strong JWT secret locally, for example with `python -c "import secrets; print(secrets.token_urlsafe(32))"`.

Create `frontend/.env` with your Supabase project URL, public anon key, and local API URL:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_API_BASE_URL=http://127.0.0.1:8000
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

Resume uploads are PDF-only and limited to 4 MB for Vercel request-size compatibility.

## Project layout

```text
backend/     FastAPI application, database models, auth, and AI helpers
frontend/    React/Vite application
```

## Deploy to Vercel

Deploy the frontend and backend as **two Vercel projects** connected to this same GitHub repository. The frontend is a Vite static site and the backend is a FastAPI Python function, so each project needs its own root directory and environment variables.

### 1. Deploy the backend

Create a Vercel project for this repository and set **Root Directory** to `backend`. Vercel detects `main.py` as the FastAPI entrypoint. Add these environment variables in the Vercel project settings:

- `DATABASE_URL`: a hosted PostgreSQL connection string reachable from Vercel (not `localhost`)
- `JWT_SECRET_KEY`: a long, unique secret
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ALLOWED_ORIGINS`: set this to the deployed frontend origin after step 2
- `GEMINI_API_KEY` and `GEMINI_MODEL`: optional
- `N8N_STATUS_WEBHOOK`: optional public webhook URL; notifications are skipped when unset

The backend uses the configured database and Supabase project at runtime. Keep service-role keys, database credentials, and JWT secrets in Vercel's backend environment settings only.

### 2. Deploy the frontend

Create another Vercel project for the same repository and set **Root Directory** to `frontend`. Use the Vite framework preset, build command `npm run build`, and output directory `dist`. Set:

- `VITE_API_BASE_URL`: the backend deployment origin, for example `https://your-backend.vercel.app`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

After the frontend is deployed, set the backend's `ALLOWED_ORIGINS` to the exact frontend origin (for example `https://your-frontend.vercel.app`) and redeploy the backend. Add your production frontend URL to the Supabase project's allowed authentication redirect URLs as well.

Vercel's function request body limit is 4.5 MB; this app limits resume PDFs to 4 MB. Uploaded PDFs are read in memory and are not persisted to the function filesystem.

## Security

Keep `.env` files, database credentials, Supabase service-role keys, Gemini keys, and JWT secrets out of Git. If a credential has been exposed, revoke or rotate it before deploying or pushing the project.
