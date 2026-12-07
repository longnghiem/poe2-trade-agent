"""Creates the FastAPI application object that the server runs."""

from pathlib import Path

from fastapi import FastAPI

from app.api.main import api_router
from app.core.config import settings
from app.core.logging_config import setup_logging

setup_logging()

# The built React app, copied here by the Docker image. It doesn't exist in local development, where Vite serves the
# page on port 5173.
FRONTEND_DIR = Path(__file__).parent / "frontend"

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url="/api/v1/openapi.json",
    docs_url="/api/docs",
)
app.include_router(api_router, prefix="/api/v1")

if FRONTEND_DIR.is_dir():
    # Every path that isn't an API route: the page's files, and index.html for the app's own paths such as /library
    # when a browser asks for them (React Router then shows the right page).
    app.frontend("/", directory=FRONTEND_DIR)
