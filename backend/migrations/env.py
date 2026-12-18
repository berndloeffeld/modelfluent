"""Alembic runs this file for every command. It always works on the database in DATABASE_URL."""

from alembic import context
from sqlalchemy import create_engine, pool

from app.database import database_url
from app.models import Base

if context.is_offline_mode():
    raise SystemExit("Migrations run against a database only, --sql is not supported.")

with create_engine(database_url(), poolclass=pool.NullPool).connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
