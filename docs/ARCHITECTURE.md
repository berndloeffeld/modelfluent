# Architecture

What exists today: the parts of the system, how they fit together, and where each responsibility lives. Why it is built this way is in the [ADRs](adr/README.md), what comes next in the [plan](plan.md). A part is added here in the pull request that builds it, not before.

> **State (2026-12-18): scaffold.** The backend answers a health check, the frontend shows a static page, and the two do not talk to each other yet. Nothing is deployed, and there is no database, no sign-in and no external service.

## Overview

```mermaid
graph LR
    Learner((Learner))
    Frontend[Frontend<br/>React single-page app]
    Backend[Backend<br/>FastAPI]
    Catalog[/questions.yaml/]
    DB[(Postgres)]

    Learner --> Frontend
    Frontend -. "JSON / HTTPS" .-> Backend
    Backend -. reads .-> Catalog
    Backend -.-> DB
```

Solid lines work today. Dotted lines are decided ([ADR-0002](adr/0002-one-backend-one-frontend.md), [ADR-0003](adr/0003-question-catalog-in-the-repository.md)) but not built.

## Backend

One FastAPI application, Python 3.12.

| Path | Responsibility |
|---|---|
| `backend/app/main.py` | Creates the application; serves `GET /health` |
| `backend/app/content/` | Format and rules of the question catalog, and the function that loads and validates it. Only the tests call it so far |
| `backend/app/data/` | The question catalog itself, `questions.yaml` |

## Frontend

A single-page app: React and TypeScript, styled with Tailwind, built by Vite into static files. The fonts are part of the build, so the page loads nothing from third parties. The design rules are in the [plan](plan.md#design).

| Path | Responsibility |
|---|---|
| `frontend/src/main.tsx` | Entry point: loads the fonts and styles, mounts the app |
| `frontend/src/App.tsx` | The only page, static text |
| `frontend/src/index.css` | The design tokens (colours, fonts, type sizes) and base styles; Tailwind's own colours and text sizes are switched off |
| `frontend/src/components/` | Shared components and the styles of buttons and fields. The page uses only `Logo` and `PageBand` so far |

## Content

A question lives in the catalog and names a goal in the [curriculum](curriculum.md). The tests load the catalog, which validates every entry, and check that each goal exists. Learning progress will refer to a question by its permanent id.

## Quality gates

Which checks run when is in the [README](../README.md#quality-gates). They run locally through pre-commit (`.pre-commit-config.yaml`) and again in GitHub Actions (`.github/workflows/ci.yml`), which decides whether a pull request can be merged.
