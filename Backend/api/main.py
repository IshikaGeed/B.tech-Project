from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from api.routes.auth import router as auth_router
from api.routes.predictions import router as predictions_router
from api.routes.hospitals import router as hospitals_router
from api.routes.federated import router as federated_router
from api.routes.admin import router as admin_router


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        "Backend API providing role-based healthcare analytics, "
        "Federated Learning (FedAvg) model serving, SHAP explainability, "
        "and Google Gemini generative report synthesis."
    ),
    version="1.0.0",
)

# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------
# REGISTER ROUTERS
# --------------------------------------------------
app.include_router(auth_router)
app.include_router(predictions_router)
app.include_router(hospitals_router)
app.include_router(federated_router)
app.include_router(admin_router)


# --------------------------------------------------
# ROOT & HEALTH CHECK
# --------------------------------------------------
@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Cloud-Based Federated Healthcare Analytics API is running",
        "status": "online",
        "documentation": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "healthcare-analytics-api",
        "database": "mssql+pyodbc",
        "gemini_ready": bool(settings.GEMINI_API_KEY),
    }
