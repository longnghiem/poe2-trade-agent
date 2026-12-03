#!/bin/sh
# Starts the app in the Docker image: brings the database schema up to date, then runs the API server.
set -e
alembic upgrade head
# HOST: 0.0.0.0 inside its own Docker network; 127.0.0.1 on a server where the container shares the server's network.
# One worker process: enough for a few users, and little memory on a 1 GB server shared with another app.
exec fastapi run app/main.py --host "${HOST:-0.0.0.0}" --port 8000 --workers 1