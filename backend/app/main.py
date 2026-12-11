"""Creates the FastAPI application object that the server runs."""

import asyncio
import contextlib
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI

from app.api.main import api_router
from app.core.config import settings
from app.core.logging_config import setup_logging
from app.services.ratio_job import run_ratio_job

setup_logging()

# The built React app, copied here by the Docker image. It doesn't exist in local development, where Vite serves the
# page on port 5173.
FRONTEND_DIR = Path(__file__).parent / "frontend"


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Starts the hourly currency ratio job with the server, and stops it when the server stops."""
    job = asyncio.create_task(run_ratio_job()) if settings.RATIO_JOB_ENABLED else None
    yield
    if job is not None:
        job.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await job


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url="/api/v1/openapi.json",
    docs_url="/api/docs",
    lifespan=lifespan,
)
app.include_router(api_router, prefix="/api/v1")

if FRONTEND_DIR.is_dir():
    # Every path that isn't an API route: the page's files, and index.html for the app's own paths such as /library
    # when a browser asks for them (React Router then shows the right page).
    app.frontend("/", directory=FRONTEND_DIR)
