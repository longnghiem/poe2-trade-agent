#!/bin/sh
# Starts the app in the Docker image: brings the database schema up to date, then runs the API server.
set -e
alembic upgrade head
# Two worker processes: enough for a few users, and little memory on a 1 GB server.
exec fastapi run app/main.py --host 0.0.0.0 --port 8000 --workers 2