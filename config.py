import os
from dotenv import load_dotenv
load_dotenv()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SECRET_KEY = os.getenv("SECRET_KEY", "local-development-secret-change-me")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "change-me-now")
DATABASE_PATH = os.getenv("DATABASE_PATH", os.path.join(BASE_DIR, "good_times.db"))
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
