"""Generates a SYNTHETIC wellness dataset. It is NOT real clinical data.
The score formula encodes general wellness assumptions plus random noise,
so models trained on it are for demonstration/education only."""
from pathlib import Path

import numpy as np
import pandas as pd

from ml.preprocessing import AGE_GROUPS

OUT = Path(__file__).resolve().parents[1] / "datasets" / "synthetic_wellness_data.csv"


def generate(n: int = 5000, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    clip = np.clip

    sleep_hours = clip(rng.normal(6.8, 1.2, n), 3, 11)
    sleep_quality = clip(np.round(5 + 0.6 * (sleep_hours - 7) + rng.normal(0, 1.8, n)), 1, 10)
    stress = clip(np.round(rng.normal(5.5, 2.0, n)), 1, 10)
    workload = clip(np.round(0.5 * stress + rng.normal(2.7, 2.0, n)), 1, 10)
    activity = clip(rng.normal(35, 25, n), 0, 180)
    screen = clip(rng.normal(6, 2.5, n), 0.5, 16)
    social = clip(np.round(rng.normal(5, 3, n)), 0, 14)
    balance = clip(np.round(8 - 0.35 * workload + rng.normal(0, 1.5, n)), 1, 10)
    mood = clip(np.round(5 + 0.3 * (sleep_quality - 5) - 0.25 * (stress - 5)
                         + rng.normal(0, 1.5, n)), 1, 10)
    relax = clip(np.round(rng.normal(3, 2.5, n)), 0, 14)
    water = clip(rng.normal(2.0, 0.7, n), 0.3, 5)

    score = (
        50
        + 2.2 * (sleep_quality - 5)
        + (3 - 2.5 * np.abs(sleep_hours - 7.5))
        + (0.12 * np.minimum(activity, 90) - 4)
        - 1.0 * np.maximum(screen - 4, 0)
        - 3.0 * (stress - 5)
        - 1.2 * (workload - 5)
        + 0.8 * (np.minimum(social, 10) - 5)
        + 1.8 * (balance - 5)
        + 3.2 * (mood - 5)
        + (0.7 * np.minimum(relax, 7) - 2)
        + (2 * np.minimum(water, 2.5) - 4)
        + rng.normal(0, 4, n)
    )

    df = pd.DataFrame({
        "age_group": rng.choice(AGE_GROUPS, n, p=[0.05, 0.35, 0.3, 0.2, 0.1]),
        "sleep_hours": sleep_hours.round(1), "sleep_quality": sleep_quality,
        "physical_activity": activity.round(0), "screen_time": screen.round(1),
        "stress_level": stress, "workload": workload, "social_interaction": social,
        "work_life_balance": balance, "mood_score": mood,
        "relaxation_frequency": relax, "water_intake": water.round(1),
        "wellness_score": clip(score, 0, 100).round(1),
    })
    # Optional fields are sometimes skipped by real users -> simulate missing values
    df.loc[rng.random(n) < 0.20, "age_group"] = np.nan
    df.loc[rng.random(n) < 0.25, "water_intake"] = np.nan
    return df


if __name__ == "__main__":
    OUT.parent.mkdir(exist_ok=True)
    data = generate()
    data.to_csv(OUT, index=False)
    print(f"Saved {len(data)} synthetic rows -> {OUT}")
