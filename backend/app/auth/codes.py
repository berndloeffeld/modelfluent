"""Sign-in codes: who gets one, how long it works, and how often it can be tried (ADR-0006)."""

import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.auth.email import send_code
from app.database import open_session
from app.models import SignInCode, UserSession
from app.settings import Settings

CODE_LIFETIME = timedelta(minutes=10)
MAX_FAILED_ATTEMPTS = 5
# Together with the attempts, this limits guessing to 25 tries per address and hour, out of a million.
MAX_CODES_PER_HOUR = 5
RESEND_AFTER = timedelta(minutes=1)
KEEP_CODES = timedelta(days=1)


def _hash(code: str, email: str, secret_key: str) -> str:
    # With a key: a plain hash of six digits can be reversed by trying all of them.
    return hmac.new(secret_key.encode(), f"{email}:{code}".encode(), hashlib.sha256).hexdigest()


def _may_get_code(db: Session, email: str, now: datetime) -> bool:
    sent = db.scalars(
        select(SignInCode.created_at).where(
            SignInCode.email == email, SignInCode.created_at > now - timedelta(hours=1)
        )
    ).all()
    return len(sent) < MAX_CODES_PER_HOUR and all(now - at >= RESEND_AFTER for at in sent)


def _delete_old_rows(db: Session, now: datetime) -> None:
    db.execute(delete(SignInCode).where(SignInCode.created_at < now - KEEP_CODES))
    db.execute(delete(UserSession).where(UserSession.expires_at < now))


def issue_code(email: str, settings: Settings) -> None:
    """Send a new code, or do nothing if the address is not allowed or has had too many.

    Runs after the response, which is the same in every case: neither its text nor its timing tells
    which addresses are allowed.
    """
    if email not in settings.allowed_emails:
        return
    now = datetime.now(UTC)
    with open_session() as db:
        # One at a time per address, or parallel requests would all pass the check below.
        db.execute(select(func.pg_advisory_xact_lock(func.hashtext(email))))
        _delete_old_rows(db, now)
        allowed = _may_get_code(db, email, now)
        code = f"{secrets.randbelow(1_000_000):06}"
        if allowed:
            db.add(
                SignInCode(
                    email=email,
                    code_hash=_hash(code, email, settings.secret_key),
                    created_at=now,
                    expires_at=now + CODE_LIFETIME,
                )
            )
        db.commit()
    if allowed:
        send_code(email, code, settings)


def redeem_code(db: Session, email: str, code: str, settings: Settings) -> bool:
    """Whether the code is right. A right one is used up, a wrong one counts as a failed attempt."""
    now = datetime.now(UTC)
    # Locked, so that parallel guesses are counted one by one.
    newest = db.scalar(
        select(SignInCode)
        .where(SignInCode.email == email)
        .order_by(SignInCode.id.desc())
        .limit(1)
        .with_for_update()
    )
    if newest is None or email not in settings.allowed_emails:
        return False
    if newest.used_at or newest.expires_at <= now or newest.failed_attempts >= MAX_FAILED_ATTEMPTS:
        return False
    correct = hmac.compare_digest(newest.code_hash, _hash(code, email, settings.secret_key))
    if correct:
        newest.used_at = now
    else:
        newest.failed_attempts += 1
    db.commit()
    return correct
