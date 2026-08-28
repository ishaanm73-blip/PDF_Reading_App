from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from backend.app.routers.upload import router as upload_router
from backend.app.routers.ask import router as ask_router
from backend.app.routers.end import router as end_router
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/health")
def health():
    return{"status":"ok"}
app.include_router(upload_router, prefix="/api")
app.include_router(ask_router,prefix="/api")
app.include_router(end_router,prefix="/api")