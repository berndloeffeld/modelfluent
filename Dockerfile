# The whole product as one image: the frontend is built, then served by the backend (ADR-0005).

# Same major version as frontend/.nvmrc.
FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# The operator's postal address for the imprint, e.g. "Example Street 1|12345 Example City|Germany".
# Not a secret, but personal: it is set where the image is built, never in this repository.
ARG VITE_OPERATOR_ADDRESS
RUN test -n "$VITE_OPERATOR_ADDRESS" || { echo "VITE_OPERATOR_ADDRESS is not set" >&2; exit 1; }
RUN npm run build

# Same version as .python-version.
FROM python:3.12.14-slim
ENV PYTHONUNBUFFERED=1
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir --require-hashes -r requirements.txt
COPY backend/app ./app
COPY --from=frontend /app/frontend/dist /app/frontend/dist
RUN useradd --system app
USER app
EXPOSE 10000
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
