from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from ml_engine import NiftyMLEngine
import constants

app = FastAPI(title="Nifty ML Dashboard API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Engine (CSV path is relative to backend folder)
# Assuming run from the root or the backend folder
csv_path = os.path.join(os.path.dirname(__file__), "..", "nifty_data.csv")
engine = NiftyMLEngine(csv_path)

@app.get("/api/overview")
async def get_overview():
    return {
        "segments": constants.SEGMENT_DATA,
        "margins": constants.MARGIN_DATA,
        "trends": constants.FINANCIAL_TRENDS,
        "ratios": constants.RATIOS
    }

@app.get("/api/ml/eda")
async def get_eda():
    return engine.get_eda()

@app.get("/api/ml/pca")
async def get_pca():
    return engine.get_pca()

@app.get("/api/ml/linreg")
async def get_linreg():
    return engine.get_linear_regression()

@app.get("/api/ml/classification")
async def get_classification():
    return engine.get_classification()

@app.get("/api/ml/clustering")
async def get_clustering():
    return engine.get_clustering()

@app.get("/api/health")
async def health():
    return {"status": "ok", "rows": len(engine.df)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
