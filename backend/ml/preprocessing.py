"""Feature definitions and the preprocessing step shared by training and prediction."""
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

TARGET = "wellness_score"
CATEGORICAL_FEATURES = ["age_group"]
NUMERIC_FEATURES = [
    "sleep_hours", "sleep_quality", "physical_activity", "screen_time",
    "stress_level", "workload", "social_interaction", "work_life_balance",
    "mood_score", "relaxation_frequency", "water_intake",
]
FEATURES = CATEGORICAL_FEATURES + NUMERIC_FEATURES
AGE_GROUPS = ["Under 18", "18-24", "25-34", "35-44", "45+"]

FEATURE_LABELS = {
    "age_group": "Age group", "sleep_hours": "Sleep duration", "sleep_quality": "Sleep quality",
    "physical_activity": "Physical activity", "screen_time": "Screen time",
    "stress_level": "Perceived stress", "workload": "Work/study pressure",
    "social_interaction": "Social interaction", "work_life_balance": "Work-life balance",
    "mood_score": "Self-reported mood", "relaxation_frequency": "Relaxation activities",
    "water_intake": "Water intake",
}


def build_preprocessor() -> ColumnTransformer:
    """Impute + scale numerics, impute + one-hot encode categoricals.
    Used inside a Pipeline so it is fit on training data only (no leakage)."""
    numeric = Pipeline([("imputer", SimpleImputer(strategy="median")),
                        ("scaler", StandardScaler())])
    categorical = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
                            ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    return ColumnTransformer([("num", numeric, NUMERIC_FEATURES),
                              ("cat", categorical, CATEGORICAL_FEATURES)])
