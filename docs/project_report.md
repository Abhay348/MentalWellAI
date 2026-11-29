# MentalWell AI - Project Report

## 1. Abstract
MentalWell AI is an educational web application that estimates a 0-100 wellness score from lifestyle indicators (sleep, activity, screen time,
stress, workload, social contact, balance, mood, relaxation, hydration). It combines a scikit-learn regression pipeline, a FastAPI + MySQL backend,
and a React dashboard. It is **not** a diagnostic tool.

## 2. Objectives
Collect minimal lifestyle data; predict a score; explain it; give supportive non-medical suggestions; show history and analytics; protect privacy.

## 3. Ethical positioning
- No diagnosis of any condition; every page shows the disclaimer and a support message.
- Training data is synthetic and labelled as such; results are not clinically validated.
- Score bands (0-39, 40-59, 60-79, 80-100) are application-defined, not clinical categories.
- No names, diagnoses or medication data are collected. Users can delete assessments or their whole account.

## 4. Methodology
1. **Data**: 5000 synthetic rows from a documented formula + Gaussian noise (sd 4); 20 % of age_group and 25 % of water_intake missing.
2. **Preprocessing**: ColumnTransformer - numeric: median impute + StandardScaler; categorical: most-frequent impute + one-hot (unknown ignored).
3. **Leakage control**: 80/20 split before any fitting; preprocessing lives inside the Pipeline; model selection uses 5-fold CV on the training split only.
4. **Models**: Linear Regression, Decision Tree (depth 8), Random Forest (200 trees), Gradient Boosting (200 stages), XGBoost (optional).
5. **Metrics**: MAE, MSE, RMSE, R² on the held-out test set.
6. **Explainability**: permutation importance (global) and per-prediction what-if impacts versus training medians (local).
7. **Uncertainty**: +/- 1.96 x test RMSE, labelled as an approximation valid only for the synthetic data.

## 5. Results (example run without XGBoost; your numbers may differ slightly)
| Model | MAE | RMSE | R² | CV-RMSE |
|---|---|---|---|---|
| Linear Regression | 3.47 | 4.38 | 0.910 | 4.44 |
| Gradient Boosting | 3.73 | 4.61 | 0.900 | 4.76 |
| Random Forest | 4.66 | 5.80 | 0.841 | 5.91 |
| Decision Tree | 6.45 | 8.04 | 0.695 | 8.25 |

Linear Regression wins because the synthetic target is built from a mostly linear rule. Top features: stress level, mood, sleep quality,
work-life balance, physical activity. This demonstrates that the pipeline works, **not** real-world predictive power.

## 6. System design
See README (architecture), `database_schema.md` and `api_documentation.md`.

## 7. Security
bcrypt hashing; JWT (HS256) with expiry; ORM (parameterized) queries; Pydantic validation + DB CHECK constraints; ownership checks on every row;
CORS restricted to the configured frontend origin; unknown request fields rejected.

## 8. Testing
Pytest: ML (dataset, preprocessing, bands, prediction, explanation), API (auth, validation, ownership, CRUD, dashboard, analytics, delete account),
database (hashed passwords, cascade). Vitest: form validation, score helpers, empty/error states.

## 9. Limitations and future work
See README. Main limitation: synthetic data. Future work: real consented data with expert validation, cookie-based auth, rate limiting, SHAP.
