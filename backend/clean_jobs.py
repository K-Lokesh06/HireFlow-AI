from database import SessionLocal
from models import Job


db = SessionLocal()


jobs = db.query(Job).all()


seen_titles = set()


for job in jobs:

    if job.title in seen_titles:

        db.delete(job)

    else:

        seen_titles.add(job.title)


db.commit()

db.close()


print("Duplicate jobs deleted")