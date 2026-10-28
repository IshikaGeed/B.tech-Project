import sys
from pathlib import Path
import pytest
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from services.ml_service import ml_service
from services.explainability_service import explainability_service


def test_ml_service_artifacts_loaded():
    assert ml_service.preprocessor is not None
    assert ml_service.model is not None
    assert len(ml_service.feature_names) == 20
    assert ml_service.model.input_shape[-1] == 20


def test_ml_service_prediction():
    sample = {
        "age": 45,
        "sex": "F",
        "chest_pain_type": "ATA",
        "resting_bp": 130.0,
        "cholesterol": 237.0,
        "fasting_bs": 0,
        "resting_ecg": "Normal",
        "max_hr": 170.0,
        "exercise_angina": "N",
        "oldpeak": 0.0,
        "st_slope": "Up",
    }
    result = ml_service.predict(sample)
    assert result["predicted_class"] in (0, 1)
    assert 0.0 <= result["prediction_probability"] <= 1.0
    assert result["model_version"] == "v1.0-round14-best"
    assert result["processed_vector"].shape == (1, 20)


def test_explainability_service():
    sample = {
        "age": 45,
        "sex": "F",
        "chest_pain_type": "ATA",
        "resting_bp": 130.0,
        "cholesterol": 237.0,
        "fasting_bs": 0,
        "resting_ecg": "Normal",
        "max_hr": 170.0,
        "exercise_angina": "N",
        "oldpeak": 0.0,
        "st_slope": "Up",
    }
    pred = ml_service.predict(sample)
    shap_features, duration = explainability_service.explain_instance(
        pred["processed_vector"],
        nsamples=40,
        top_k=5,
    )
    assert len(shap_features) == 5
    assert duration < 5.0  # Must complete in under 5 seconds
    for feat in shap_features:
        assert "feature" in feat
        assert "shap_value" in feat
        assert feat["direction"] in ("increases_risk", "decreases_risk", "neutral")
