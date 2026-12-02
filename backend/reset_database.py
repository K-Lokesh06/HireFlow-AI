from database import SessionLocal
from models import User, Job, Candidate

db = SessionLocal()

try:
    # Delete candidates
    candidates_deleted = db.query(Candidate).delete(
        synchronize_session=False
    )

    # Delete jobs
    jobs_deleted = db.query(Job).delete(
        synchronize_session=False
    )

    # Delete users
    users_deleted = db.query(User).delete(
        synchronize_session=False
    )

    db.commit()

    print("=================================")
    print("     HireFlow AI RESET")
    print("=================================")
    print(f"Candidates deleted : {candidates_deleted}")
    print(f"Jobs deleted       : {jobs_deleted}")
    print(f"Users deleted      : {users_deleted}")
    print("---------------------------------")
    print("Database reset successfully!")
    print("You can now Sign Up as a new user.")
    print("=================================")

except Exception as e:
    db.rollback()
    print("RESET FAILED")
    print("Error:", e)

finally:
    db.close()