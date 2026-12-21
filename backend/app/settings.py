"""The settings of the app, read from environment variables. backend/.env.example lists them."""

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    # Keys the hashes of sign-in codes.
    secret_key: str
    # The closed beta: only these addresses can sign in. Empty means nobody.
    allowed_emails: frozenset[str]
    resend_api_key: str
    email_from: str
    # On a developer's machine only: codes go to the log instead of an email, and the session cookie
    # works without HTTPS. Off unless set, so that production cannot end up with it by omission.
    dev_mode: bool


def normalize_email(email: str) -> str:
    """One form per mailbox, so that another spelling does not make a second account.

    Google ignores dots and everything after a plus sign, and delivers googlemail.com to gmail.com.
    Other providers may treat such addresses as different mailboxes, so theirs only become lower case.
    """
    email = email.strip().lower()
    name, _, domain = email.rpartition("@")
    if domain not in {"gmail.com", "googlemail.com"}:
        return email
    name = name.partition("+")[0].replace(".", "")
    return f"{name}@gmail.com" if name else email


def get_settings() -> Settings:
    secret_key = os.environ.get("SECRET_KEY", "")
    if len(secret_key) < 32:
        raise RuntimeError("SECRET_KEY is missing or shorter than 32 characters, see README.md")
    allowed = (normalize_email(email) for email in os.environ.get("ALLOWED_EMAILS", "").split(","))
    return Settings(
        secret_key=secret_key,
        allowed_emails=frozenset(email for email in allowed if email),
        resend_api_key=os.environ.get("RESEND_API_KEY", ""),
        email_from=os.environ.get("EMAIL_FROM", "ModelFluent <signin@modelfluent.com>"),
        dev_mode=os.environ.get("DEV_MODE") == "1",
    )
