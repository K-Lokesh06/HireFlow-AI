from sqlalchemy import Column, Integer, String, Text, JSON
from database import Base


# ----------------------------------
# Candidate Model
# ----------------------------------

class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String)
    email = Column(String)
    phone = Column(String)

    job = Column(String)

    ats_score = Column(Integer)

    skills = Column(JSON)
    matched_skills = Column(JSON)
    missing_skills = Column(JSON)

    resume_text = Column(Text)
    status = Column(
    String,
    default="Applied"
)

# ----------------------------------
# Job Model
# ----------------------------------

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String, unique=True)
    department = Column(String)
    skills = Column(JSON)
    experience = Column(String)
    status = Column(String)


class User(Base):

    __tablename__ = "users"


    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    name = Column(
        String,
        nullable=False
    )


    email = Column(
        String,
        unique=True,
        nullable=False
    )


    password = Column(
        String,
        nullable=False
    )


    role = Column(
        String,
        default="candidate"
    )