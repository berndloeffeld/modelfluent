"""Practising over HTTP and against Postgres."""

from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, func, select
from sqlalchemy.orm import Session

from app.auth.sessions import get_current_user
from app.content.catalog import Catalog, get_catalog
from app.learning.routes import ROUND_SIZE
from app.main import create_app
from app.models import Base, Grading, User


def catalog(size: int) -> Catalog:
    return Catalog.model_validate(
        {
            "questions": [
                {
                    "id": f"q{number:03}",
                    "goal": "1.1.1",
                    "depth": "explain",
                    "question": f"Question {number}?",
                    "points": ["One", "Two"],
                    "source": {"title": "Example", "url": "https://example.com/", "checked": "2026-12-18"},
                }
                for number in range(1, size + 1)
            ]
        }
    )


class Learner:
    """A signed-in account, and a way to give it a past."""

    def __init__(self, engine: Engine, user: User, questions: int) -> None:
        app = create_app(Path("missing"))
        app.dependency_overrides[get_current_user] = lambda: user
        app.dependency_overrides[get_catalog] = lambda: catalog(questions)
        self.http = TestClient(app)
        self.engine = engine
        self.user_id = user.id

    def graded(self, question_id: str, grade: str, days_ago: float) -> None:
        at = datetime.now(UTC) - timedelta(days=days_ago)
        with Session(self.engine) as db:
            db.add(Grading(user_id=self.user_id, question_id=question_id, grade=grade, graded_at=at))
            db.commit()

    def practice(self) -> dict[str, Any]:
        response = self.http.get("/api/practice")
        assert response.status_code == 200
        assert response.headers["cache-control"] == "no-store"
        return response.json()

    def round(self) -> list[str]:
        return [question["id"] for question in self.practice()["round"]]


@pytest.fixture
def users(empty_database: Engine) -> list[User]:
    Base.metadata.create_all(empty_database)
    with Session(empty_database, expire_on_commit=False) as db:
        users = [User(email="me@example.com"), User(email="other@example.com")]
        db.add_all(users)
        db.commit()
    return users


@pytest.fixture
def learner(empty_database: Engine, users: list[User]) -> Learner:
    return Learner(empty_database, users[0], questions=3)


def test_a_new_learner_starts_with_the_first_questions(learner: Learner) -> None:
    practice = learner.practice()
    first = practice["round"][0]
    assert [question["id"] for question in practice["round"]] == ["q001", "q002", "q003"]
    assert (first["question"], first["points"]) == ("Question 1?", ["One", "Two"])
    del practice["round"]
    assert practice == {"total": 3, "learned": 0, "due": 0, "new": 3, "next_due_at": None}


def test_a_graded_question_leaves_the_round_until_it_is_due(learner: Learner) -> None:
    response = learner.http.post("/api/gradings", json={"question_id": "q001", "grade": "correct"})
    assert response.status_code == 204
    practice = learner.practice()
    assert [question["id"] for question in practice["round"]] == ["q002", "q003"]
    assert (practice["due"], practice["new"]) == (0, 2)
    assert datetime.fromisoformat(practice["next_due_at"]) > datetime.now(UTC) + timedelta(days=1)


def test_due_questions_come_first_the_longest_overdue_before_the_others(learner: Learner) -> None:
    learner.graded("q002", "correct", days_ago=5)
    learner.graded("q003", "correct", days_ago=9)
    practice = learner.practice()
    assert [question["id"] for question in practice["round"]] == ["q003", "q002", "q001"]
    assert (practice["due"], practice["new"], practice["next_due_at"]) == (2, 1, None)


def test_correct_answers_over_days_make_a_question_learned(learner: Learner) -> None:
    for days_ago in (6, 3.5, 0):
        learner.graded("q001", "correct", days_ago)
    assert learner.practice()["learned"] == 1


def test_a_round_is_limited(empty_database: Engine, users: list[User]) -> None:
    practice = Learner(empty_database, users[0], questions=ROUND_SIZE + 5).practice()
    assert len(practice["round"]) == ROUND_SIZE
    assert practice["new"] == ROUND_SIZE + 5


def test_grades_of_others_and_of_removed_questions_do_not_count(
    empty_database: Engine, users: list[User], learner: Learner
) -> None:
    Learner(empty_database, users[1], questions=3).graded("q001", "correct", days_ago=0)
    learner.graded("q999", "correct", days_ago=9)
    practice = learner.practice()
    assert (practice["total"], practice["due"], practice["new"]) == (3, 0, 3)


@pytest.mark.parametrize(
    ("body", "status"),
    [
        ({"question_id": "q999", "grade": "correct"}, 404),
        ({"question_id": "q001", "grade": "perfect"}, 422),
    ],
)
def test_a_bad_grading_is_refused(
    learner: Learner, empty_database: Engine, body: dict[str, str], status: int
) -> None:
    assert learner.http.post("/api/gradings", json=body).status_code == status
    with Session(empty_database) as db:
        assert db.scalar(select(func.count()).select_from(Grading)) == 0
