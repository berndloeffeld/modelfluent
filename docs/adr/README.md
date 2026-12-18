# Architecture Decision Records

One file per decision, numbered in order. [ADR-0001](0001-use-architecture-decision-records.md) says when to write one, [template.md](template.md) is the format.

A decision is never edited away: a later ADR supersedes or amends it, and both `Status:` lines link to each other. The status below is a copy of that line. `backend/tests/test_docs.py` checks all of this.

| # | Decision | Status |
|---|---|---|
| [0001](0001-use-architecture-decision-records.md) | Use Architecture Decision Records | Accepted |
| [0002](0002-one-backend-one-frontend.md) | One backend, one frontend | Accepted, amended by [ADR-0005](0005-backend-serves-the-frontend.md) |
| [0003](0003-question-catalog-in-the-repository.md) | Question catalog as a file in the repository | Accepted |
| [0004](0004-static-landing-page-without-javascript.md) | Static landing page without JavaScript | Accepted |
| [0005](0005-backend-serves-the-frontend.md) | The backend serves the frontend | Accepted, amends [ADR-0002](0002-one-backend-one-frontend.md) |
