"""Reusable prediction interface used by the API."""
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parent / "saved_models" / "best_model.joblib"

BANDS = [(40, "Lower estimated wellness"), (60, "Moderate estimated wellness"),
         (80, "Good estimated wellness"), (101, "Higher estimated wellness")]


def categorize(score: float) -> str:
    """Application-defined score bands, not clinical classifications."""
    return next(label for upper, label in BANDS if score < upper)


@lru_cache(maxsize=1)
def _load():
    if not MODEL_PATH.exists():
        raise FileNotFoundError("Model not found. Run:  python -m ml.train")
    return joblib.load(MODEL_PATH)


def predict(inputs: dict) -> dict:
    bundle = _load()
    row = {f: (np.nan if inputs.get(f) is None else inputs.get(f)) for f in bundle["features"]}
    df = pd.DataFrame([row])
    score = float(np.clip(bundle["pipeline"].predict(df)[0], 0, 100))
    margin = 1.96 * bundle["residual_std"]  # approx. 95% range on held-out SYNTHETIC data
    return {"score": round(score, 1), "category": categorize(score),
            "range_low": round(max(score - margin, 0), 1),
            "range_high": round(min(score + margin, 100), 1),
            "model_name": bundle["model_name"]}


def explain(inputs: dict) -> list:
    """Model-agnostic 'what-if' explanation: for each answered numeric feature, replace the
    user's value with the typical (training-median) value and see how the raw prediction
    changes. impact > 0 means the user's answer raises the estimate relative to a typical
    value; impact < 0 means it lowers it. This describes the MODEL's behaviour on synthetic
    data - it is not a causal or clinical statement."""
    from ml.preprocessing import FEATURE_LABELS
    bundle = _load()
    base = {f: (np.nan if inputs.get(f) is None else inputs.get(f)) for f in bundle["features"]}
    feats = [f for f in bundle["baselines"] if inputs.get(f) is not None]
    rows = [base] + [{**base, f: bundle["baselines"][f]} for f in feats]
    preds = bundle["pipeline"].predict(pd.DataFrame(rows))
    out = [{"feature": f, "label": FEATURE_LABELS[f], "value": inputs[f],
            "impact": round(float(preds[0] - preds[i + 1]), 1)} for i, f in enumerate(feats)]
    return sorted(out, key=lambda d: abs(d["impact"]), reverse=True)
