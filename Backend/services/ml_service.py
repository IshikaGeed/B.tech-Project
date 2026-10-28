import os
import joblib
import numpy as np
import pandas as pd
import tensorflow as tf
from typing import Dict, Any, Tuple
from core.config import settings

# Disable GPU warning on native Windows
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"


class MLService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MLService, cls).__new__(cls)
            cls._instance._preprocessor = None
            cls._instance._model = None
            cls._instance._feature_names = None
            cls._instance._model_version = "v1.0-round14-best"
        return cls._instance

    @property
    def preprocessor(self):
        if self._preprocessor is None:
            if not settings.ROOT_PREPROCESSOR_PATH.exists():
                raise FileNotFoundError(
                    f"Preprocessor artifact not found at: {settings.ROOT_PREPROCESSOR_PATH}"
                )
            self._preprocessor = joblib.load(settings.ROOT_PREPROCESSOR_PATH)
            self._feature_names = list(self._preprocessor.get_feature_names_out())
        return self._preprocessor

    @property
    def model(self):
        if self._model is None:
            if not settings.BEST_MODEL_PATH.exists():
                raise FileNotFoundError(
                    f"Model checkpoint not found at: {settings.BEST_MODEL_PATH}"
                )
            # Load with compile=False for faster inference without optimizer reconstruction
            self._model = tf.keras.models.load_model(
                settings.BEST_MODEL_PATH,
                compile=False
            )
        return self._model

    @property
    def feature_names(self):
        if self._feature_names is None:
            _ = self.preprocessor
        return self._feature_names

    @property
    def model_version(self) -> str:
        return self._model_version

    def transform_clinical_dict(self, clinical_data: Dict[str, Any]) -> Tuple[pd.DataFrame, np.ndarray]:
        """
        Maps dictionary with snake_case keys into original column names
        and applies the fitted ColumnTransformer.
        """
        raw_df = pd.DataFrame([{
            "Age": int(clinical_data["age"]),
            "Sex": str(clinical_data["sex"]),
            "ChestPainType": str(clinical_data["chest_pain_type"]),
            "RestingBP": float(clinical_data["resting_bp"]),
            "Cholesterol": float(clinical_data["cholesterol"]),
            "FastingBS": int(clinical_data["fasting_bs"]),
            "RestingECG": str(clinical_data["resting_ecg"]),
            "MaxHR": float(clinical_data["max_hr"]),
            "ExerciseAngina": str(clinical_data["exercise_angina"]),
            "Oldpeak": float(clinical_data["oldpeak"]),
            "ST_Slope": str(clinical_data["st_slope"]),
        }])

        processed_features = self.preprocessor.transform(raw_df)
        return raw_df, np.asarray(processed_features, dtype=np.float32)

    def predict(self, clinical_data: Dict[str, Any], threshold: float = 0.5) -> Dict[str, Any]:
        """
        Runs complete inference pipeline for a single patient record.
        """
        raw_df, processed_vector = self.transform_clinical_dict(clinical_data)

        # Model output probability
        raw_preds = self.model.predict(processed_vector, verbose=0)
        prob = float(raw_preds.reshape(-1)[0])
        predicted_class = int(prob >= threshold)
        risk_label = "Elevated Risk" if predicted_class == 1 else "Low Risk"

        return {
            "predicted_class": predicted_class,
            "prediction_probability": round(prob, 6),
            "risk_label": risk_label,
            "model_version": self.model_version,
            "threshold": threshold,
            "raw_dataframe": raw_df,
            "processed_vector": processed_vector,
            "feature_names": self.feature_names,
        }


ml_service = MLService()
