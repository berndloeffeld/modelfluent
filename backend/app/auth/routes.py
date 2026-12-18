"""The routes under /api/auth."""

from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response
from pydantic import AfterValidator, BaseModel, StringConstraints
from sqlalchemy.orm import Session

from app.auth.codes import issue_code, redeem_code
from app.auth.sessions import CurrentUser, end_all_sessions, start_session
from app.database import get_db
from app.settings import Settings, get_settings, normalize_email

Db = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]
# Only a rough check: whether an address exists shows when the code arrives.
Email = Annotated[
    str,
    StringConstraints(strip_whitespace=True, max_length=254, pattern=r"^[^@\s]+@[^@\s]+$"),
    AfterValidator(normalize_email),
]


class CodeRequest(BaseModel):
    email: Email


class SignIn(BaseModel):
    email: Email
    code: Annotated[str, StringConstraints(pattern=r"^[0-9]{6}$")]


class Account(BaseModel):
    email: str


def no_store(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"


router = APIRouter(prefix="/auth", dependencies=[Depends(no_store)])


@router.post("/code", status_code=202)
def request_code(body: CodeRequest, tasks: BackgroundTasks, settings: AppSettings) -> None:
    tasks.add_task(issue_code, body.email, settings)


@router.post("/sign-in")
def sign_in(body: SignIn, response: Response, db: Db, settings: AppSettings) -> Account:
    if not redeem_code(db, body.email, body.code, settings):
        raise HTTPException(status_code=400, detail="Wrong or expired code")
    start_session(db, response, body.email, settings)
    return Account(email=body.email)


@router.get("/me")
def me(user: CurrentUser) -> Account:
    return Account(email=user.email)


@router.post("/sign-out", status_code=204)
def sign_out(user: CurrentUser, response: Response, db: Db, settings: AppSettings) -> None:
    end_all_sessions(db, response, user, settings)
