# Database schema

```
users 1 ───< assessments        model_metrics (stand-alone, seeded from ml/saved_models/metrics.json)
```

## users
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| username | VARCHAR(30) UNIQUE | letters, digits, underscore |
| email | VARCHAR(255) UNIQUE | stored lower-case |
| password_hash | VARCHAR(255) | bcrypt hash, never plain text |
| created_at | DATETIME | default now |

## assessments
FK `user_id -> users.id ON DELETE CASCADE`. Columns: age_group (optional), sleep_hours, sleep_quality, physical_activity (min/day),
screen_time (h/day), stress_level, workload, social_interaction (per week), work_life_balance, mood_score, relaxation_frequency (per week),
water_intake (optional, L/day), predicted_score, score_category, range_low, range_high, created_at.
`CHECK` constraints enforce the same ranges as the API (e.g. `stress_level BETWEEN 1 AND 10`).

## model_metrics
id, model_name, mae, rmse, r2_score, is_best, created_at.

All access goes through the SQLAlchemy ORM (parameterized queries). Ownership is always checked, so one user can never read or delete another user's rows.
Full DDL: `docs/schema.sql`.
