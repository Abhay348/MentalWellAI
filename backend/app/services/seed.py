"""CLI: reload model_metrics after retraining.   python -m app.services.seed"""
from app.database.session import Base, SessionLocal, engine
from app.models import models  # noqa: F401
from app.services.assessment_service import seed_model_metrics

if __name__ == "__main__":
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        print("Inserted", seed_model_metrics(db, replace=True), "model metric rows")
