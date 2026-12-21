"""The question catalog: its format and the rules every entry has to meet.

`app/data/questions.yaml` is the only place questions live. Loading it validates it, so a broken
entry fails the tests instead of reaching learners.
"""

from collections import Counter
from datetime import date
from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal

import yaml
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, StringConstraints, model_validator

CATALOG_PATH = Path(__file__).resolve().parent.parent / "data" / "questions.yaml"

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class _Strict(BaseModel):
    # A misspelled field name is an error, not a silently ignored one.
    model_config = ConfigDict(extra="forbid", frozen=True)


class Source(_Strict):
    title: Text
    url: HttpUrl
    checked: date  # When somebody last confirmed that the source supports the answer.


class Question(_Strict):
    # Learning progress hangs on the id: it never changes and is never reused, so it says nothing
    # about the question's place in the curriculum.
    id: Annotated[str, StringConstraints(pattern=r"^q\d{3}$")]
    goal: Annotated[str, StringConstraints(pattern=r"^\d\.\d\.\d$")]  # docs/curriculum.md
    depth: Literal["explain", "connect", "decide"]
    question: Text
    points: Annotated[list[Text], Field(min_length=2, max_length=5)]  # The model answer, point by point.
    background: Text | None = None
    source: Source


class Catalog(_Strict):
    questions: list[Question]

    @model_validator(mode="after")
    def _no_duplicates(self) -> "Catalog":
        for label, values in (
            ("id", [q.id for q in self.questions]),
            ("question", [q.question.casefold() for q in self.questions]),
        ):
            repeated = sorted(value for value, count in Counter(values).items() if count > 1)
            if repeated:
                raise ValueError(f"duplicate {label}: {', '.join(repeated)}")
        return self


def load_catalog(path: Path = CATALOG_PATH) -> Catalog:
    return Catalog.model_validate(yaml.safe_load(path.read_text(encoding="utf-8")))


@lru_cache(maxsize=1)
def get_catalog() -> Catalog:
    """The catalog the app works with, read once."""
    return load_catalog()
