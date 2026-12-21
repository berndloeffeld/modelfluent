"""Sends the sign-in code through Resend."""

import logging

import httpx

from app.settings import Settings

logger = logging.getLogger(__name__)


def send_code(email: str, code: str, settings: Settings) -> None:
    if settings.dev_mode:
        logger.warning("Development only, no email is sent. Sign-in code for %s: %s", email, code)
        return
    text = (
        f"Your sign-in code for ModelFluent: {code}\n\n"
        "It works once and expires after 10 minutes.\n"
        "If you did not ask for it, you can ignore this email.\n"
    )
    try:
        httpx.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {settings.resend_api_key}",
                # Resend rejects some requests without one.
                "User-Agent": "modelfluent",
            },
            json={
                "from": settings.email_from,
                "to": [email],
                "subject": f"{code} is your ModelFluent code",
                "text": text,
            },
            timeout=10,
        ).raise_for_status()
    except httpx.HTTPError as error:
        # Neither the address nor the code: logs are kept longer than both are needed.
        logger.error("Sending a sign-in code failed: %s", error)
