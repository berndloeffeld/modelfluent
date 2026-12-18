"""Where the database is, how to open a session on it, and the base class of all tables."""

import os
from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import URL, Engine, MetaData, create_engine, make_url
from sqlalchemy.orm import DeclarativeBase, Session


def database_url() -> URL:
    """The address from DATABASE_URL, always with the psycopg 3 driver.

    Hosts hand out `postgresql://` or `postgres://`. SQLAlchemy does not know the second form.
    """
    value = os.environ.get("DATABASE_URL")
    if not value:
        raise RuntimeError("DATABASE_URL is not set, see README.md")
    if value.startswith("postgres://"):
        value = value.replace("postgres://", "postgresql://", 1)
    return make_url(value).set(drivername="postgresql+psycopg")


@lru_cache(maxsize=1)
def _engine(url: URL) -> Engine:
    # Pre-ping replaces connections that the server has dropped. The timeouts keep a slow or missing
    # database from holding requests.
    return create_engine(
        url,
        pool_pre_ping=True,
        pool_timeout=10,
        connect_args={"connect_timeout": 5, "options": "-c statement_timeout=15000"},
    )


def open_session() -> Session:
    # The engine is made on first use: the app starts, and serves its pages, without a database.
    return Session(_engine(database_url()))


def get_db() -> Iterator[Session]:
    with open_session() as db:
        yield db


class Base(DeclarativeBase):
    # Fixed names, so that a later migration can change or drop a constraint by its name.
    metadata = MetaData(
        naming_convention={
            "ix": "ix_%(column_0_label)s",
            "uq": "uq_%(table_name)s_%(column_0_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
            "pk": "pk_%(table_name)s",
        }
    )
