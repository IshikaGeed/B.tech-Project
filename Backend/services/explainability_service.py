import time
import warnings
import numpy as np
import pandas as pd
import shap
from typing import List, Dict, Any, Tuple
from services.ml_service import ml_service
from core.config import settings

warnings.filterwarnings("ignore", category=UserWarning)


class ExplainabilityService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ExplainabilityService, cls).__new__(cls)
            cls._instance._explainer = None
            cls._instance._background = None
        return cls._instance

    def _get_background(self) -> np.ndarray:
        if self._background is None:
            # Load raw data and transform through preprocessor
            if not settings.RAW_DATA_PATH.exists():
                raise FileNotFoundError(f"Raw dataset not found at {settings.RAW_DATA_PATH}")

            df = pd.read_csv(settings.RAW_DATA_PATH)
            # Use deterministic 20 samples for responsive background baseline
            rng = np.random.default_rng(42)
            sample_df = df.sample(n=20, random_state=42)
            processed_bg = ml_service.preprocessor.transform(sample_df)
            self._background = np.asarray(processed_bg, dtype=np.float32)

        return self._background

    @property
    def explainer(self) -> shap.KernelExplainer:
        if self._explainer is None:
            background = self._get_background()

            def predict_fn(values):
                val_arr = np.asarray(values, dtype=np.float32)
                preds = ml_service.model.predict(val_arr, verbose=0)
                return preds.reshape(-1)

            # Initialize KernelExplainer with the 20-sample background
            self._explainer = shap.KernelExplainer(predict_fn, background)

        return self._explainer

    def explain_instance(
        self,
        processed_vector: np.ndarray,
        nsamples: int = 50,
        top_k: int = 8,
    ) -> Tuple[List[Dict[str, Any]], float]:
        """
        Calculates local SHAP values for a single patient instance.
        Returns: (top_features_list, execution_duration_seconds)
        """
        start_time = time.perf_counter()

        # SHAP calculation
        shap_raw = self.explainer.shap_values(
            processed_vector,
            nsamples=nsamples,
            silent=True,
        )

        if isinstance(shap_raw, list):
            shap_raw = shap_raw[0]

        shap_values = np.asarray(shap_raw).reshape(-1)
        instance_values = np.asarray(processed_vector).reshape(-1)
        feature_names = ml_service.feature_names

        records = []
        for name, feat_val, sh_val in zip(feature_names, instance_values, shap_values):
            direction = (
                "increases_risk" if sh_val > 0.001
                else "decreases_risk" if sh_val < -0.001
                else "neutral"
            )
            records.append({
                "feature": name,
                "feature_value": float(round(feat_val, 4)),
                "shap_value": float(round(sh_val, 6)),
                "absolute_shap": float(round(abs(sh_val), 6)),
                "direction": direction,
            })

        # Sort by absolute SHAP contribution descending
        records.sort(key=lambda x: x["absolute_shap"], reverse=True)
        duration = round(time.perf_counter() - start_time, 3)

        return records[:top_k], duration


explainability_service = ExplainabilityService()
