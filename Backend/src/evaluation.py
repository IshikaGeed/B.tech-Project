
from pathlib import Path
import json

import numpy as np
import pandas as pd
import tensorflow as tf

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report,
)

from data_preprocessing import prepare_data


PROJECT_ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = PROJECT_ROOT / "outputs"
MODEL_PATH = OUTPUT_DIR / "models" / "best_global_fl_model.keras"
RESULTS_DIR = OUTPUT_DIR / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Best model not found: {MODEL_PATH}"
        )

    data = prepare_data()

    X_test = np.asarray(data["X_test"], dtype=np.float32)
    y_test = np.asarray(data["y_test"], dtype=int).reshape(-1)

    model = tf.keras.models.load_model(MODEL_PATH)

    probabilities = model.predict(X_test, verbose=0).reshape(-1)

    # Default threshold for initial evaluation.
    # We can later tune it using validation data only.
    threshold = 0.5
    predictions = (probabilities >= threshold).astype(int)

    results = {
        "model": "FedAvg + ANN",
        "checkpoint": str(MODEL_PATH),
        "threshold": threshold,
        "accuracy": float(accuracy_score(y_test, predictions)),
        "precision": float(
            precision_score(y_test, predictions, zero_division=0)
        ),
        "recall": float(
            recall_score(y_test, predictions, zero_division=0)
        ),
        "f1_score": float(
            f1_score(y_test, predictions, zero_division=0)
        ),
        "roc_auc": float(roc_auc_score(y_test, probabilities)),
        "confusion_matrix": confusion_matrix(
            y_test, predictions
        ).tolist(),
        "test_samples": int(len(y_test)),
    }

    with open(
        RESULTS_DIR / "fl_test_metrics.json",
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(results, file, indent=4)

    print("\n===== FEDERATED ANN: TEST RESULTS =====")
    print(f"Test samples: {results['test_samples']}")
    print(f"Threshold:    {threshold:.2f}")
    print(f"Accuracy:     {results['accuracy']:.4f}")
    print(f"Precision:    {results['precision']:.4f}")
    print(f"Recall:       {results['recall']:.4f}")
    print(f"F1-score:     {results['f1_score']:.4f}")
    print(f"ROC-AUC:      {results['roc_auc']:.4f}")
    print("\nConfusion matrix:")
    print(np.array(results["confusion_matrix"]))
    print("\nClassification report:")
    print(classification_report(
        y_test, predictions, zero_division=0
    ))
    print(f"\nMetrics saved to: {RESULTS_DIR / 'fl_test_metrics.json'}")


if __name__ == "__main__":
    main()
