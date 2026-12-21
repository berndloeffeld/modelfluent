# The whole product as one image: the frontend is built, then served by the backend (ADR-0005).

# Same major version as frontend/.nvmrc.
FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Not a secret: it is in the HTML of every page it counts (ADR-0008). Empty: no visitor statistics.
ARG UMAMI_WEBSITE_ID=""
RUN UMAMI_WEBSITE_ID="$UMAMI_WEBSITE_ID" npm run build

# Same version as .python-version.
FROM python:3.12.16-slim
ENV PYTHONUNBUFFERED=1
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir --require-hashes -r requirements.txt
COPY backend/app ./app
# For the migrations, see CMD.
COPY backend/pyproject.toml ./
COPY backend/migrations ./migrations
COPY --from=frontend /app/frontend/dist /app/frontend/dist
RUN useradd --system app
USER app
EXPOSE 10000
# Migrates first. If that fails, the app does not start, so a deploy with a broken migration never
# replaces the running version. Without a database, only the static pages work.
CMD ["sh", "-c", "if [ -n \"$DATABASE_URL\" ]; then alembic upgrade head || exit 1; fi; exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
