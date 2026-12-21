from pathlib import Path

from fastapi import APIRouter, Depends, FastAPI, Response

from app.auth.routes import router as auth_router
from app.content.catalog import get_catalog
from app.learning.routes import router as learning_router

FRONTEND = Path(__file__).resolve().parents[2] / "frontend" / "dist"


def no_store(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"


def create_app(frontend: Path) -> FastAPI:
    # No API docs pages: they would be public on the product's own domain.
    app = FastAPI(title="ModelFluent", openapi_url=None)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    get_catalog()  # A broken catalog stops the start, not a learner.
    api = APIRouter(prefix="/api", dependencies=[Depends(no_store)])
    api.include_router(auth_router)
    api.include_router(learning_router)
    app.include_router(api)

    # The built frontend, on the same origin as the API (ADR-0005). Routes above win over files, and
    # a path that is neither is a real 404. In development and in the tests there may be no build;
    # in production the Dockerfile cannot finish without one.
    if frontend.is_dir():
        app.frontend("/", directory=frontend, fallback=None)
    return app


app = create_app(FRONTEND)
