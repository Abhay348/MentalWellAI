import numpy as np
import pandas as pd

from ml.generate_dataset import generate
from ml.predict import categorize, explain, predict
from ml.preprocessing import FEATURES, TARGET, build_preprocessor
from tests.conftest import VALID


def test_dataset_is_synthetic_with_expected_columns_and_missing_values():
    df = generate(500)
    assert set(FEATURES + [TARGET]) <= set(df.columns)
    assert df[TARGET].between(0, 100).all()
    assert df["water_intake"].isna().any() and df["age_group"].isna().any()


def test_preprocessor_fit_on_train_only_handles_missing():
    df = generate(300)
    prep = build_preprocessor().fit(df[FEATURES].iloc[:200])
    out = prep.transform(df[FEATURES].iloc[200:])
    assert not np.isnan(out).any()


def test_categories_match_spec():
    assert categorize(0) == "Lower estimated wellness"
    assert categorize(39.9) == "Lower estimated wellness"
    assert categorize(40) == "Moderate estimated wellness"
    assert categorize(60) == "Good estimated wellness"
    assert categorize(80) == "Higher estimated wellness"
    assert categorize(100) == "Higher estimated wellness"


def test_prediction_in_range_and_handles_optional_fields():
    inputs = {k: v for k, v in VALID.items() if k not in ("age_group", "water_intake")}
    r = predict(inputs)
    assert 0 <= r["range_low"] <= r["score"] <= r["range_high"] <= 100


def test_healthier_inputs_score_higher_than_unhealthy():
    good = predict(VALID)["score"]
    bad = predict({**VALID, "sleep_hours": 4, "sleep_quality": 2, "stress_level": 10,
                   "mood_score": 1, "physical_activity": 0})["score"]
    assert good > bad + 20


def test_explain_returns_signed_impacts():
    ex = explain({**VALID, "stress_level": 10})
    stress = next(e for e in ex if e["feature"] == "stress_level")
    assert stress["impact"] < 0
