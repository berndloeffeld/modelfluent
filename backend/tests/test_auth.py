"""Signing in with a code, staying signed in, and signing out, over HTTP and against Postgres."""

import re
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import httpx
import pytest
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient
from sqlalchemy import Engine, func, select, update
from sqlalchemy.orm import Session

from app.auth import codes
from app.auth.routes import router as auth_router
from app.auth.sessions import get_current_user
from app.learning.routes import router as learning_router
from app.main import create_app
from app.models import Base, SignInCode, User, UserSession
from app.settings import Settings, get_settings, normalize_email

ME = "me@example.com"


class Inbox(list[tuple[str, str]]):
    """The codes that would have been sent, as (address, code)."""

    @property
    def code(self) -> str:
        return self[-1][1]

    @property
    def wrong_code(self) -> str:
        return f"{(int(self.code) + 1) % 1_000_000:06}"


@pytest.fixture
def db(empty_database: Engine, monkeypatch: pytest.MonkeyPatch) -> Engine:
    Base.metadata.create_all(empty_database)
    monkeypatch.setenv("SECRET_KEY", "k" * 32)
    monkeypatch.setenv("ALLOWED_EMAILS", f"Other@Example.com, {ME}")
    monkeypatch.delenv("DEV_MODE", raising=False)
    return empty_database


@pytest.fixture
def inbox(monkeypatch: pytest.MonkeyPatch) -> Inbox:
    inbox = Inbox()
    monkeypatch.setattr(codes, "send_code", lambda email, code, settings: inbox.append((email, code)))
    return inbox


def browser() -> TestClient:
    # HTTPS, because the session cookie is sent over nothing else.
    return TestClient(create_app(Path("missing")), base_url="https://modelfluent.test")


@pytest.fixture
def client(db: Engine) -> TestClient:
    return browser()


def request_code(client: TestClient, email: str = ME) -> httpx.Response:
    return client.post("/api/auth/code", json={"email": email})


def sign_in(client: TestClient, code: str, email: str = ME) -> httpx.Response:
    return client.post("/api/auth/sign-in", json={"email": email, "code": code})


def age_codes(db: Engine, by: timedelta) -> None:
    """As if every code had been sent that much earlier."""
    with Session(db) as session:
        session.execute(
            update(SignInCode).values(
                created_at=SignInCode.created_at - by, expires_at=SignInCode.expires_at - by
            )
        )
        session.commit()


def count(db: Engine, table: type[Base]) -> int | None:
    with Session(db) as session:
        return session.scalar(select(func.count()).select_from(table))


def test_sign_in_and_stay_signed_in(client: TestClient, inbox: Inbox) -> None:
    assert client.get("/api/auth/me").status_code == 401
    assert request_code(client).status_code == 202
    assert inbox == [(ME, inbox.code)]
    assert re.fullmatch(r"\d{6}", inbox.code)

    response = sign_in(client, inbox.code)
    assert response.json() == {"email": ME}
    cookie = response.headers["set-cookie"]
    assert cookie.startswith("__Host-session=")
    for attribute in ("HttpOnly", "Secure", "SameSite=lax", "Path=/", "Max-Age=2592000"):
        assert attribute in cookie

    response = client.get("/api/auth/me")
    assert response.json() == {"email": ME}
    assert response.headers["cache-control"] == "no-store"


def test_an_address_has_one_account_in_any_spelling(client: TestClient, db: Engine, inbox: Inbox) -> None:
    for email in (ME, " ME@Example.COM "):
        request_code(client, email)
        assert sign_in(client, inbox.code, email).json() == {"email": ME}
        age_codes(db, timedelta(minutes=2))
    assert count(db, User) == 1


@pytest.mark.parametrize(
    ("email", "normalized"),
    [
        ("Jane.Doe@gmail.com", "janedoe@gmail.com"),
        ("janedoe+test@gmail.com", "janedoe@gmail.com"),
        ("jane.doe+a+b@GoogleMail.com", "janedoe@gmail.com"),
        ("+test@gmail.com", "+test@gmail.com"),
        ("Jane.Doe+test@example.com", "jane.doe+test@example.com"),
        ("jane.doe@notgmail.com", "jane.doe@notgmail.com"),
    ],
)
def test_a_google_mailbox_has_one_spelling(email: str, normalized: str) -> None:
    assert normalize_email(email) == normalized


def test_a_google_mailbox_has_one_account(
    client: TestClient, db: Engine, inbox: Inbox, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("ALLOWED_EMAILS", "jane.doe@googlemail.com")
    for email in ("jane.doe@googlemail.com", "janedoe+test@gmail.com"):
        request_code(client, email)
        assert sign_in(client, inbox.code, email).json() == {"email": "janedoe@gmail.com"}
        age_codes(db, timedelta(minutes=2))
    assert count(db, User) == 1


def test_an_address_off_the_list_gets_the_same_answers_but_no_code(
    client: TestClient, db: Engine, inbox: Inbox
) -> None:
    allowed, other = request_code(client), request_code(client, "stranger@example.com")
    assert (other.status_code, other.text) == (allowed.status_code, allowed.text)
    assert [email for email, _ in inbox] == [ME]
    assert count(db, SignInCode) == 1

    wrong, stranger = sign_in(client, inbox.wrong_code), sign_in(client, "123456", "stranger@example.com")
    assert (stranger.status_code, stranger.text) == (wrong.status_code, wrong.text)
    assert wrong.status_code == 400


def test_nobody_can_sign_in_without_a_list(
    client: TestClient, inbox: Inbox, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.delenv("ALLOWED_EMAILS")
    request_code(client)
    assert inbox == []


def test_taking_an_address_off_the_list_shuts_it_out(
    client: TestClient, inbox: Inbox, monkeypatch: pytest.MonkeyPatch
) -> None:
    request_code(client)
    sign_in(client, inbox.code)
    request_code(client, "other@example.com")
    monkeypatch.setenv("ALLOWED_EMAILS", "someone@example.com")
    assert client.get("/api/auth/me").status_code == 401
    assert sign_in(client, inbox.code, "other@example.com").status_code == 400


def test_a_code_works_once(client: TestClient, inbox: Inbox) -> None:
    request_code(client)
    assert sign_in(client, inbox.code).status_code == 200
    assert sign_in(browser(), inbox.code).status_code == 400


def test_a_code_works_for_its_own_address_only(client: TestClient, inbox: Inbox) -> None:
    request_code(client)
    code = inbox.code
    request_code(client, "other@example.com")
    if code != inbox.code:
        assert sign_in(client, code, "other@example.com").status_code == 400


def test_a_code_expires(client: TestClient, db: Engine, inbox: Inbox) -> None:
    request_code(client)
    age_codes(db, codes.CODE_LIFETIME)
    assert sign_in(client, inbox.code).status_code == 400


def test_a_code_stops_working_after_too_many_wrong_tries(client: TestClient, inbox: Inbox) -> None:
    request_code(client)
    for _ in range(codes.MAX_FAILED_ATTEMPTS - 1):
        assert sign_in(client, inbox.wrong_code).status_code == 400
    assert sign_in(client, inbox.code).status_code == 200

    other = "other@example.com"
    request_code(client, other)
    for _ in range(codes.MAX_FAILED_ATTEMPTS):
        assert sign_in(client, inbox.wrong_code, other).status_code == 400
    assert sign_in(client, inbox.code, other).status_code == 400


def test_a_new_code_replaces_the_old_one(
    client: TestClient, db: Engine, inbox: Inbox, monkeypatch: pytest.MonkeyPatch
) -> None:
    numbers = iter([111111, 222222])
    monkeypatch.setattr(codes.secrets, "randbelow", lambda _: next(numbers))
    request_code(client)
    age_codes(db, codes.RESEND_AFTER)
    request_code(client)
    assert sign_in(client, "111111").status_code == 400
    assert sign_in(client, "222222").status_code == 200


def test_codes_are_limited_per_minute_and_hour(client: TestClient, db: Engine, inbox: Inbox) -> None:
    request_code(client)
    request_code(client)
    assert len(inbox) == 1
    for _ in range(codes.MAX_CODES_PER_HOUR + 2):
        age_codes(db, codes.RESEND_AFTER)
        request_code(client)
    assert len(inbox) == codes.MAX_CODES_PER_HOUR
    age_codes(db, timedelta(hours=1))
    request_code(client)
    assert len(inbox) == codes.MAX_CODES_PER_HOUR + 1


@pytest.mark.parametrize(
    "body",
    [
        {"email": "no-at-sign", "code": "123456"},
        {"email": f"{'a' * 250}@example.com", "code": "123456"},
        {"email": ME, "code": "12345"},
        {"email": ME, "code": "12345a"},
        {"email": ME},
    ],
)
def test_malformed_input_is_rejected(client: TestClient, body: dict[str, Any]) -> None:
    assert client.post("/api/auth/sign-in", json=body).status_code == 422


def test_a_session_expires(client: TestClient, db: Engine, inbox: Inbox) -> None:
    request_code(client)
    sign_in(client, inbox.code)
    with Session(db) as session:
        session.execute(update(UserSession).values(expires_at=datetime.now(UTC)))
        session.commit()
    assert client.get("/api/auth/me").status_code == 401


def test_signing_out_ends_the_session_on_every_device(client: TestClient, db: Engine, inbox: Inbox) -> None:
    phone, other = browser(), browser()
    request_code(client)
    sign_in(client, inbox.code)
    age_codes(db, codes.RESEND_AFTER)
    request_code(phone)
    sign_in(phone, inbox.code)
    request_code(other, "other@example.com")
    sign_in(other, inbox.code, "other@example.com")

    response = client.post("/api/auth/sign-out")
    assert response.status_code == 204
    assert "Max-Age=0" in response.headers["set-cookie"]
    assert client.get("/api/auth/me").status_code == 401
    assert phone.get("/api/auth/me").status_code == 401
    assert other.get("/api/auth/me").json() == {"email": "other@example.com"}


def test_the_database_holds_no_code_and_no_token(client: TestClient, db: Engine, inbox: Inbox) -> None:
    request_code(client)
    sign_in(client, inbox.code)
    with Session(db) as session:
        code_hash = session.scalars(select(SignInCode.code_hash)).one()
        token_hash = session.scalars(select(UserSession.token_hash)).one()
    assert inbox.code != code_hash
    assert client.cookies["__Host-session"] != token_hash


def test_old_codes_and_sessions_are_deleted(client: TestClient, db: Engine, inbox: Inbox) -> None:
    request_code(client)
    sign_in(client, inbox.code)
    age_codes(db, codes.KEEP_CODES + timedelta(minutes=1))
    with Session(db) as session:
        session.execute(update(UserSession).values(expires_at=datetime.now(UTC)))
        session.commit()
    request_code(client)
    assert count(db, SignInCode) == 1
    assert count(db, UserSession) == 0


def test_every_route_except_sign_in_needs_a_session() -> None:
    def needs_session(route: APIRoute) -> bool:
        return any(dependency.call is get_current_user for dependency in route.dependant.dependencies)

    public = {
        route.path
        for route in [*auth_router.routes, *learning_router.routes]
        if isinstance(route, APIRoute) and not needs_session(route)
    }
    assert public == {"/auth/code", "/auth/sign-in"}


def test_development_mode_works_without_https(
    db: Engine, monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    monkeypatch.setenv("DEV_MODE", "1")
    client = TestClient(create_app(Path("missing")), base_url="http://localhost")
    request_code(client)
    code = re.findall(r"\d{6}$", caplog.messages[-1])[0]
    assert sign_in(client, code).status_code == 200
    assert client.get("/api/auth/me").status_code == 200


@pytest.mark.parametrize("secret_key", ["", "short"])
def test_a_weak_secret_key_is_refused(monkeypatch: pytest.MonkeyPatch, secret_key: str) -> None:
    monkeypatch.setenv("SECRET_KEY", secret_key)
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        get_settings()


SETTINGS = Settings(
    secret_key="",
    allowed_emails=frozenset(),
    resend_api_key="key",
    email_from="us@example.com",
    dev_mode=False,
)


def test_the_email_goes_out_through_resend(monkeypatch: pytest.MonkeyPatch) -> None:
    sent: dict[str, Any] = {}

    def post(url: str, **kwargs: Any) -> httpx.Response:
        sent.update(kwargs, url=url)
        return httpx.Response(200, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", post)
    codes.send_code(ME, "012345", SETTINGS)
    assert sent["url"] == "https://api.resend.com/emails"
    assert sent["headers"]["Authorization"] == "Bearer key"
    assert sent["json"]["to"] == [ME]
    assert "012345" in sent["json"]["text"]


def test_a_failed_email_is_logged_without_address_or_code(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    def post(url: str, **kwargs: Any) -> httpx.Response:
        return httpx.Response(403, request=httpx.Request("POST", url))

    monkeypatch.setattr(httpx, "post", post)
    codes.send_code(ME, "012345", SETTINGS)
    assert "403" in caplog.text
    assert ME not in caplog.text
    assert "012345" not in caplog.text
