"""FastAPI application factory."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import FRONTEND_ORIGINS
from app.database.session import Base, SessionLocal, engine
from app.models import models  # noqa: F401  (registers tables)
from app.routes import assessments, auth, dashboard
from app.services.assessment_service import seed_model_metrics


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_model_metrics(db)  # no-op if already seeded or model not trained yet
    yield


app = FastAPI(title="MentalWell AI API", version="1.0.0", lifespan=lifespan,
              description="Educational wellness score estimation. Not a medical device.")
app.add_middleware(CORSMiddleware, allow_origins=FRONTEND_ORIGINS, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router)
app.include_router(assessments.router)
app.include_router(dashboard.router)


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok"}
