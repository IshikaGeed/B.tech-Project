
import os
import sys
import json
import time
from pathlib import Path

import pandas as pd
from dotenv import load_dotenv
from google import genai
from tensorflow.keras.models import load_model


# ==================================================
# 1. PROJECT PATHS
# ==================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

BACKEND_DIR = PROJECT_ROOT / "Backend"
SRC_DIR = BACKEND_DIR / "src"

OUTPUT_DIR = BACKEND_DIR / "outputs"
MODEL_DIR = OUTPUT_DIR / "models"
RESULTS_DIR = OUTPUT_DIR / "results"

ENV_PATH = PROJECT_ROOT / ".env"

MODEL_PATH = MODEL_DIR / "best_global_fl_model.keras"

IMPORTANCE_PATH = RESULTS_DIR / "shap_feature_importance.csv"
SHAP_SAMPLE_PATH = RESULTS_DIR / "shap_first_prediction.csv"

JSON_OUTPUT_PATH = RESULTS_DIR / "genai_explanation.json"
TXT_OUTPUT_PATH = RESULTS_DIR / "genai_explanation.txt"

RESULTS_DIR.mkdir(parents=True, exist_ok=True)


# ==================================================
# 2. LOAD GEMINI API KEY
# ==================================================

load_dotenv(ENV_PATH)

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise RuntimeError(
        f"GEMINI_API_KEY not found.\n"
        f"Please check your .env file at: {ENV_PATH}"
    )

client = genai.Client(api_key=API_KEY)

# This is the model that worked in your Gemini test.
MODEL_NAME = "gemini-3.5-flash-lite"


# ==================================================
# 3. VERIFY REQUIRED FILES
# ==================================================

required_files = [
    MODEL_PATH,
    IMPORTANCE_PATH,
    SHAP_SAMPLE_PATH,
]

for path in required_files:
    if not path.exists():
        raise FileNotFoundError(
            f"Required file not found: {path}"
        )


# ==================================================
# 4. LOAD TRAINED MODEL AND SHAP RESULTS
# ==================================================

print("Loading federated learning model...")

model = load_model(
    MODEL_PATH,
    compile=False
)

print("Loading SHAP results...")

importance_df = pd.read_csv(IMPORTANCE_PATH)
sample_shap_df = pd.read_csv(SHAP_SAMPLE_PATH)

required_importance_columns = {
    "feature",
    "mean_absolute_shap",
}

required_sample_columns = {
    "feature",
    "feature_value",
    "shap_value",
    "absolute_shap",
}

if not required_importance_columns.issubset(
    importance_df.columns
):
    raise ValueError(
        "shap_feature_importance.csv has unexpected columns."
    )

if not required_sample_columns.issubset(
    sample_shap_df.columns
):
    raise ValueError(
        "shap_first_prediction.csv has unexpected columns."
    )

if importance_df.empty or sample_shap_df.empty:
    raise ValueError("SHAP result files are empty.")

importance_df = importance_df.sort_values(
    "mean_absolute_shap",
    ascending=False
)

sample_shap_df = sample_shap_df.sort_values(
    "absolute_shap",
    ascending=False
)

print("Model and SHAP files loaded successfully.")


# ==================================================
# 5. LOAD PREPROCESSING FUNCTION
# ==================================================

# Add Backend/src to Python's import path.
# This fixes: ModuleNotFoundError: No module named 'Backend'

if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from data_preprocessing import prepare_data


# ==================================================
# 6. GET MODEL OUTPUT FOR THE EXPLAINED TEST SAMPLE
# ==================================================

print("Preparing test data...")

data = prepare_data()

X_test = data["X_test"]

if len(X_test) == 0:
    raise RuntimeError("No test samples found.")

if X_test.shape[1] != model.input_shape[-1]:
    raise ValueError(
        f"Input feature mismatch: dataset has "
        f"{X_test.shape[1]} features, but the model expects "
        f"{model.input_shape[-1]}."
    )

# The SHAP script explained the first test sample.
# Reusing the same deterministic split should align it
# with X_test[0], provided the dataset and preprocessing
# have not changed since SHAP was generated.

prediction_output = model.predict(
    X_test[:1],
    verbose=0
)

probability = float(prediction_output.reshape(-1)[0])

threshold = 0.5
predicted_class = int(probability >= threshold)

print(f"Model output probability: {probability:.4f}")
print(f"Predicted class: {predicted_class}")


# ==================================================
# 7. PREPARE DATA FOR GEMINI
# ==================================================

global_top_features = (
    importance_df
    .head(10)
    .to_dict(orient="records")
)

sample_top_features = (
    sample_shap_df
    .head(10)
    .to_dict(orient="records")
)

context = {
    "project_name": (
        "Cloud-Based Federated Learning Framework for "
        "Secure and Explainable Healthcare Analytics "
        "Using Generative AI"
    ),
    "model_type": (
        "Artificial Neural Network trained using simulated "
        "federated learning with FedAvg"
    ),
    "prediction_target": "HeartDisease",
    "model_output_probability": round(probability, 6),
    "predicted_class": predicted_class,
    "classification_threshold": threshold,
    "global_top_features": global_top_features,
    "individual_sample_shap_features": sample_top_features,
    "important_interpretation_notes": [
        (
            "The probability is the model output, not a "
            "clinically validated personal risk estimate."
        ),
        (
            "Class 1 corresponds to the positive HeartDisease "
            "target label in this project."
        ),
        (
            "Positive SHAP values push the model output higher "
            "relative to the explainer baseline; negative values "
            "push it lower."
        ),
        (
            "Numerical feature values may be standardized, and "
            "categorical features may be one-hot encoded."
        ),
        (
            "Processed values must not be presented as original "
            "clinical measurements."
        ),
        (
            "SHAP contributions describe model behaviour and "
            "do not prove medical causation."
        ),
        (
            "The project simulates federated clients locally; "
            "FedAvg alone does not guarantee privacy."
        ),
    ],
}


# ==================================================
# 8. CREATE THE GEMINI PROMPT
# ==================================================

prompt = f"""
You are an AI assistant explaining a healthcare machine-learning
research demonstration to a non-technical reader.

Use the supplied project data to explain the model output.
Do not invent patient information or unsupported clinical facts.

PROJECT DATA:
{json.dumps(context, indent=2, ensure_ascii=False)}

Write the explanation using these headings:

1. Model Prediction
Explain the model output probability and predicted class.
Do not describe this as a confirmed diagnosis.

2. Important Features for This Sample
Explain the largest supplied SHAP contributions.
Explain the direction of each contribution accurately.
Do not assume every feature with a large absolute SHAP value
increases the output; check the sign of the SHAP value.

3. Overall Important Features
Summarize the global feature importance separately from
the explanation for the individual sample.

4. How to Interpret the Results
Explain that numerical values may be standardized and
categorical values may be encoded.

5. Limitations
Explain that the model is a research demonstration, not a
clinically validated diagnostic tool. SHAP values do not prove
causation, and model probability is not necessarily a calibrated
medical risk estimate.

Rules:
- Use simple English.
- Base factual statements on the supplied data.
- Do not invent original cholesterol or blood pressure values.
- Do not give a medical diagnosis or treatment recommendation.
- Do not claim that federated learning guarantees privacy.
- Clearly distinguish global feature importance from
  individual-sample SHAP contributions.
"""


# ==================================================
# 9. CALL GEMINI WITH RETRIES
# ==================================================

print("\nGenerating explanation using Gemini...")

explanation = None

for attempt in range(1, 4):

    try:
        print(
            f"Gemini request: attempt {attempt}/3"
        )

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
        )

        if not response.text or not response.text.strip():
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        explanation = response.text.strip()
        break

    except Exception as exc:

        error_message = str(exc)

        temporary_error = any(
            marker in error_message.upper()
            for marker in [
                "503",
                "UNAVAILABLE",
                "429",
                "RESOURCE_EXHAUSTED",
                "500",
                "INTERNAL",
            ]
        )

        if temporary_error and attempt < 3:

            wait_seconds = attempt * 10

            print(
                f"Temporary Gemini API issue. "
                f"Retrying in {wait_seconds} seconds..."
            )

            time.sleep(wait_seconds)

        else:
            raise RuntimeError(
                "Gemini explanation generation failed: "
                f"{error_message}"
            ) from exc


# ==================================================
# 10. SAVE EXPLANATION
# ==================================================

if not explanation:
    raise RuntimeError(
        "No explanation was generated."
    )

result = {
    "model_name": MODEL_NAME,
    "model_output_probability": round(probability, 6),
    "predicted_class": predicted_class,
    "classification_threshold": threshold,
    "global_top_features": global_top_features,
    "individual_sample_shap_features": sample_top_features,
    "generated_explanation": explanation,
    "disclaimer": (
        "Research demonstration only. This output is not "
        "a medical diagnosis or a clinically validated risk estimate."
    ),
}

with open(
    JSON_OUTPUT_PATH,
    "w",
    encoding="utf-8"
) as file:
    json.dump(
        result,
        file,
        indent=2,
        ensure_ascii=False
    )

with open(
    TXT_OUTPUT_PATH,
    "w",
    encoding="utf-8"
) as file:
    file.write(explanation)
    file.write("\n\n")
    file.write(result["disclaimer"])


# ==================================================
# 11. DISPLAY FINAL RESULT
# ==================================================

print("\n" + "=" * 60)
print("GEMINI EXPLANATION GENERATED SUCCESSFULLY")
print("=" * 60)

print(f"\nModel probability: {probability:.4f}")
print(f"Predicted class: {predicted_class}")

print("\nGenerated explanation:\n")
print(explanation)

print("\n" + "-" * 60)
print("Saved output files:")
print(JSON_OUTPUT_PATH)
print(TXT_OUTPUT_PATH)
print("-" * 60)
