# check=skip=SecretsUsedInArgOrEnv
# (The line above must stay first. VITE_TURNSTILE_SITE_KEY is a public key that ends up in the page, not a secret.)
# One image with the whole app: the React page, built in the first stage, served by FastAPI.
# Build from the repository root, so both frontend/ and backend/ are in the context:
#   docker build -f backend/Dockerfile --build-arg VITE_TURNSTILE_SITE_KEY=<site key> -t poe2-trade-agent .

# Stage 1: build the React page into /frontend/dist. Node is only needed here.
FROM node:24-slim AS frontend-build
WORKDIR /frontend
# The package files first: Docker reuses the installed packages as long as these two files don't change.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# The public Turnstile site key goes into the page at build time.
ARG VITE_TURNSTILE_SITE_KEY
RUN npm run build

# Stage 2: the Python app, plus the built page from stage 1.
FROM python:3.14-slim
# Print log lines right away; compile Python files at build time, not on the first start.
ENV PYTHONUNBUFFERED=1 UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY --from=ghcr.io/astral-sh/uv:0.13.10 /uv /uvx /bin/
WORKDIR /app
# The dependencies first, from the lock file only, so Docker reuses them while only the code changes.
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY backend/ ./
RUN uv sync --frozen --no-dev
COPY --from=frontend-build /frontend/dist ./app/frontend
ENV PATH="/app/.venv/bin:$PATH"
# Run as a normal user, not root.
RUN useradd --create-home app
USER app
EXPOSE 8000
CMD ["sh", "scripts/start.sh"]