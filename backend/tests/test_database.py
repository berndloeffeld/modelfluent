"""The database address, and the migrations against a real Postgres."""

from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, inspect

from app.database import database_url
from app.models import Base

PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


@pytest.mark.parametrize("scheme", ["postgres", "postgresql", "postgresql+psycopg"])
def test_database_url_always_uses_psycopg(monkeypatch: pytest.MonkeyPatch, scheme: str) -> None:
    monkeypatch.setenv("DATABASE_URL", f"{scheme}://me:secret@db.test:5432/app")
    url = database_url().render_as_string(hide_password=False)
    assert url == "postgresql+psycopg://me:secret@db.test:5432/app"


def test_database_url_has_to_be_set(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        database_url()


def tables(engine: Engine) -> set[str]:
    return set(inspect(engine).get_table_names()) - {"alembic_version"}


def test_migrations_run_up_and_down_and_match_the_models(empty_database: Engine) -> None:
    config = Config(toml_file=PYPROJECT)

    command.upgrade(config, "head")
    assert tables(empty_database) == set(Base.metadata.tables)
    command.check(config)  # Fails if a model was changed without a migration.

    command.downgrade(config, "base")
    assert tables(empty_database) == set()

    command.upgrade(config, "head")
