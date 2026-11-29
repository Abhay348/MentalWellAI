"""Train, compare and save the best model.  Run from backend/:  python -m ml.train"""
import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from ml.evaluate import plot_feature_importance, plot_model_comparison, regression_metrics
from ml.generate_dataset import OUT as DATA_PATH, generate
from ml.preprocessing import FEATURES, NUMERIC_FEATURES, TARGET, build_preprocessor

SAVE_DIR = Path(__file__).resolve().parent / "saved_models"
SEED = 42


def get_models() -> dict:
    models = {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(max_depth=8, min_samples_leaf=10, random_state=SEED),
        "Random Forest": RandomForestRegressor(n_estimators=200, min_samples_leaf=5,
                                               n_jobs=-1, random_state=SEED),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=200, max_depth=3,
                                                       learning_rate=0.05, random_state=SEED),
    }
    try:  # XGBoost is optional
        from xgboost import XGBRegressor
        models["XGBoost"] = XGBRegressor(n_estimators=300, max_depth=3, learning_rate=0.05,
                                         random_state=SEED, verbosity=0)
    except ImportError:
        print("XGBoost not installed - skipping.")
    return models


def main():
    SAVE_DIR.mkdir(exist_ok=True)
    if not DATA_PATH.exists():
        DATA_PATH.parent.mkdir(exist_ok=True)
        generate().to_csv(DATA_PATH, index=False)
    df = pd.read_csv(DATA_PATH)

    X, y = df[FEATURES], df[TARGET]
    # Split BEFORE any fitting so test data never influences preprocessing
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

    results, fitted = {}, {}
    for name, model in get_models().items():
        pipe = Pipeline([("prep", build_preprocessor()), ("model", model)])
        cv_rmse = -cross_val_score(pipe, X_train, y_train, cv=5,
                                   scoring="neg_root_mean_squared_error").mean()
        pipe.fit(X_train, y_train)
        test = regression_metrics(y_test, pipe.predict(X_test))
        results[name] = {"cv_rmse": float(cv_rmse), "test": test}
        fitted[name] = pipe
        print(f"{name:20s} CV-RMSE={cv_rmse:6.3f}  MAE={test['mae']:.3f}  "
              f"RMSE={test['rmse']:.3f}  R2={test['r2']:.4f}")

    # Select by cross-validated RMSE on training data (not by peeking at the test set)
    best_name = min(results, key=lambda n: results[n]["cv_rmse"])
    best = fitted[best_name]
    print(f"\nBest model: {best_name}")

    perm = permutation_importance(best, X_test, y_test, n_repeats=10,
                                  random_state=SEED, scoring="r2")
    importances = {f: float(v) for f, v in zip(FEATURES, perm.importances_mean)}

    joblib.dump({"pipeline": best, "model_name": best_name, "features": FEATURES,
                 "residual_std": results[best_name]["test"]["rmse"],
                 "baselines": {c: float(X_train[c].median()) for c in NUMERIC_FEATURES},
                 "trained_on": "synthetic data"}, SAVE_DIR / "best_model.joblib")
    (SAVE_DIR / "metrics.json").write_text(json.dumps(
        {"best_model": best_name, "results": results, "feature_importance": importances,
         "dataset": "synthetic", "n_rows": int(len(df))}, indent=2))
    plot_model_comparison(results, SAVE_DIR / "model_comparison.png")
    plot_feature_importance(importances, SAVE_DIR / "feature_importance.png")
    print(f"Saved model, metrics and plots to {SAVE_DIR}")


if __name__ == "__main__":
    main()
