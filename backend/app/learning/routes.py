"""The routes for practising: what to practise next, and saving the learner's grade."""

from collections import defaultdict
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.sessions import CurrentUser
from app.content.catalog import Catalog, Question, get_catalog
from app.database import get_db
from app.learning.memory import Grade, Memory, remember
from app.models import Grading

ROUND_SIZE = 10

Db = Annotated[Session, Depends(get_db)]
CurrentCatalog = Annotated[Catalog, Depends(get_catalog)]


class Practice(BaseModel):
    total: int
    learned: int
    due: int  # Answered before, and to be repeated now.
    new: int  # Never answered.
    next_due_at: datetime | None  # When the next repetition falls due, if none is due now.
    round: list[Question]


class NewGrading(BaseModel):
    question_id: str
    grade: Grade


router = APIRouter()


def _memories(db: Session, user_id: int) -> dict[str, Memory]:
    grades: dict[str, list[tuple[Grade, datetime]]] = defaultdict(list)
    rows = db.scalars(
        select(Grading).where(Grading.user_id == user_id).order_by(Grading.graded_at, Grading.id)
    )
    for row in rows:
        grades[row.question_id].append((row.grade, row.graded_at))
    return {question_id: memory for question_id, given in grades.items() if (memory := remember(given))}


@router.get("/practice")
def practice(user: CurrentUser, db: Db, catalog: CurrentCatalog) -> Practice:
    now = datetime.now(UTC)
    memories = _memories(db, user.id)
    new = [question for question in catalog.questions if question.id not in memories]
    # Going through the catalog leaves out grades of questions that no longer exist.
    seen = [(memories[question.id], question) for question in catalog.questions if question.id in memories]
    # The longest overdue first.
    due = sorted((pair for pair in seen if pair[0].due_at <= now), key=lambda pair: pair[0].due_at)
    return Practice(
        total=len(catalog.questions),
        learned=sum(memory.is_learned(now) for memory, _ in seen),
        due=len(due),
        new=len(new),
        next_due_at=None if due else min((memory.due_at for memory, _ in seen), default=None),
        round=[*(question for _, question in due), *new][:ROUND_SIZE],
    )


@router.post("/gradings", status_code=204)
def save_grading(body: NewGrading, user: CurrentUser, db: Db, catalog: CurrentCatalog) -> None:
    if all(question.id != body.question_id for question in catalog.questions):
        raise HTTPException(status_code=404, detail="No such question")
    db.add(
        Grading(user_id=user.id, question_id=body.question_id, grade=body.grade, graded_at=datetime.now(UTC))
    )
    db.commit()
