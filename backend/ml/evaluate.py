"""Metrics and plots."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


def regression_metrics(y_true, y_pred) -> dict:
    mse = mean_squared_error(y_true, y_pred)
    return {"mae": float(mean_absolute_error(y_true, y_pred)), "mse": float(mse),
            "rmse": float(np.sqrt(mse)), "r2": float(r2_score(y_true, y_pred))}


def plot_model_comparison(results: dict, path):
    names = list(results)
    rmse = [results[n]["test"]["rmse"] for n in names]
    plt.figure(figsize=(8, 4))
    sns.barplot(x=names, y=rmse, color="#7c3aed")
    plt.ylabel("Test RMSE (lower is better)")
    plt.xticks(rotation=20)
    plt.title("Model comparison (synthetic data)")
    plt.tight_layout(); plt.savefig(path, dpi=150); plt.close()


def plot_feature_importance(importances: dict, path):
    items = sorted(importances.items(), key=lambda x: x[1])
    plt.figure(figsize=(8, 5))
    plt.barh([k for k, _ in items], [v for _, v in items], color="#14b8a6")
    plt.xlabel("Permutation importance (drop in R²)")
    plt.title("Feature importance")
    plt.tight_layout(); plt.savefig(path, dpi=150); plt.close()
