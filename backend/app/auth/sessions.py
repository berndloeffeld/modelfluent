"""Sessions: a random token in a cookie, its hash in the database (ADR-0006)."""

import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, UserSession
from app.settings import Settings, get_settings

SESSION_LIFETIME = timedelta(days=30)


def _hash(token: str) -> str:
    # No key and no salt needed: unlike a code, a 256-bit token cannot be guessed.
    return hashlib.sha256(token.encode()).hexdigest()


def cookie_name(settings: Settings) -> str:
    # Browsers accept a `__Host-` cookie from this exact host over HTTPS only.
    return "session" if settings.dev_mode else "__Host-session"


def start_session(db: Session, response: Response, email: str, settings: Settings) -> None:
    """Sign the browser in. The first time, this creates the account."""
    db.execute(insert(User).values(email=email).on_conflict_do_nothing())
    user_id = db.scalars(select(User.id).where(User.email == email)).one()
    token = secrets.token_urlsafe(32)
    db.add(
        UserSession(token_hash=_hash(token), user_id=user_id, expires_at=datetime.now(UTC) + SESSION_LIFETIME)
    )
    db.commit()
    response.set_cookie(
        cookie_name(settings),
        token,
        max_age=int(SESSION_LIFETIME.total_seconds()),
        httponly=True,
        secure=not settings.dev_mode,
        samesite="lax",
    )


def end_all_sessions(db: Session, response: Response, user: User, settings: Settings) -> None:
    """Sign the account out on every device."""
    db.execute(delete(UserSession).where(UserSession.user_id == user.id))
    db.commit()
    response.delete_cookie(cookie_name(settings), httponly=True, secure=not settings.dev_mode, samesite="lax")


def get_current_user(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> User:
    """The signed-in account, or a 401. Every route that needs an account depends on this."""
    token = request.cookies.get(cookie_name(settings), "")
    user = db.scalar(
        select(User)
        .join(UserSession)
        .where(UserSession.token_hash == _hash(token), UserSession.expires_at > datetime.now(UTC))
    )
    # Checked on every request: taking an address off the list also ends its sessions.
    if user is None or user.email not in settings.allowed_emails:
        raise HTTPException(status_code=401, detail="Not signed in")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
