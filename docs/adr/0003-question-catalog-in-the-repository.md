# 0003. Question catalog as a file in the repository

Status: Accepted

## Context

The catalog will hold about 300 questions with model answers and sources. The owner writes and proofreads them; learners only read them. Learning progress has to survive when a question is reworded or moves to another place in the curriculum.

Options:

1. Questions in the database with an editing area: needs an admin interface, and changes bypass review and tests.
2. An external content system: one more service, for a single author.
3. One YAML file in the repository, validated by code.

## Decision

Option 3. Questions live only in `backend/app/data/questions.yaml`. `backend/app/content/catalog.py` defines the format and rejects anything that breaks it.

Every question has a permanent id that is never changed or reused and says nothing about its place in the curriculum.

## Consequences

- Every content change is a pull request: reviewed, tested and with a history.
- A broken entry fails the tests before it reaches learners.
- Fixing a typo needs a release.
- The questions and model answers are publicly readable, because the repository is.
- No test notices a changed or reused id; that is left to review.
- Look at this again if people who do not work with Git start writing questions.
