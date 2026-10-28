import os
from pathlib import Path
from dotenv import load_dotenv

# Base paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = PROJECT_ROOT / "Backend"
ENV_PATH = PROJECT_ROOT / ".env"

# Load environment
load_dotenv(ENV_PATH)


class Settings:
    # Project Identity
    PROJECT_NAME: str = (
        "Cloud-Based Federated Learning Framework for Secure and "
        "Explainable Healthcare Analytics Using Generative AI"
    )
    API_V1_PREFIX: str = "/api"

    # SQL Server Settings
    SQL_SERVER_HOST: str = os.getenv("SQL_SERVER_HOST", "localhost")
    SQL_SERVER_DATABASE: str = os.getenv("SQL_SERVER_DATABASE", "HealthcareFLDB")
    SQL_SERVER_TRUSTED_CONNECTION: str = os.getenv("SQL_SERVER_TRUSTED_CONNECTION", "yes")

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        # Use ODBC Driver 18 with Windows Authentication
        return (
            f"mssql+pyodbc://@{self.SQL_SERVER_HOST}/{self.SQL_SERVER_DATABASE}"
            "?driver=ODBC+Driver+18+for+SQL+Server"
            "&trusted_connection=yes"
            "&TrustServerCertificate=yes"
        )

    # JWT Authentication
    JWT_SECRET_KEY: str = os.getenv(
        "JWT_SECRET_KEY", "fallback-secret-key-change-in-production-64char"
    )
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "480")
    )

    # Gemini API
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    # Canonical ML Artifact Paths (Preserved from existing training)
    ROOT_PREPROCESSOR_PATH: Path = (
        PROJECT_ROOT / "outputs" / "models" / "fl_preprocessor.joblib"
    )
    ROOT_CONFIG_PATH: Path = (
        PROJECT_ROOT / "outputs" / "results" / "preprocessing_config.json"
    )
    BEST_MODEL_PATH: Path = (
        BACKEND_DIR / "outputs" / "models" / "best_global_fl_model.keras"
    )
    FINAL_MODEL_PATH: Path = (
        BACKEND_DIR / "outputs" / "models" / "global_fl_model.keras"
    )
    FL_METRICS_PATH: Path = (
        BACKEND_DIR / "outputs" / "results" / "fl_test_metrics.json"
    )
    FL_CONFIG_PATH: Path = (
        BACKEND_DIR / "outputs" / "results" / "fl_config.json"
    )
    FL_HISTORY_PATH: Path = (
        BACKEND_DIR / "outputs" / "results" / "client_history.json"
    )
    SHAP_RESULTS_PATH: Path = (
        BACKEND_DIR / "outputs" / "results" / "shap_results.json"
    )
    RAW_DATA_PATH: Path = (
        BACKEND_DIR / "Data" / "raw" / "heart.csv"
    )

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]


settings = Settings()
