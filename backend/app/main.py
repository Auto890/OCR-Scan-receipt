from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.api import receipts, categories, dashboard
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI(
    title="OCR Scan Receipt API",
    description="API for scanning receipts, extracting data via OCR, and categorizing items.",
    version="1.0.0",
)

# Set up CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to OCR Scan Receipt API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

app.include_router(receipts.router, prefix="/api")
app.include_router(categories.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")

