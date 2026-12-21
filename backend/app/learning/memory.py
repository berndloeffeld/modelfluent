"""The learning model: how long an answer is remembered, estimated from the learner's grades (ADR-0009).

The estimate is a half-life: after that time, the chance of still knowing the answer is 50 %. Every
grade changes it. Nothing here is stored, it is worked out from all grades of a question each time.
"""

import math
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Literal

Grade = Literal["correct", "partly", "incorrect"]

# All half-lives are in days.
INITIAL_HALF_LIFE = 1.0
MIN_HALF_LIFE = 0.25
MAX_HALF_LIFE = 365.0
LEARNED_HALF_LIFE = 7.0
# A question comes back when the estimated chance of knowing the answer has fallen to this.
RECALL_THRESHOLD = 0.7
# The most that one correct answer can multiply the half-life by.
FULL_GAIN = 2.5
SETBACK = {"partly": 0.5, "incorrect": 0.25}


@dataclass(frozen=True)
class Memory:
    half_life: float
    graded_at: datetime
    # The first of the correct answers since the last setback. None right after a setback.
    streak_start: datetime | None

    @property
    def due_at(self) -> datetime:
        return self.graded_at + timedelta(days=self.half_life * math.log2(1 / RECALL_THRESHOLD))

    def is_learned(self, now: datetime) -> bool:
        # After a setback the half-life can still be long, but only a correct answer proves anything.
        return self.half_life >= LEARNED_HALF_LIFE and self.streak_start is not None and now < self.due_at


def _next_half_life(memory: Memory | None, grade: Grade, at: datetime) -> float:
    half_life = memory.half_life if memory else INITIAL_HALF_LIFE
    if grade != "correct":
        return max(half_life * SETBACK[grade], MIN_HALF_LIFE)
    spacing = 1.0
    if memory:
        # Answering again right away proves little. Within a streak, the time counts from its start,
        # so that several short gaps are worth as much as one long one.
        since = memory.streak_start or memory.graded_at
        spacing = min((at - since) / timedelta(days=half_life), 1.0)
    return min(half_life * (1 + (FULL_GAIN - 1) * spacing), MAX_HALF_LIFE)


def remember(grades: Iterable[tuple[Grade, datetime]]) -> Memory | None:
    """What is left of all grades of one question, oldest first. None if there are none."""
    memory: Memory | None = None
    for grade, at in grades:
        streak_start = (memory and memory.streak_start) or at
        memory = Memory(
            half_life=_next_half_life(memory, grade, at),
            graded_at=at,
            streak_start=streak_start if grade == "correct" else None,
        )
    return memory
