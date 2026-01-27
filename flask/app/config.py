import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY", os.getenv("SECRET_KEY", "dev"))
    DATABASE_URL = os.getenv("DATABASE_URL")
    DATA_DIR = os.getenv("DATA_DIR", str(BASE_DIR / "data"))
    CACHE_TYPE = os.getenv("CACHE_TYPE", "simple")
