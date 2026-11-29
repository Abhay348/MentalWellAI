import pytest


# ---------------- authentication ----------------
def test_register_login_and_me(client):
    r = client.post("/api/register", json={"username": "bob_1", "email": "Bob@Example.com",
                                           "password": "Passw0rd!"})
    assert r.status_code == 201 and "password" not in r.text
    r = client.post("/api/login", json={"email": "bob@example.com", "password": "Passw0rd!"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    me = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200 and me.json()["username"] == "bob_1"


def test_duplicate_registration_conflict(client, auth):
    r = client.post("/api/register", json={"username": "alice2", "email": "alice@example.com",
                                           "password": "Secret123"})
    assert r.status_code == 409


@pytest.mark.parametrize("payload", [
    {"username": "ab", "email": "a@b.com", "password": "Secret123"},          # short username
    {"username": "ok_user", "email": "not-an-email", "password": "Secret123"},
    {"username": "ok_user", "email": "a@b.com", "password": "short1"},         # short password
    {"username": "ok_user", "email": "a@b.com", "password": "onlyletters"},    # weak password
    {"username": "bad name!", "email": "a@b.com", "password": "Secret123"},
])
def test_register_validation(client, payload):
    assert client.post("/api/register", json=payload).status_code == 422


def test_login_wrong_password_and_unknown_user(client, auth):
    assert client.post("/api/login", json={"email": "alice@example.com",
                                           "password": "Wrong1234"}).status_code == 401
    assert client.post("/api/login", json={"email": "nobody@example.com",
                                           "password": "Secret123"}).status_code == 401


def test_password_is_hashed_in_db(client, auth):
    from app.database.session import SessionLocal
    from app.models.models import User
    with SessionLocal() as db:
        u = db.query(User).filter_by(username="alice").one()
        assert u.password_hash != "Secret123" and u.password_hash.startswith("$2")


@pytest.mark.parametrize("method,url", [
    ("get", "/api/history"), ("get", "/api/dashboard"), ("get", "/api/analytics"),
    ("get", "/api/model-performance"), ("delete", "/api/assessment/1"),
    ("post", "/api/assessment"), ("post", "/api/predict")])
def test_protected_routes_need_token(client, method, url):
    assert getattr(client, method)(url).status_code == 401


def test_invalid_token_rejected(client):
    r = client.get("/api/history", headers={"Authorization": "Bearer garbage"})
    assert r.status_code == 401


# ---------------- assessment validation ----------------
@pytest.mark.parametrize("field,value", [
    ("sleep_hours", 30), ("sleep_hours", -1), ("sleep_quality", 0), ("sleep_quality", 11),
    ("stress_level", 11), ("physical_activity", -5), ("screen_time", 25),
    ("social_interaction", 15), ("water_intake", 50), ("age_group", "200+")])
def test_assessment_validation_rejects_bad_values(client, auth, valid_payload, field, value):
    valid_payload[field] = value
    assert client.post("/api/assessment", json=valid_payload, headers=auth).status_code == 422


def test_missing_required_field_rejected(client, auth, valid_payload):
    del valid_payload["mood_score"]
    assert client.post("/api/assessment", json=valid_payload, headers=auth).status_code == 422


def test_unknown_sensitive_fields_rejected(client, auth, valid_payload):
    valid_payload["diagnosis"] = "something"
    assert client.post("/api/assessment", json=valid_payload, headers=auth).status_code == 422


def test_optional_fields_can_be_skipped(client, auth, valid_payload):
    del valid_payload["age_group"], valid_payload["water_intake"]
    assert client.post("/api/assessment", json=valid_payload, headers=auth).status_code == 201


# ---------------- assessment flow ----------------
def test_predict_does_not_save(client, auth, valid_payload):
    r = client.post("/api/predict", json=valid_payload, headers=auth)
    assert r.status_code == 200 and r.json()["assessment_id"] is None
    assert client.get("/api/history", headers=auth).json()["total"] == 0


def test_create_history_get_and_delete(client, auth, valid_payload):
    r = client.post("/api/assessment", json=valid_payload, headers=auth)
    assert r.status_code == 201
    body = r.json()
    assert 0 <= body["score"] <= 100 and body["recommendations"] and body["disclaimer"]
    aid = body["assessment_id"]

    h = client.get("/api/history", headers=auth).json()
    assert h["total"] == 1 and h["items"][0]["id"] == aid
    assert client.get(f"/api/assessment/{aid}", headers=auth).status_code == 200
    assert client.get("/api/assessment/latest", headers=auth).json()["assessment_id"] == aid

    assert client.delete(f"/api/assessment/{aid}", headers=auth).status_code == 204
    assert client.get("/api/history", headers=auth).json()["total"] == 0
    assert client.delete(f"/api/assessment/{aid}", headers=auth).status_code == 404


def test_latest_404_when_empty(client, auth):
    assert client.get("/api/assessment/latest", headers=auth).status_code == 404


def test_users_cannot_access_each_others_data(client, auth, valid_payload):
    aid = client.post("/api/assessment", json=valid_payload, headers=auth).json()["assessment_id"]
    r = client.post("/api/register", json={"username": "mallory", "email": "m@example.com",
                                           "password": "Secret123"})
    other = {"Authorization": f"Bearer {r.json()['access_token']}"}
    assert client.get(f"/api/assessment/{aid}", headers=other).status_code == 404
    assert client.delete(f"/api/assessment/{aid}", headers=other).status_code == 404
    assert client.get("/api/history", headers=other).json()["total"] == 0


def test_recommendations_react_to_inputs(client, auth, valid_payload):
    valid_payload.update(stress_level=9, sleep_quality=2, sleep_hours=4, screen_time=11,
                         physical_activity=5, social_interaction=0)
    body = client.post("/api/assessment", json=valid_payload, headers=auth).json()
    areas = {r["area"] for r in body["recommendations"]}
    assert {"Sleep", "Stress", "Activity", "Screen time", "Social"} <= areas
    assert "support_message" in body and body["category"] == "Lower estimated wellness"


# ---------------- dashboard / analytics / model ----------------
def test_dashboard_empty_state(client, auth):
    d = client.get("/api/dashboard", headers=auth).json()
    assert d["total_assessments"] == 0 and d["latest"] is None and d["avg_sleep"] is None


def test_dashboard_and_analytics_use_real_data(client, auth, valid_payload):
    client.post("/api/assessment", json=valid_payload, headers=auth)
    valid_payload.update(sleep_hours=5, stress_level=9)
    client.post("/api/assessment", json=valid_payload, headers=auth)
    d = client.get("/api/dashboard", headers=auth).json()
    assert d["total_assessments"] == 2 and d["previous"] and d["change"] is not None
    assert d["avg_sleep"] == 6.0 and d["stress_label"] == "High"
    a = client.get("/api/analytics", headers=auth).json()
    assert a["count"] == 2 and len(a["sleep_vs_score"]) == 2 and a["feature_importance"]


def test_model_performance(client, auth):
    m = client.get("/api/model-performance", headers=auth).json()
    assert len(m["models"]) >= 4 and m["best_model"]
    assert all(k in m["models"][0] for k in ("mae", "rmse", "r2"))
    assert "Synthetic" in m["dataset"]


def test_delete_account_removes_everything(client, auth, valid_payload):
    client.post("/api/assessment", json=valid_payload, headers=auth)
    assert client.delete("/api/account", headers=auth).status_code == 204
    assert client.get("/api/me", headers=auth).status_code == 401


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}
