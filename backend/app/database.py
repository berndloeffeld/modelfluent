"""Where the database is, and the base class of all tables."""

import os

from sqlalchemy import URL, MetaData, make_url
from sqlalchemy.orm import DeclarativeBase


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
