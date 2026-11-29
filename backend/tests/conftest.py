"""Test setup: in-memory SQLite DB so tests never touch MySQL. Trains the model if missing."""
import os

os.environ["DATABASE_URL"] = "sqlite://"  # must be set BEFORE importing the app

import pytest
from fastapi.testclient import TestClient

from ml import predict as predict_module
from ml.train import SAVE_DIR, main as train_main

VALID = {"age_group": "25-34", "sleep_hours": 7, "sleep_quality": 7, "physical_activity": 40,
         "screen_time": 5, "stress_level": 4, "workload": 5, "social_interaction": 6,
         "work_life_balance": 7, "mood_score": 7, "relaxation_frequency": 3, "water_intake": 2.0}


@pytest.fixture(scope="session", autouse=True)
def trained_model():
    if not (SAVE_DIR / "best_model.joblib").exists():
        train_main()
    predict_module._load.cache_clear()


@pytest.fixture()
def client():
    from app.main import app
    from app.database.session import Base, engine
    Base.metadata.drop_all(engine)
    with TestClient(app) as c:   # runs lifespan -> creates tables + seeds metrics
        yield c


@pytest.fixture()
def auth(client):
    r = client.post("/api/register", json={"username": "alice", "email": "alice@example.com",
                                           "password": "Secret123"})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def valid_payload():
    return dict(VALID)
