"""The database address, and the migrations against a real Postgres."""

import os
from collections.abc import Iterator
from pathlib import Path
from uuid import uuid4

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, create_engine, inspect, text

from app.database import database_url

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


@pytest.fixture
def empty_database(monkeypatch: pytest.MonkeyPatch) -> Iterator[Engine]:
    """A new database on the server in DATABASE_URL, dropped afterwards. Existing ones stay untouched."""
    if not os.environ.get("DATABASE_URL"):
        if os.environ.get("CI"):
            pytest.fail("CI has to run the migrations, but DATABASE_URL is not set")
        pytest.skip("DATABASE_URL is not set, see README.md")
    url = database_url()
    name = f"test_{uuid4().hex}"
    server = create_engine(url, isolation_level="AUTOCOMMIT")
    with server.connect() as connection:
        connection.execute(text(f"CREATE DATABASE {name}"))
    engine = create_engine(url.set(database=name))
    monkeypatch.setenv("DATABASE_URL", engine.url.render_as_string(hide_password=False))
    try:
        yield engine
    finally:
        engine.dispose()
        with server.connect() as connection:
            connection.execute(text(f"DROP DATABASE {name} WITH (FORCE)"))
        server.dispose()


def tables(engine: Engine) -> set[str]:
    return set(inspect(engine).get_table_names()) - {"alembic_version"}


def test_migrations_run_up_and_down_and_match_the_models(empty_database: Engine) -> None:
    config = Config(toml_file=PYPROJECT)

    command.upgrade(config, "head")
    assert "users" in tables(empty_database)
    command.check(config)  # Fails if a model was changed without a migration.

    command.downgrade(config, "base")
    assert tables(empty_database) == set()

    command.upgrade(config, "head")
