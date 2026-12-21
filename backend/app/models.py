"""The database tables. Every change here needs a migration in backend/migrations/versions/."""

from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base
from app.learning.memory import Grade


class User(Base):
    """An account. There is no password: sign-in works with a code sent to the address."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    # 254 characters is the longest address that mail servers accept.
    email: Mapped[str] = mapped_column(String(254), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class SignInCode(Base):
    """A code that was sent to an address. Only the newest one of an address counts."""

    __tablename__ = "sign_in_codes"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), index=True)
    code_hash: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    failed_attempts: Mapped[int] = mapped_column(default=0)
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class UserSession(Base):
    """A signed-in browser. Its cookie holds the token, this table only the hash of it."""

    __tablename__ = "user_sessions"

    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Grading(Base):
    """One self-assessment. Rows are only added: progress is worked out from all of them (ADR-0009)."""

    __tablename__ = "gradings"
    __table_args__ = (CheckConstraint("grade IN ('correct', 'partly', 'incorrect')", name="grade"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    # The permanent id from the catalog, which is a file and not a table.
    question_id: Mapped[str] = mapped_column(String(4))
    grade: Mapped[Grade] = mapped_column(String(10))
    graded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
