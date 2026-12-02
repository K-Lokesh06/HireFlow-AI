
import os
import json

from dotenv import load_dotenv
from google import genai


# ==========================================
# GEMINI CONFIGURATION
# ==========================================

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

client = genai.Client(api_key=API_KEY) if API_KEY else None


def call_gemini(prompt):
    """Generate a response using Gemini."""

    if client is None:
        raise RuntimeError(
            "Gemini API key is missing. Check your backend .env file."
        )

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config={
            "temperature": 0.3,
            "response_mime_type": "application/json"
        }
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return json.loads(response.text)


# ==========================================
# AI RESUME ANALYSIS
# ==========================================

def generate_resume_analysis(
    resume_text,
    job,
    detected_skills,
    matched_skills,
    missing_skills,
    ats_recommendation
):
    """
    Generate a resume summary, strengths and improvement areas.
    Results must be grounded in the supplied resume.
    """

    prompt = f"""
You are an expert AI recruitment and resume analysis assistant.

Analyze the candidate's resume for the selected job.

SELECTED JOB:
{job}

DETECTED SKILLS:
{detected_skills}

MATCHED JOB SKILLS:
{matched_skills}

MISSING JOB SKILLS:
{missing_skills}

ATS RECOMMENDATION:
{ats_recommendation}

RESUME CONTENT:
{resume_text[:12000]}

Instructions:

1. Write a concise professional resume summary in 3-5 sentences.
2. Identify 3-5 genuine candidate strengths supported by the resume.
3. Identify 3-5 useful improvement areas based on the resume and job.
4. Never invent qualifications, experience, projects, or achievements.
5. If information is missing, say so rather than assuming.
6. Make the feedback specific to the selected job.
7. Do not change the ATS recommendation.

Return valid JSON with exactly these fields:

{{
    "resume_summary": "Professional summary here",
    "strengths": [
        "Strength 1",
        "Strength 2"
    ],
    "weaknesses": [
        "Improvement area 1",
        "Improvement area 2"
    ]
}}
"""

    try:
        result = call_gemini(prompt)

        summary = result.get("resume_summary", "")
        strengths = result.get("strengths", [])
        weaknesses = result.get("weaknesses", [])

        if not isinstance(summary, str):
            summary = ""

        if not isinstance(strengths, list):
            strengths = []

        if not isinstance(weaknesses, list):
            weaknesses = []

        if not summary.strip():
            raise ValueError("Gemini did not generate a resume summary.")

        return {
            "resume_summary": summary,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "ai_generated": True
        }

    except Exception as error:
        print("GEMINI RESUME ANALYSIS ERROR:", error)

        # Honest fallback when Gemini is unavailable.
        skills_text = ", ".join(detected_skills) if detected_skills else "No skills detected"

        summary = (
            f"The uploaded resume was analyzed for the {job} role. "
            f"The system detected these skills: {skills_text}. "
            f"The ATS recommendation is: {ats_recommendation}. "
            "An AI-generated summary is currently unavailable."
        )

        strengths = []

        if detected_skills:
            strengths.append(
                "The resume contains identifiable technical skills."
            )

        if matched_skills:
            strengths.append(
                "The resume includes skills relevant to the selected job."
            )

        weaknesses = []

        if missing_skills:
            weaknesses.append(
                "Consider developing or demonstrating these job requirements: "
                + ", ".join(missing_skills)
            )

        weaknesses.append(
            "Add more measurable project outcomes and practical evidence "
            "where applicable."
        )

        return {
            "resume_summary": summary,
            "strengths": strengths,
            "weaknesses": weaknesses,
            "ai_generated": False
        }


# ==========================================
# AI INTERVIEW QUESTIONS
# ==========================================

def generate_interview_questions(
    skills,
    projects,
    experience
):
    """Generate candidate-specific interview questions."""

    prompt = f"""
You are an expert technical interviewer.

Generate 10 interview questions for this candidate.

Candidate skills:
{skills}

Candidate projects:
{projects}

Experience:
{experience}

Make questions specific to the candidate.

Include a mixture of:
- Technical questions
- Project-based questions
- Coding questions
- Behavioral questions
- HR questions

Do not invent project details.

Return valid JSON in this format:

{{
    "questions": [
        "Question 1",
        "Question 2"
    ]
}}
"""

    try:
        result = call_gemini(prompt)
        questions = result.get("questions", [])

        if isinstance(questions, list) and questions:
            return questions

        raise ValueError("No interview questions returned.")

    except Exception as error:
        print("GEMINI INTERVIEW ERROR:", error)

        # Fallback questions if Gemini is unavailable.
        questions = []

        for skill in skills[:5]:
            questions.append(
                f"Explain your experience with {skill}. "
                "How have you used it in a project?"
            )

        for project in projects[:3]:
            questions.append(
                f"Explain your project '{project}' and the challenges you faced."
            )

        questions.extend([
            "Write a program to find duplicate elements in an array.",
            "Explain the time complexity of your solution.",
            "Tell me about a difficult technical problem you solved.",
            "How do you manage deadlines during projects?",
            "Why should we hire you?"
        ])

        return questions
