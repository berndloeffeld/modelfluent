import re
from collections import Counter
from pathlib import Path
from typing import Any

import pytest
import yaml
from pydantic import ValidationError

from app.content.catalog import Catalog, load_catalog

CURRICULUM = (Path(__file__).resolve().parents[2] / "docs" / "curriculum.md").read_text(encoding="utf-8")
GOALS = re.findall(r"^- \*\*(\d\.\d\.\d)\*\*", CURRICULUM, flags=re.MULTILINE)


def entry(**changes: Any) -> dict[str, Any]:
    return {
        "id": "q001",
        "goal": "1.1.1",
        "depth": "explain",
        "question": "What is a token?",
        "points": ["A chunk of text", "Often part of a word"],
        "source": {"title": "Example", "url": "https://example.com/", "checked": "2026-12-18"},
        **changes,
    }


def test_the_committed_catalog_is_valid_and_matches_the_curriculum() -> None:
    unknown = {q.goal for q in load_catalog().questions} - set(GOALS)
    assert not unknown, f"goals missing from docs/curriculum.md: {sorted(unknown)}"


def test_curriculum_size_matches_its_summary() -> None:
    modules = len(re.findall(r"^## Module \d", CURRICULUM, flags=re.MULTILINE))
    units = len(re.findall(r"^### \d\.\d ", CURRICULUM, flags=re.MULTILINE))
    assert [goal for goal, count in Counter(GOALS).items() if count > 1] == []
    summary = f"{modules} modules, {units} units, {len(GOALS)} goals, {3 * len(GOALS)} questions"
    assert summary in CURRICULUM


def test_load_catalog_reads_a_file(tmp_path: Path) -> None:
    path = tmp_path / "questions.yaml"
    path.write_text(yaml.safe_dump({"questions": [entry()]}), encoding="utf-8")
    assert load_catalog(path).questions[0].points == ["A chunk of text", "Often part of a word"]


@pytest.mark.parametrize(
    "changes",
    [
        {"id": "1"},
        {"goal": "1.1"},
        {"depth": "hard"},
        {"question": "  "},
        {"points": ["Only one"]},
        {"points": ["a", "b", "c", "d", "e", "f"]},
        {"source": {"title": "No address", "checked": "2026-12-18"}},
        {"source": {"title": "Never checked", "url": "https://example.com/"}},
        {"pionts": []},
    ],
)
def test_a_broken_entry_is_rejected(changes: dict[str, Any]) -> None:
    with pytest.raises(ValidationError):
        Catalog.model_validate({"questions": [entry(**changes)]})


@pytest.mark.parametrize(
    ("second", "message"),
    [
        ({"question": "Another question?"}, "duplicate id: q001"),
        ({"id": "q002", "question": "what is a TOKEN?"}, "duplicate question"),
    ],
)
def test_duplicates_are_rejected(second: dict[str, Any], message: str) -> None:
    with pytest.raises(ValidationError, match=message):
        Catalog.model_validate({"questions": [entry(), entry(**second)]})
