
from pathlib import Path
import json

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = PROJECT_ROOT / "Backend" / "Data" / "raw" / "heart.csv"
OUTPUT_DIR = PROJECT_ROOT / "outputs"
MODEL_DIR = OUTPUT_DIR / "models"
RESULTS_DIR = OUTPUT_DIR / "results"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

TARGET = "HeartDisease"

NUMERICAL_FEATURES = [
    "Age", "RestingBP", "Cholesterol",
    "FastingBS", "MaxHR", "Oldpeak"
]

CATEGORICAL_FEATURES = [
    "Sex", "ChestPainType", "RestingECG",
    "ExerciseAngina", "ST_Slope"
]

FEATURES = NUMERICAL_FEATURES + CATEGORICAL_FEATURES


def load_and_validate_data():
    df = pd.read_csv(DATA_PATH)

    if df.shape[1] != 12:
        raise ValueError(f"Expected 12 columns, found {df.shape[1]}")

    if df[TARGET].isna().any():
        raise ValueError("Target column contains missing values.")

    if not set(df[TARGET].unique()).issubset({0, 1}):
        raise ValueError("HeartDisease must contain only 0 and 1.")

    return df


def build_preprocessor():
    numerical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(
            handle_unknown="ignore",
            sparse_output=False
        )),
    ])

    return ColumnTransformer([
        ("num", numerical_pipeline, NUMERICAL_FEATURES),
        ("cat", categorical_pipeline, CATEGORICAL_FEATURES),
    ])


def prepare_data():
    df = load_and_validate_data()

    X = df[FEATURES].copy()
    y = df[TARGET].astype("int32").copy()

    # Keep the test set separate.
    X_train_full, X_test, y_train_full, y_test = train_test_split(
        X, y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    # Create validation data from the training partition.
    X_train, X_val, y_train, y_val = train_test_split(
        X_train_full, y_train_full,
        test_size=0.15,
        random_state=42,
        stratify=y_train_full
    )

    # Fit preprocessing ONLY on training data.
    preprocessor = build_preprocessor()
    X_train_processed = preprocessor.fit_transform(X_train)
    X_val_processed = preprocessor.transform(X_val)
    X_test_processed = preprocessor.transform(X_test)

    joblib.dump(
        preprocessor,
        MODEL_DIR / "fl_preprocessor.joblib"
    )

    config = {
        "dataset_rows": int(len(df)),
        "original_features": FEATURES,
        "target": TARGET,
        "train_rows": int(len(X_train)),
        "validation_rows": int(len(X_val)),
        "test_rows": int(len(X_test)),
        "processed_features": preprocessor.get_feature_names_out().tolist(),
        "processed_feature_count": int(X_train_processed.shape[1]),
        "random_state": 42
    }

    with open(RESULTS_DIR / "preprocessing_config.json", "w") as f:
        json.dump(config, f, indent=4)

    print("Preprocessing completed successfully!")
    print("Dataset shape:", df.shape)
    print("Training shape:", X_train_processed.shape)
    print("Validation shape:", X_val_processed.shape)
    print("Test shape:", X_test_processed.shape)
    print("Processed features:", X_train_processed.shape[1])
    print("Preprocessor saved:", MODEL_DIR / "fl_preprocessor.joblib")
    print("Configuration saved:", RESULTS_DIR / "preprocessing_config.json")

    return {
        "X_train": X_train_processed,
        "y_train": y_train.to_numpy(),
        "X_val": X_val_processed,
        "y_val": y_val.to_numpy(),
        "X_test": X_test_processed,
        "y_test": y_test.to_numpy(),
        "preprocessor": preprocessor,
        "X_train_original": X_train,
        "X_val_original": X_val,
        "X_test_original": X_test,
    }


if __name__ == "__main__":
    prepare_data()
