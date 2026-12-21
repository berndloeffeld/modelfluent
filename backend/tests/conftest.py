"""Fixtures shared by the tests that need a real Postgres."""

import os
from collections.abc import Iterator
from uuid import uuid4

import pytest
from sqlalchemy import Engine, create_engine, text

from app.database import database_url


@pytest.fixture
def empty_database(monkeypatch: pytest.MonkeyPatch) -> Iterator[Engine]:
    """A new database on the server in DATABASE_URL, dropped afterwards. Existing ones stay untouched."""
    if not os.environ.get("DATABASE_URL"):
        if os.environ.get("CI"):
            pytest.fail("CI has to run the database tests, but DATABASE_URL is not set")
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
