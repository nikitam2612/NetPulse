from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.endpoints.devices import router as devices_router
from app.api.v1.endpoints.monitoring import router as monitoring_router
from app.api.v1.endpoints.alerts import router as alerts_router
from app.api.v1.endpoints.incidents import router as incidents_router


app = FastAPI(
    title="NetPulse API",
    description="Enterprise Network Monitoring and Troubleshooting Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    devices_router,
    prefix="/api/v1",
)

app.include_router(
    monitoring_router,
    prefix="/api/v1",
)

app.include_router(
    alerts_router,
    prefix="/api/v1",
)

app.include_router(
    incidents_router,
    prefix="/api/v1",
)


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to NetPulse API",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "NetPulse API",
        "version": "1.0.0",
    }
