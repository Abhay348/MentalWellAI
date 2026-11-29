# API documentation
Base URL `http://127.0.0.1:8000`. JSON in/out. Protected routes need `Authorization: Bearer <token>`.
Errors: `{"detail": "message"}` (422 returns a list of field errors).

| Status | Meaning |
|---|---|
| 200/201/204 | success / created / deleted |
| 401 | missing/invalid token or wrong credentials |
| 404 | not found (also used when the row belongs to someone else) |
| 409 | duplicate username/email |
| 422 | validation error |
| 503 | model not trained yet (`python -m ml.train`) |

## Auth
**POST /api/register** `{ "username": "alice_1", "email": "a@x.com", "password": "Secret123" }` -> 201 `{access_token, token_type, user}`
Rules: username 3-30 of `[A-Za-z0-9_]`; password 8-72 chars mixing letters and digits/symbols.
**POST /api/login** `{ "email", "password" }` -> 200 same shape. **GET /api/me** -> current user.
**DELETE /api/account** -> 204, removes the user and all assessments.

## Assessment (body for /api/predict and /api/assessment)
```json
{ "age_group": "25-34", "sleep_hours": 7, "sleep_quality": 7, "physical_activity": 40, "screen_time": 5,
  "stress_level": 4, "workload": 5, "social_interaction": 6, "work_life_balance": 7, "mood_score": 7,
  "relaxation_frequency": 3, "water_intake": 2.0 }
```
`age_group` and `water_intake` are optional (null/omitted). Ranges: sleep_hours 0-24, 1-10 scales, activity 0-600, screen 0-24,
social 0-14, relaxation 0-14, water 0-10. Unknown fields are rejected.

Response: `score, category, range_low, range_high, model_name, factors[], top_positive_factors[], top_negative_factors[], positives[], attention[], recommendations[], support_message, disclaimer, assessment_id, created_at`.

| Endpoint | Description |
|---|---|
| POST /api/predict | preview only, nothing stored (assessment_id null) |
| POST /api/assessment | 201, predict + save |
| GET /api/assessment/latest, /api/assessment/{id} | full result for a saved assessment |
| GET /api/history?limit&offset | `{total, items[]}` newest first |
| DELETE /api/assessment/{id} | 204 |
| DELETE /api/assessments | 204, delete all of the user's assessments |

## Insights
- **GET /api/dashboard**: latest, previous, change, avg_sleep, avg_activity, avg_stress, stress_label, trend, recent.
- **GET /api/analytics**: trend, sleep_vs_score, stress_vs_score, activity_vs_score, feature_importance.
- **GET /api/model-performance**: models[{model_name, mae, rmse, r2, is_best}], best_model, feature_importance, dataset, disclaimer.
