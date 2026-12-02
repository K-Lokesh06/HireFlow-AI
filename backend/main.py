# ==================================
# IMPORTS
# ==================================
import os
import re
from io import BytesIO

import requests
from pydantic import BaseModel
from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    Depends,
    HTTPException
)
from sqlalchemy import func
from models import Candidate
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session

from passlib.context import CryptContext

from pypdf import PdfReader
from supabase import create_client
from dotenv import load_dotenv
# SUPABASE CONNECTION
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(
    SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY
)
# Database
from database import engine, get_db

from models import (
    Base,
    Candidate,
    Job,
    User
)


from schemas import (
    UserCreate,
    UserLogin,
    ProfileUpdate,
    PasswordUpdate
)

class ApplicationStatusUpdate(BaseModel):
    status: str

# Auth
from auth import (
    hash_password,
    verify_password,
    create_access_token
)


# AI Interview
from ai_interview import (
    generate_interview_questions,
    generate_resume_analysis
)

MAX_RESUME_SIZE_BYTES = 4 * 1024 * 1024
N8N_STATUS_WEBHOOK = os.getenv("N8N_STATUS_WEBHOOK")

# ==================================
# FASTAPI APP
# ==================================

app = FastAPI(
    title="HireFlow AI Backend",
    version="2.0"
)



# ==================================
# CORS CONFIGURATION
# ==================================

from fastapi.middleware.cors import CORSMiddleware

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ==================================
# DATABASE INITIALIZATION
# ==================================

Base.metadata.create_all(
    bind=engine
)



# ==================================
# PASSWORD SECURITY
# ==================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)



# ==================================
# ROLE PERMISSION
# ==================================


def recruiter_only(user_id: str, db: Session = None):

    try:
        result = (
            supabase
            .table("profiles")
            .select("id, role")
            .eq("id", user_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="User profile not found"
            )

        user = result.data[0]

        if user["role"].lower() not in ["recruiter", "admin"]:
            raise HTTPException(
                status_code=403,
                detail="Only recruiters can perform this action"
            )

        return user

    except HTTPException:
        raise

    except Exception as e:
        print("RECRUITER AUTH ERROR:", e)
        raise HTTPException(
            status_code=500,
            detail="Unable to verify recruiter permissions"
        )



# ==================================
# JOB SKILL DATABASE
# ==================================

job_skills = {


    "AI Engineer":[

        "Python",
        "Machine Learning",
        "LLM",
        "FastAPI",
        "Docker",
        "Git"

    ],



    "Frontend Developer":[

        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Tailwind",
        "Git"

    ],



    "Backend Developer":[

        "Python",
        "FastAPI",
        "Django",
        "SQL",
        "Docker",
        "Git"

    ],



    "Full Stack Developer":[

        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Node.js",
        "MongoDB"

    ],



    "Python Developer":[

        "Python",
        "Flask",
        "FastAPI",
        "SQL",
        "Git"

    ],



    "Data Analyst":[

        "Python",
        "SQL",
        "Excel",
        "Power BI",
        "Data Analytics"

    ],



    "Data Scientist":[

        "Python",
        "Machine Learning",
        "SQL",
        "Pandas",
        "NumPy",
        "Scikit-learn"

    ],



    "ML Engineer":[

        "Python",
        "Machine Learning",
        "Deep Learning",
        "TensorFlow",
        "Docker"

    ],



    "GenAI Engineer":[

        "Python",
        "LLM",
        "RAG",
        "LangChain",
        "FastAPI",
        "Vector DB"

    ],



    "NLP Engineer":[

        "Python",
        "NLP",
        "Transformers",
        "LLM",
        "Hugging Face"

    ],



    "Computer Vision Engineer":[

        "Python",
        "OpenCV",
        "CNN",
        "TensorFlow",
        "PyTorch"

    ],



    "DevOps Engineer":[

        "Docker",
        "Kubernetes",
        "Linux",
        "AWS",
        "CI/CD",
        "Git"

    ],



    "Cloud Engineer":[

        "AWS",
        "Azure",
        "Docker",
        "Kubernetes",
        "Linux"

    ],



    "Software Engineer":[

        "Java",
        "Python",
        "SQL",
        "Git",
        "OOP",
        "Data Structures"

    ]

}



# ==================================
# SKILL DATABASE
# ==================================

skill_database = [

    "Python",
    "Java",
    "C",
    "C++",

    "SQL",

    "Machine Learning",
    "Deep Learning",

    "LSTM",
    "CNN",
    "NLP",

    "Power BI",
    "Excel",
    "Data Analytics",

    "Prompt Engineering",

    "Generative AI",
    "LLM",

    "FastAPI",
    "Streamlit",

    "Docker",
    "Git",
    "GitHub",

    "HTML",
    "CSS",
    "JavaScript",

    "React",
    "Tailwind",

    "TensorFlow",

    "Pandas",
    "NumPy",

    "Flask"

]



# ==================================
# HOME API
# ==================================

@app.get("/")
def home():

    return {

        "message":
        "HireFlow AI Backend Running Successfully"

    }
# ==================================
# RESUME UPLOAD + ATS ANALYSIS
# ==================================


@app.post("/upload-resume")
async def upload_resume(

    file: UploadFile = File(...),

    job: str = Form(...),

    user_id: str = Form(...),
    
    account_email: str = Form(...),
    
    access_token: str = Form(...),
    
    db: Session = Depends(get_db)

):

    try:
        file_content = await file.read(MAX_RESUME_SIZE_BYTES + 1)
        if len(file_content) > MAX_RESUME_SIZE_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Resume PDF must be smaller than 4 MB."
            )

        # Verify logged-in Supabase user
        auth_response = supabase.auth.get_user(access_token)

        authenticated_user = auth_response.user

        if not authenticated_user:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired login session."
            )

        user_id = authenticated_user.id
        account_email = authenticated_user.email

        print("Authenticated Candidate:", account_email)
        print("Selected Job:", job)


        reader = PdfReader(BytesIO(file_content))

        resume_text = ""

        for page in reader.pages:
            resume_text += page.extract_text() or ""



        # =============================
        # Candidate Details
        # =============================


        lines = [

            line.strip()

            for line in resume_text.split("\n")

            if line.strip()

        ]


        name = (

            lines[0]

            if lines

            else "Not Found"

        )



        email_match = re.search(

            r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",

            resume_text

        )


        email = (

            email_match.group()

            if email_match

            else "Not Found"

        )



        phone_match = re.search(

            r"(\+91[\s-]?\d{10}|\b\d{10}\b)",

            resume_text

        )


        phone = (

            phone_match.group()

            if phone_match

            else "Not Found"

        )
        


        # =============================
        # Skills Detection
        # =============================


        lower_resume = (

            resume_text.lower()

        )


        detected_skills = [

            skill

            for skill in skill_database

            if skill.lower() in lower_resume

        ]



        # =============================
        # Required Skills
        # =============================


        job_data = (

            db.query(Job)

            .filter(
                Job.title == job
            )

            .first()

        )



        if job_data:


            if isinstance(
                job_data.skills,
                list
            ):

                required_skills = job_data.skills


            else:

                required_skills = [

                    x.strip()

                    for x in job_data.skills.split(",")

                ]


        else:


            required_skills = (

                job_skills.get(
                    job,
                    []
                )

            )




        # =============================
        # ATS Matching
        # =============================


        matched_skills = []

        missing_skills = []



        for skill in required_skills:


            if skill.lower() in lower_resume:

                matched_skills.append(
                    skill
                )

            else:

                missing_skills.append(
                    skill
                )



        if required_skills:


            ats_score = int(

                (
                    len(matched_skills)

                    /

                    len(required_skills)

                )

                *

                100

            )

        else:

            ats_score = 0



        # =============================
        # Recommendation
        # =============================


        if ats_score >= 80:

            recommendation = (
                "Strong Candidate - Recommended for Interview"
            )


        elif ats_score >= 50:

            recommendation = (
                "Potential Candidate - Needs Manual Review"
            )


        else:

            recommendation = (
                "Low Match - Improve Skills"
            )


        # =============================
        # GEMINI AI RESUME ANALYSIS
        # =============================

        ai_analysis = generate_resume_analysis(
            resume_text=resume_text,
            job=job,
            detected_skills=detected_skills,
            matched_skills=matched_skills,
            missing_skills=missing_skills,
            ats_recommendation=recommendation
        )
        # =============================
        # SAVE CANDIDATE TO SUPABASE
        # =============================

        candidate_data = {
    "user_id": user_id,
    "account_email": account_email,
    "name": name,
    "email": email,
    "phone": phone,
    "job": job,
    "ats_score": ats_score,
    "skills": detected_skills,
    "matched_skills": matched_skills,
    "missing_skills": missing_skills,
    "resume_text": resume_text,
    "status": "Applied"
    }

        result = (
            supabase
            .table("candidates")
            .insert(candidate_data)
            .execute()
        )

        candidate_id = result.data[0]["id"]

        print("Candidate saved to Supabase:", candidate_id)



        # =============================
        # Interview Questions
        # =============================


        questions = generate_interview_questions(

            detected_skills,

            [],

            "Fresher"

        )



        return {

            "status": "success",

            "candidate_id": candidate_id,

            "candidate": {
                "name": name,
                "email": email,
                "phone": phone
            },

            "job": job,

            "ats_score": ats_score,

            "detected_skills": detected_skills,

            "matched_skills": matched_skills,

            "missing_skills": missing_skills,

            "recommendation": recommendation,

            "resume_summary": ai_analysis["resume_summary"],

            "strengths": ai_analysis["strengths"],

            "weaknesses": ai_analysis["weaknesses"],

            "ai_generated": ai_analysis["ai_generated"],

            "feedback": {
                "recommendation": recommendation,
                "strengths": ai_analysis["strengths"],
                "weaknesses": ai_analysis["weaknesses"],
                "summary": ai_analysis["resume_summary"]
            },

            "interview_questions": questions,

            "resume_preview": resume_text[:1000]

        }



    except HTTPException:
        raise

    except Exception as e:


        print(
            "UPLOAD ERROR:",
            e
        )


        raise HTTPException(

            status_code=500,

            detail=str(e)

        )





# ==================================
# CREATE JOB API
# ==================================


@app.post("/jobs")
def create_job(

    title: str = Form(...),

    department: str = Form(...),

    skills: str = Form(...),

    experience: str = Form(...),

    user_id: int = Form(...),

    db: Session = Depends(get_db)

):


    recruiter_only(
        user_id,
        db
    )



    existing = (

        db.query(Job)

        .filter(
            Job.title == title
        )

        .first()

    )


    if existing:

        return {

            "message":
            "Job already exists"

        }



    job = Job(

        title=title,

        department=department,

        skills=[

            x.strip()

            for x in skills.split(",")

        ],

        experience=experience,

        status="Active"

    )



    db.add(job)

    db.commit()

    db.refresh(job)

    return {
        "message": "Job created successfully",
        "job_id": job.id
    }





# ==================================
# GET ALL JOBS API
# ==================================

@app.get("/jobs")
def get_jobs(
    db: Session = Depends(get_db)
):

    jobs = db.query(Job).all()

    job_list = []

    for job in jobs:

        # ----------------------------------
        # Total Applicants
        # ----------------------------------

        applicants = (
            db.query(Candidate)
            .filter(
                Candidate.job == job.title
            )
            .count()
        )

        # ----------------------------------
        # Shortlisted
        # ----------------------------------

        shortlisted = (
            db.query(Candidate)
            .filter(
                Candidate.job == job.title,
                Candidate.status == "Shortlisted"
            )
            .count()
        )

        # ----------------------------------
        # Under Review
        # ----------------------------------

        review = (
            db.query(Candidate)
            .filter(
                Candidate.job == job.title,
                Candidate.status.in_([
                    "Review",
                    "Under Review"
                ])
            )
            .count()
        )

        # ----------------------------------
        # Rejected
        # ----------------------------------

        rejected = (
            db.query(Candidate)
            .filter(
                Candidate.job == job.title,
                Candidate.status == "Rejected"
            )
            .count()
        )

        # ----------------------------------
        # Add Job + Statistics
        # ----------------------------------

        job_list.append({

            "id": job.id,

            "title": job.title,

            "department": job.department,

            "skills": job.skills,

            "experience": job.experience,

            "status": job.status,

            "applicants": applicants,

            "shortlisted": shortlisted,

            "review": review,

            "rejected": rejected

        })

    return job_list





# ==================================
# DELETE JOB API
# ==================================


@app.delete("/jobs/{job_id}")
def delete_job(

    job_id: int,

    user_id: str,

    db: Session = Depends(get_db)

):


    recruiter_only(
        user_id,
        db
    )



    job = (

        db.query(Job)

        .filter(
            Job.id == job_id
        )

        .first()

    )


    if not job:


        raise HTTPException(

            status_code=404,

            detail="Job not found"

        )



    db.delete(job)

    db.commit()



    return {


        "message":
        "Job deleted successfully"

    }
@app.post("/register")
def register(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    role: str = Form(...),
    db: Session = Depends(get_db)
):
    try:
        print("\n========== REGISTER DEBUG ==========")
        print("Name:", name)
        print("Email:", email)
        print("Role:", role)

        existing_user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        print("Existing user:", existing_user)

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already exists"
            )

        hashed_password = pwd_context.hash(password)

        print("Password hashed successfully")

        user = User(
            name=name,
            email=email,
            password=hashed_password,
            role=role
        )

        print("User object created")
        print("User:", user)

        db.add(user)

        print("User added to session")

        db.commit()

        print("Database commit successful")

        db.refresh(user)

        print("User ID:", user.id)

        return {
            "message": "Registration successful",
            "user_id": user.id,
            "role": user.role
        }

    except HTTPException:
        raise

    except Exception as e:
        db.rollback()

        print("\n========== REGISTER ERROR ==========")
        print(type(e).__name__)
        print(str(e))
        print("====================================\n")

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ----------------------------------
# PROFILE SETTINGS
# ----------------------------------

@app.put("/settings/profile/{user_id}")
def update_profile(
    user_id: int,
    data: ProfileUpdate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing_email = db.query(User).filter(
        User.email == data.email,
        User.id != user_id
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    user.name = data.name
    user.email = data.email.lower()

    db.commit()
    db.refresh(user)

    return {
        "message": "Profile updated successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }


# ----------------------------------
# PASSWORD SETTINGS
# ----------------------------------

@app.put("/settings/password/{user_id}")
def change_password(
    user_id: int,
    data: PasswordUpdate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(data.current_password, user.password):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    if len(data.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 8 characters"
        )

    user.password = hash_password(data.new_password)

    db.commit()

    return {"message": "Password changed successfully"}

# ==================================
# LOGIN API
# ==================================

@app.post("/login")
def login(
    email: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db)
):

    # Clean email
    email = email.strip().lower()

    # Find user
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    # Verify password
    if not pwd_context.verify(
        password,
        user.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    # Create JWT token
    token = create_access_token(
        {
            "user_id": user.id,
            "role": user.role
        }
    )

    return {
        "message": "Login successful",

        "access_token": token,

        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }





# ==================================
# GET ALL CANDIDATES
# ==================================


@app.get("/candidates")
def get_candidates(

    db: Session = Depends(get_db)

):
# ----------------------------------
# APPLICATIONS
# ----------------------------------

 @app.get("/applications")
 def get_applications(
    user_id: int,
    db: Session = Depends(get_db)
):
    recruiter_only(user_id, db)

    candidates = (
        db.query(Candidate)
        .order_by(Candidate.id.desc())
        .all()
    )

    return [
        {
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "phone": c.phone,
            "job": c.job,
            "ats_score": c.ats_score,
            "skills": c.skills or [],
            "matched_skills": c.matched_skills or [],
            "missing_skills": c.missing_skills or [],
            "status": c.status
        }
        for c in candidates
    ]



@app.put("/applications/{candidate_id}/status")
def update_application_status(
    candidate_id: int,
    data: ApplicationStatusUpdate,
    user_id: str,
    db: Session = Depends(get_db)
):
    recruiter_only(user_id, db)

    allowed_statuses = [
        "Applied",
        "Under Review",
        "Review",
        "Shortlisted",
        "Rejected",
        "Interview Scheduled"
    ]

    new_status = data.status.strip()

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid application status"
        )

    try:
        result = (
            supabase.table("candidates")
            .select("*")
            .eq("id", candidate_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        candidate = result.data[0]

        supabase.table("candidates").update(
            {"status": new_status}
        ).eq("id", candidate_id).execute()

        # Send notification to n8n
        try:
            if candidate.get("account_email") and N8N_STATUS_WEBHOOK:
                response = requests.post(
                    N8N_STATUS_WEBHOOK,
                    json={
                        "candidate_id": candidate_id,
                        "candidate_name": candidate.get("name"),
                        "account_email": candidate.get("account_email"),
                        "job": candidate.get("job"),
                        "status": new_status
                    },
                    timeout=10
                )
                response.raise_for_status()

        except Exception as e:
            print("N8N WEBHOOK ERROR:", e)

        return {
            "message": "Application status updated successfully",
            "candidate_id": candidate_id,
            "status": new_status
        }

    except HTTPException:
        raise

    except Exception as e:
        print("STATUS UPDATE ERROR:", e)
        raise HTTPException(
            status_code=500,
            detail="Unable to update application status"
        )

        
        
        
# ==================================
# GET ALL APPLICATIONS
# ==================================

@app.get("/applications")
def get_applications(
    db: Session = Depends(get_db)
):
    candidates = (
        db.query(Candidate)
        .order_by(Candidate.id.desc())
        .all()
    )

    return [
        {
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "job": candidate.job,
            "ats_score": candidate.ats_score or 0,
            "skills": candidate.skills or [],
            "matched_skills": candidate.matched_skills or [],
            "missing_skills": candidate.missing_skills or [],
            "status": candidate.status or "Applied"
        }
        for candidate in candidates
    ]



# ==================================
# CANDIDATE DASHBOARD
# ==================================

@app.get("/candidate/dashboard")
def candidate_dashboard(
    email: str,
    db: Session = Depends(get_db)
):
    # Find registered user
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Find candidate resume record (may not exist yet)
    candidate = (
        db.query(Candidate)
        .filter(Candidate.email == email)
        .first()
    )

    # Dashboard statistics
    total_jobs = db.query(Job).count()

    jobs_applied = (
        db.query(Candidate)
        .filter(Candidate.email == email)
        .count()
    )

    under_review = (
        db.query(Candidate)
        .filter(
            Candidate.email == email,
            Candidate.status == "Review"
        )
        .count()
    )

    interviews = (
        db.query(Candidate)
        .filter(
            Candidate.email == email,
            Candidate.status == "Interview Scheduled"
        )
        .count()
    )

    # Available jobs
    jobs = db.query(Job).all()

    job_list = []

    for job in jobs:
        applicants = (
            db.query(Candidate)
            .filter(Candidate.job == job.title)
            .count()
        )

        job_list.append({
            "id": job.id,
            "title": job.title,
            "department": job.department,
            "experience": job.experience,
            "status": job.status,
            "applicants": applicants
        })

    return {
        "candidate_id": candidate.id if candidate else None,
        "candidate_name": user.name,
        "email": user.email,
        "total_jobs": total_jobs,
        "jobs_applied": jobs_applied,
        "under_review": under_review,
        "interviews": interviews,
        "jobs": job_list
    }


    # ----------------------------------
    # Find candidate using email
    # ----------------------------------

    candidate = (
        db.query(Candidate)
        .filter(Candidate.email == email)
        .first()
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found"
        )

    # ----------------------------------
    # Total Available Jobs
    # ----------------------------------

    total_jobs = (
        db.query(Job)
        .count()
    )

    # ----------------------------------
    # Jobs Applied
    # ----------------------------------

    jobs_applied = (
        db.query(Candidate)
        .filter(
            Candidate.email == email
        )
        .count()
    )

    # ----------------------------------
    # Under Review
    # ----------------------------------

    under_review = (
        db.query(Candidate)
        .filter(
            Candidate.email == email,
            Candidate.status == "Review"
        )
        .count()
    )

    # ----------------------------------
    # Interviews
    # ----------------------------------

    interviews = (
        db.query(Candidate)
        .filter(
            Candidate.email == email,
            Candidate.status == "Interview Scheduled"
        )
        .count()
    )

    # ----------------------------------
    # Available Jobs
    # ----------------------------------

    jobs = (
        db.query(Job)
        .all()
    )

    job_list = []

    for job in jobs:

        # Count applicants for this job
        applicants = (
            db.query(Candidate)
            .filter(
                Candidate.job == job.title
            )
            .count()
        )

        job_list.append({
            "id": job.id,
            "title": job.title,
            "department": job.department,
            "experience": job.experience,
            "status": job.status,
            "applicants": applicants
        })

    # ----------------------------------
    # Response
    # ----------------------------------

    return {
        "candidate_id": candidate.id,
        "candidate_name": candidate.name,
        "email": candidate.email,

        "total_jobs": total_jobs,
        "jobs_applied": jobs_applied,
        "under_review": under_review,
        "interviews": interviews,

        "jobs": job_list
    }



# ==================================
# GET CANDIDATE PROFILE
# ==================================

@app.get("/candidate/{candidate_id}")
def get_candidate_profile(candidate_id: int):

    try:
        result = (
            supabase
            .table("candidates")
            .select("*")
            .eq("id", candidate_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Candidate not found"
            )

        candidate = result.data[0]

        ats_score = candidate.get("ats_score") or 0

        if ats_score >= 80:
            recommendation = "Strong Candidate - Recommended for Interview"
        elif ats_score >= 50:
            recommendation = "Potential Candidate - Needs Manual Review"
        else:
            recommendation = "Low Match - Improve Skills"

        return {
            "id": candidate.get("id"),
            "name": candidate.get("name"),
            "email": candidate.get("email") or candidate.get("account_email"),
            "phone": candidate.get("phone"),
            "job": candidate.get("job"),
            "status": candidate.get("status") or "Applied",
            "ats_score": ats_score,
            "skills": candidate.get("skills"),
            "matched_skills": candidate.get("matched_skills"),
            "missing_skills": candidate.get("missing_skills"),
            "recommendation": recommendation,
            "resume_text": candidate.get("resume_text")
        }

    except HTTPException:
        raise

    except Exception as e:
        print("CANDIDATE PROFILE ERROR:", e)
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch candidate profile"
        )

# ==================================
# DELETE CANDIDATE
# ==================================


@app.delete("/candidate/{candidate_id}")
def delete_candidate(

    candidate_id: int,

    user_id: int,

    db: Session = Depends(get_db)

):


    recruiter_only(

        user_id,

        db

    )



    candidate = (

        db.query(Candidate)

        .filter(

            Candidate.id == candidate_id

        )

        .first()

    )



    if not candidate:


        raise HTTPException(

            status_code=404,

            detail="Candidate not found"

        )



    db.delete(candidate)

    db.commit()



    return {


        "message":
        "Candidate deleted successfully"

    }





# ==================================
# DASHBOARD STATS
# ==================================

@app.get("/dashboard/stats")
def dashboard_stats(
    db: Session = Depends(get_db)
):

    try:

        # ----------------------------------
        # Basic Counts
        # ----------------------------------

        total_candidates = (
            db.query(Candidate).count()
        )

        total_jobs = (
            db.query(Job).count()
        )

        # ----------------------------------
        # Candidate Status Based on ATS Score
        # ----------------------------------

        shortlisted = (
            db.query(Candidate)
            .filter(Candidate.ats_score >= 80)
            .count()
        )

        review = (
            db.query(Candidate)
            .filter(
                Candidate.ats_score >= 50,
                Candidate.ats_score < 80
            )
            .count()
        )

        rejected = (
            db.query(Candidate)
            .filter(Candidate.ats_score < 50)
            .count()
        )

        # ----------------------------------
        # Average ATS Score
        # ----------------------------------

        candidates = (
            db.query(Candidate).all()
        )

        average_score = 0

        if candidates:

            scores = [
                c.ats_score
                for c in candidates
                if c.ats_score is not None
            ]

            if scores:
                average_score = round(
                    sum(scores) / len(scores),
                    2
                )

        # ----------------------------------
        # Jobs & Applicants
        # ----------------------------------

        jobs = (
            db.query(Job).all()
        )

        job_applications = []

        for job in jobs:

            applicants = (
                db.query(Candidate)
                .filter(Candidate.job == job.title)
                .count()
            )

            job_applications.append({
                "job": job.title,
                "title": job.title,
                "applicants": applicants
            })

        # ----------------------------------
        # Final Response
        # ----------------------------------

        return {

            "total_candidates": total_candidates,

            "total_jobs": total_jobs,

            "shortlisted": shortlisted,

            "review": review,

            "rejected": rejected,

            "average_ats_score": average_score,

            "job_applications": job_applications

        }

    except Exception as e:

        return {
            "error": str(e)
        }

    # ==================================
    # JOB-WISE APPLICANT COUNT
    # ==================================

    jobs = db.query(Job).all()

    jobs_applicants = []

    for job in jobs:

        applicant_count = (
            db.query(Candidate)
            .filter(Candidate.job == job.title)
            .count()
        )

        jobs_applicants.append({
            "job": job.title,
            "applicants": applicant_count
        })

    return {

        "total_candidates": total_candidates,

        "total_jobs": total_jobs,

        "shortlisted": shortlisted,

        "review": review,

        "rejected": rejected,

        "average_ats_score": average_score,

        "jobs_applicants": jobs_applicants
    }





# ==================================
# AI INTERVIEW QUESTIONS
# ==================================


@app.post("/generate-interview-questions")
async def generate_questions(

    data: dict

):


    skills = data.get(

        "skills",

        []

    )


    projects = data.get(

        "projects",

        []

    )


    experience = data.get(

        "experience",

        "Fresher"

    )



    questions = generate_interview_questions(

        skills,

        projects,

        experience

    )



    return {


        "status":

        "success",


        "questions":

        questions

    }





# ==================================
# HEALTH CHECK
# ==================================


@app.get("/health")
def health():

    return {


        "status":
        "running",


        "project":
        "HireFlow AI",


        "database":
        "connected"

    }