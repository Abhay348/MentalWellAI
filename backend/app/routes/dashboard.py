"""Dashboard, analytics and model-performance endpoints (all computed from real data)."""
from statistics import mean

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.config import DISCLAIMER
from app.database.session import get_db
from app.models.models import Assessment, ModelMetric, User
from app.services.assessment_service import load_feature_importance
from app.utils.security import get_current_user

router = APIRouter(prefix="/api", tags=["dashboard"])


def _user_rows(db: Session, user: User):
    return db.query(Assessment).filter(Assessment.user_id == user.id) \
             .order_by(Assessment.created_at.asc(), Assessment.id.asc()).all()


def _brief(a: Assessment):
    return {"id": a.id, "score": a.predicted_score, "category": a.score_category,
            "created_at": a.created_at.isoformat()}


def _avg(values):
    return round(mean(values), 1) if values else None


def _stress_label(v):
    return None if v is None else "Low" if v <= 3 else "Moderate" if v <= 6 else "High"


@router.get("/dashboard")
def dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = _user_rows(db, user)
    latest = rows[-1] if rows else None
    previous = rows[-2] if len(rows) > 1 else None
    return {
        "username": user.username,
        "total_assessments": len(rows),
        "latest": _brief(latest) if latest else None,
        "previous": _brief(previous) if previous else None,
        "change": round(latest.predicted_score - previous.predicted_score, 1) if previous else None,
        "avg_sleep": _avg([r.sleep_hours for r in rows]),
        "avg_activity": _avg([r.physical_activity for r in rows]),
        "avg_stress": _avg([r.stress_level for r in rows]),
        "latest_stress": latest.stress_level if latest else None,
        "stress_label": _stress_label(latest.stress_level if latest else None),
        "trend": [{"date": r.created_at.isoformat(), "score": r.predicted_score} for r in rows[-12:]],
        "recent": [_brief(r) for r in reversed(rows[-5:])],
    }


@router.get("/analytics")
def analytics(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = _user_rows(db, user)
    pts = lambda attr: [{"x": getattr(r, attr), "y": r.predicted_score} for r in rows]
    return {
        "count": len(rows),
        "trend": [{"date": r.created_at.isoformat(), "score": r.predicted_score} for r in rows],
        "sleep_vs_score": pts("sleep_hours"),
        "stress_vs_score": pts("stress_level"),
        "activity_vs_score": pts("physical_activity"),
        "feature_importance": load_feature_importance(),
        "note": "Scatter charts show YOUR saved assessments. Feature importance describes the "
                "model trained on synthetic data and is not clinical evidence.",
    }


@router.get("/model-performance")
def model_performance(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(ModelMetric).order_by(ModelMetric.rmse.asc()).all()
    return {
        "models": [{"model_name": m.model_name, "mae": round(m.mae, 3), "rmse": round(m.rmse, 3),
                    "r2": round(m.r2_score, 4), "is_best": m.is_best} for m in rows],
        "best_model": next((m.model_name for m in rows if m.is_best), None),
        "feature_importance": load_feature_importance(),
        "dataset": "Synthetic (rule-generated, 5000 rows). Not real or clinical data.",
        "disclaimer": DISCLAIMER,
    }
