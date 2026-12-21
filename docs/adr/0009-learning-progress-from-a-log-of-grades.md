# 0009. Learning progress from a log of grades

Status: Accepted

## Context

Learners grade themselves. The app has to decide which question comes next and which ones count as learned: answered correctly, spread over days, and not faded since (product decision, see the [plan](../plan.md#learning)).

For the rule:

1. A streak, such as three correct answers in a row: simple, but it can be reached within minutes and never fades.
2. Fixed steps, such as 1, 3 and 7 days: spreads the answers, but treats a review after one day and one after three weeks alike.
3. An estimated half-life per question, the time after which the chance of still knowing the answer is 50 %: rewards spacing and fades by itself, but is harder to explain.

For the storage: only the current estimate per question, or every grade.

## Decision

Option 3, in `backend/app/learning/memory.py`:

- The half-life starts at one day. A correct answer multiplies it by up to 2.5, in proportion to the time since the first correct answer of the current streak, or since the last grade if there is no streak. Partly correct halves it, incorrect quarters it. It stays between six hours and a year.
- A question falls due when the estimated chance of knowing the answer has dropped to 70 %.
- It is learned while the half-life is at least seven days, the last grade was correct, and it is not due.

Only the grades are stored, as rows that are added and never changed. The estimate is worked out from them on every request.

A round holds up to ten questions: those that are due, the longest overdue first, then new ones in the order of the catalog.

## Consequences

- The numbers can change later, and every learner's progress follows without a migration.
- Learning a question takes at least three correct answers over several days.
- Every request reads all grades of the account. With about 300 questions that is a few thousand rows at most; if it gets slow, store the estimate as well.
- The numbers are assumptions, not fitted to data. The log is what such a fit would need. Look at this again once there are enough learners.
- The interface shows what is learned, but not the estimate behind it. The public page on the learning method explains the rule without numbers; a change of the rule has to reach that page too.
- Grades of a question that leaves the catalog stay in the table and are ignored.
