from pathlib import Path

from fastapi import FastAPI

from app.auth.routes import router as auth_router

FRONTEND = Path(__file__).resolve().parents[2] / "frontend" / "dist"


def create_app(frontend: Path) -> FastAPI:
    # No API docs pages: they would be public on the product's own domain.
    app = FastAPI(title="ModelFluent", openapi_url=None)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(auth_router, prefix="/api")

    # The built frontend, on the same origin as the API (ADR-0005). Routes above win over files, and
    # a path that is neither is a real 404. In development and in the tests there may be no build;
    # in production the Dockerfile cannot finish without one.
    if frontend.is_dir():
        app.frontend("/", directory=frontend, fallback=None)
    return app


app = create_app(FRONTEND)
