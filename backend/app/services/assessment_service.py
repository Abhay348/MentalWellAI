"""Glue between the ML predictor, the recommendation engine and the database."""
import json
from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import DISCLAIMER
from app.models.models import Assessment, ModelMetric
from app.services.recommendations import build_guidance
from ml.predict import explain, predict
from ml.preprocessing import FEATURE_LABELS, FEATURES
from ml.train import SAVE_DIR


def inputs_from_row(a: Assessment) -> dict:
    return {f: getattr(a, f) for f in FEATURES}


def build_result(inputs: dict, pred: dict, assessment: Optional[Assessment] = None) -> dict:
    factors = explain(inputs)
    result = {**pred, "inputs": inputs, "factors": factors,
              **build_guidance(inputs, factors), "disclaimer": DISCLAIMER,
              "assessment_id": None, "created_at": None}
    if assessment is not None:
        result["assessment_id"] = assessment.id
        result["created_at"] = assessment.created_at
    return result


def predict_only(inputs: dict) -> dict:
    return build_result(inputs, predict(inputs))


def save_assessment(db: Session, user_id: int, inputs: dict) -> dict:
    pred = predict(inputs)
    a = Assessment(user_id=user_id, **inputs, predicted_score=pred["score"],
                   score_category=pred["category"], range_low=pred["range_low"],
                   range_high=pred["range_high"])
    db.add(a)
    db.commit()
    db.refresh(a)
    return build_result(inputs, pred, a)


def result_from_saved(a: Assessment) -> dict:
    pred = {"score": a.predicted_score, "category": a.score_category,
            "range_low": a.range_low, "range_high": a.range_high}
    return build_result(inputs_from_row(a), pred, a)


def seed_model_metrics(db: Session, replace: bool = False) -> int:
    """Copy ml/saved_models/metrics.json into the model_metrics table."""
    path = SAVE_DIR / "metrics.json"
    if not path.exists():
        return 0
    if replace:
        db.query(ModelMetric).delete()
    elif db.query(func.count(ModelMetric.id)).scalar():
        return 0
    data = json.loads(path.read_text())
    for name, r in data["results"].items():
        db.add(ModelMetric(model_name=name, mae=r["test"]["mae"], rmse=r["test"]["rmse"],
                           r2_score=r["test"]["r2"], is_best=(name == data["best_model"])))
    db.commit()
    return len(data["results"])


def load_feature_importance() -> list:
    path = SAVE_DIR / "metrics.json"
    if not path.exists():
        return []
    imp = json.loads(path.read_text()).get("feature_importance", {})
    return sorted(({"feature": k, "label": FEATURE_LABELS.get(k, k), "importance": round(v, 4)}
                   for k, v in imp.items()), key=lambda d: d["importance"], reverse=True)
