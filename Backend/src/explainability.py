
from pathlib import Path
import json
import warnings

import joblib
import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import shap
import tensorflow as tf

from data_preprocessing import prepare_data


# Project root: B.tech Project/
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# The trained model is saved inside Backend/outputs/
BACKEND_OUTPUT_DIR = PROJECT_ROOT / "Backend" / "outputs"
MODEL_DIR = BACKEND_OUTPUT_DIR / "models"

# The existing preprocessor is in project-root outputs/models/
ROOT_OUTPUT_DIR = PROJECT_ROOT / "outputs"
PREPROCESSOR_PATH = ROOT_OUTPUT_DIR / "models" / "fl_preprocessor.joblib"

MODEL_PATH = MODEL_DIR / "best_global_fl_model.keras"
RESULTS_DIR = BACKEND_OUTPUT_DIR / "results"
GRAPHS_DIR = BACKEND_OUTPUT_DIR / "graphs"

RESULTS_DIR.mkdir(parents=True, exist_ok=True)
GRAPHS_DIR.mkdir(parents=True, exist_ok=True)


def main():
    np.random.seed(42)
    warnings.filterwarnings("ignore", category=UserWarning)

    # 1. Verify files
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found: {MODEL_PATH}"
        )

    if not PREPROCESSOR_PATH.exists():
        raise FileNotFoundError(
            f"Preprocessor not found: {PREPROCESSOR_PATH}"
        )

    # 2. Load the trained global ANN model
    print("Loading trained ANN + FedAvg model...")
    model = tf.keras.models.load_model(MODEL_PATH)

    # 3. Load the fitted preprocessor
    print("Loading fitted preprocessor...")
    preprocessor = joblib.load(PREPROCESSOR_PATH)

    # 4. Obtain the same deterministic data split
    print("Preparing data...")
    data = prepare_data()

    X_train = np.asarray(data["X_train"], dtype=np.float32)
    X_test = np.asarray(data["X_test"], dtype=np.float32)
    y_test = np.asarray(data["y_test"]).reshape(-1)

    feature_names = list(preprocessor.get_feature_names_out())

    if X_train.shape[1] != model.input_shape[-1]:
        raise ValueError(
            "Input feature count does not match the saved model. "
            f"Data has {X_train.shape[1]} features; "
            f"model expects {model.input_shape[-1]}."
        )

    if len(feature_names) != X_train.shape[1]:
        raise ValueError(
            "Feature names do not match the processed data. "
            "Check that the preprocessor was fitted on the same "
            "training split as the saved model."
        )

    print("Processed features:", len(feature_names))
    print("Test samples:", len(X_test))

    # 5. Select small reproducible samples for SHAP
    rng = np.random.default_rng(42)

    background_indices = rng.choice(
        len(X_train),
        size=min(30, len(X_train)),
        replace=False,
    )
    background = X_train[background_indices]

    explain_count = min(30, len(X_test))
    X_explain = X_test[:explain_count]
    y_explain = y_test[:explain_count]

    def predict_probability(values):
        values = np.asarray(values, dtype=np.float32)
        predictions = model.predict(values, verbose=0)
        return predictions.reshape(-1)

    # 6. Calculate SHAP values
    print(
        "Calculating SHAP values. "
        "This may take several minutes..."
    )

    explainer = shap.KernelExplainer(
        predict_probability,
        background,
    )

    shap_values = explainer.shap_values(
        X_explain,
        nsamples=100,
    )

    if isinstance(shap_values, list):
        shap_values = shap_values[0]

    shap_values = np.asarray(shap_values)

    if shap_values.ndim == 3:
        shap_values = shap_values[:, :, 0]

    if shap_values.shape != X_explain.shape:
        raise ValueError(
            f"Unexpected SHAP shape: {shap_values.shape}; "
            f"expected {X_explain.shape}."
        )

    # 7. Create feature importance table
    feature_df = pd.DataFrame(
        X_explain,
        columns=feature_names,
    )

    importance_df = pd.DataFrame({
        "feature": feature_names,
        "mean_absolute_shap": np.mean(
            np.abs(shap_values),
            axis=0,
        ),
    }).sort_values(
        "mean_absolute_shap",
        ascending=False,
    )

    importance_path = RESULTS_DIR / "shap_feature_importance.csv"
    importance_df.to_csv(importance_path, index=False)

    # 8. Graph 1: Global SHAP feature importance
    top_features = importance_df.head(15).sort_values(
        "mean_absolute_shap"
    )

    plt.figure(figsize=(10, 7))
    plt.barh(
        top_features["feature"],
        top_features["mean_absolute_shap"],
    )
    plt.xlabel("Mean absolute SHAP value")
    plt.ylabel("Processed feature")
    plt.title("SHAP Feature Importance — ANN + FedAvg")
    plt.tight_layout()
    plt.savefig(
        GRAPHS_DIR / "shap_feature_importance.png",
        dpi=300,
        bbox_inches="tight",
    )
    plt.close()

    # 9. Graph 2: SHAP summary plot
    shap.summary_plot(
        shap_values,
        feature_df,
        show=False,
        max_display=15,
    )
    plt.title("SHAP Summary — ANN + FedAvg")
    plt.tight_layout()
    plt.savefig(
        GRAPHS_DIR / "shap_summary.png",
        dpi=300,
        bbox_inches="tight",
    )
    plt.close()

    # 10. Graph 3: Local explanation for first test sample
    local_df = pd.DataFrame({
        "feature": feature_names,
        "feature_value": X_explain[0],
        "shap_value": shap_values[0],
    })
    local_df["absolute_shap"] = local_df["shap_value"].abs()
    local_df = local_df.sort_values(
        "absolute_shap",
        ascending=False,
    )

    local_df.to_csv(
        RESULTS_DIR / "shap_first_prediction.csv",
        index=False,
    )

    local_top = local_df.head(12).sort_values("shap_value")

    plt.figure(figsize=(10, 6))
    plt.barh(
        local_top["feature"],
        local_top["shap_value"],
    )
    plt.axvline(0, linewidth=1)
    plt.xlabel("SHAP value (effect on model output)")
    plt.title("Local SHAP Explanation — First Test Sample")
    plt.tight_layout()
    plt.savefig(
        GRAPHS_DIR / "shap_local_explanation.png",
        dpi=300,
        bbox_inches="tight",
    )
    plt.close()

    # 11. Save model predictions and SHAP summary
    probabilities = predict_probability(X_explain)

    result = {
        "model": "ANN + FedAvg",
        "explainer": "SHAP KernelExplainer",
        "explained_test_samples": int(explain_count),
        "background_samples": int(len(background)),
        "output_interpretation": (
            "SHAP values explain contributions to the model's "
            "predicted probability output. They do not establish "
            "medical causation."
        ),
        "predictions": [
            {
                "test_sample": int(i),
                "actual_label": int(y_explain[i]),
                "predicted_probability": float(probabilities[i]),
                "predicted_label": int(probabilities[i] >= 0.5),
            }
            for i in range(explain_count)
        ],
        "top_features": [
            {
                "feature": str(row["feature"]),
                "mean_absolute_shap": float(
                    row["mean_absolute_shap"]
                ),
            }
            for _, row in importance_df.head(15).iterrows()
        ],
    }

    with open(
        RESULTS_DIR / "shap_results.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(result, file, indent=4)

    print("\nSHAP explainability completed successfully!")
    print("Feature importance CSV:", importance_path)
    print("SHAP results JSON:", RESULTS_DIR / "shap_results.json")
    print("Graphs saved in:", GRAPHS_DIR)
    print("\nTop 10 processed features:")
    print(importance_df.head(10).to_string(index=False))


if __name__ == "__main__":
    main()
