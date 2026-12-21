"""The learning model: how grades change the estimated half-life."""

from datetime import UTC, datetime, timedelta

import pytest

from app.learning.memory import MAX_HALF_LIFE, MIN_HALF_LIFE, Grade, Memory, remember

START = datetime(2026, 1, 1, tzinfo=UTC)


def after(*grades: tuple[Grade, float]) -> Memory:
    """The memory after these grades, each with its day."""
    memory = remember((grade, START + timedelta(days=day)) for grade, day in grades)
    assert memory
    return memory


def test_without_grades_there_is_no_memory() -> None:
    assert remember([]) is None


@pytest.mark.parametrize(("grade", "half_life"), [("correct", 2.5), ("partly", 0.5), ("incorrect", 0.25)])
def test_the_first_grade(grade: Grade, half_life: float) -> None:
    assert after((grade, 0)).half_life == half_life


def test_repeating_right_away_proves_nothing() -> None:
    assert after(("correct", 0), ("correct", 0), ("correct", 0)).half_life == 2.5


def test_waiting_longer_than_the_half_life_earns_no_more_than_the_full_gain() -> None:
    assert after(("correct", 0), ("correct", 2.5)).half_life == 6.25
    assert after(("correct", 0), ("correct", 100)).half_life == 6.25


def test_within_a_streak_the_time_counts_from_its_start() -> None:
    # On day 2.5, the second answer is 2.5 days from the start: the full gain, although only one day
    # has passed since the answer before. On day 1.5 the half-life was 2.5 * (1 + 1.5 * 1.5 / 2.5).
    memory = after(("correct", 0), ("correct", 1.5), ("correct", 2.5))
    before = 2.5 * (1 + 1.5 * 1.5 / 2.5)
    assert memory.half_life == pytest.approx(before * (1 + 1.5 * 2.5 / before))


@pytest.mark.parametrize(("grade", "factor"), [("partly", 0.5), ("incorrect", 0.25)])
def test_a_setback_shortens_the_half_life_and_ends_the_streak(grade: Grade, factor: float) -> None:
    memory = after(("correct", 0), ("correct", 2.5), (grade, 5))
    assert memory.half_life == 6.25 * factor
    assert memory.streak_start is None


def test_after_a_setback_the_time_counts_from_the_setback() -> None:
    memory = after(("correct", 0), ("partly", 10), ("correct", 10))
    assert memory.half_life == 1.25
    assert memory.streak_start == START + timedelta(days=10)


def test_the_half_life_has_limits() -> None:
    assert after(*[("incorrect", day) for day in range(5)]).half_life == MIN_HALF_LIFE
    assert after(*[("correct", 400 * n) for n in range(12)]).half_life == MAX_HALF_LIFE


def test_a_question_comes_back_when_recall_falls_to_70_percent() -> None:
    memory = after(("correct", 0))
    days = (memory.due_at - START) / timedelta(days=1)
    assert 0.5 ** (days / memory.half_life) == pytest.approx(0.7)


def test_learned_takes_correct_answers_spread_over_days_and_fades() -> None:
    two = after(("correct", 0), ("correct", 2.5))
    assert not two.is_learned(two.graded_at)
    three = after(("correct", 0), ("correct", 2.5), ("correct", 5.5))
    assert three.is_learned(three.graded_at)
    assert not three.is_learned(three.due_at)


def test_a_setback_is_never_learned_however_long_the_half_life() -> None:
    memory = after(*[("correct", 50 * n) for n in range(6)], ("partly", 300))
    assert memory.half_life > 7
    assert not memory.is_learned(memory.graded_at)
