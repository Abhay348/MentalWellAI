"""Central configuration, read from environment variables / .env file."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")
load_dotenv()

# MySQL is the intended database. If DATABASE_URL is not set we fall back to a local
# SQLite file so the app can still start for quick experiments.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./mentalwell_dev.db")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-me-please-use-a-long-random-string")
ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = int(os.getenv("ACCESS_TOKEN_MINUTES", "1440"))
FRONTEND_ORIGINS = [o.strip() for o in os.getenv(
    "FRONTEND_ORIGIN", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]

DISCLAIMER = ("MentalWell AI is an educational wellness estimation tool. It does not diagnose, "
              "treat, or prevent any mental health condition. Its scores are based on the "
              "available model and input data and should not replace professional guidance.")
SUPPORT_MESSAGE = ("If you are feeling ongoing distress, please consider speaking with a trusted "
                   "adult, friend, or a qualified mental health professional. You deserve support, "
                   "and reaching out is a sign of strength.")
