"""
FastAPI AI Microservice
Serves lung impact score predictions

Endpoints:
- POST /predict - Get tomorrow's predicted score
- GET /health - Service health check
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.schemas import PredictionRequest, PredictionResponse, HealthResponse
from app.model import predictor

# ─── App Configuration ───
app = FastAPI(
    title="Lung Risk AI Prediction Service",
    description="ML-powered lung impact score prediction microservice",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ───
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Routes ───

@app.get("/", tags=["Root"])
async def root():
    """Root endpoint"""
    return {
        "service": "Lung Risk AI Prediction Service",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Check if the service and model are operational"""
    return HealthResponse(
        status="healthy",
        model_loaded=predictor.is_trained,
        version="1.0.0",
    )


@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
async def predict_score(request: PredictionRequest):
    """
    Predict tomorrow's Lung Impact Score

    Accepts last 7 days of:
    - PM2.5 values
    - Outdoor hours
    - Previous Lung Impact Scores

    Returns predicted score with risk level and confidence
    """
    try:
        result = predictor.predict(
            pm25_history=request.pm25_history,
            outdoor_hours=request.outdoor_hours,
            score_history=request.score_history,
        )

        return PredictionResponse(**result)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction error: {str(e)}"
        )


@app.post("/retrain", tags=["Model Management"])
async def retrain_model():
    """Retrain the model with synthetic data (admin endpoint)"""
    try:
        predictor._train_default_model()
        return {"message": "Model retrained successfully", "status": "success"}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Retrain error: {str(e)}"
        )


# ─── Run ───
if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )