# Architecture

What exists today: the parts of the system, how they fit together, and where each responsibility lives. Why it is built this way is in the [ADRs](adr/README.md), what comes next in the [plan](plan.md). A part is added here in the pull request that builds it, not before.

> **State (2026-12-18): scaffold.** The backend answers a health check and serves the frontend, which is a static landing page that calls no API yet. Both ship as one image. The first table and its migration exist, but the app does not connect to a database yet. There is no sign-in and no external service.

## Overview

```mermaid
graph LR
    Learner((Learner))
    Frontend[Frontend<br/>React single-page app]
    Backend[Backend<br/>FastAPI]
    Catalog[/questions.yaml/]
    DB[(Postgres)]

    Learner --> Frontend
    Backend -- serves --> Frontend
    Frontend -. "JSON, /api" .-> Backend
    Backend -. reads .-> Catalog
    Backend -.-> DB
```

Solid lines work today. Dotted lines are decided ([ADR-0002](adr/0002-one-backend-one-frontend.md), [ADR-0005](adr/0005-backend-serves-the-frontend.md), [ADR-0003](adr/0003-question-catalog-in-the-repository.md)) but not built.

## Backend

One FastAPI application, Python 3.12. The `Dockerfile` in the root builds the frontend and packs both into the image that goes live.

| Path | Responsibility |
|---|---|
| `backend/app/main.py` | Creates the application; serves `GET /health` and, if there is a build, the built frontend |
| `backend/app/database.py` | Reads the database address from `DATABASE_URL`; base class of all tables. Only the migrations use it so far |
| `backend/app/models.py` | The tables: so far only `users`, the accounts |
| `backend/migrations/` | Alembic migrations, one file per change of the tables. Not part of the image yet |
| `backend/app/content/` | Format and rules of the question catalog, and the function that loads and validates it. Only the tests call it so far |
| `backend/app/data/` | The question catalog itself, `questions.yaml` |

## Frontend

A single-page app: React and TypeScript, styled with Tailwind, built by Vite into static files. So far there are only the landing page, the imprint and the privacy notice, which the build renders to plain HTML without JavaScript ([ADR-0004](adr/0004-static-landing-page-without-javascript.md)). The fonts are part of the build, so the page loads nothing from third parties. The design rules are in the [plan](plan.md#design).

| Path | Responsibility |
|---|---|
| `frontend/src/main.tsx` | Entry point: loads the fonts and styles, mounts the app. In the production build only the fonts and styles remain |
| `frontend/src/pages.ts` | The list of all pages |
| `frontend/src/App.tsx` | The landing page |
| `frontend/src/ImprintPage.tsx`, `frontend/src/PrivacyPage.tsx` | The legal pages |
| `frontend/src/site.ts` | Contact address and operator |
| `frontend/index.html` | Title, description and link preview of the landing page |
| `frontend/scripts/prerender.js` | Last step of the build: writes every page as an HTML file and removes the script |
| `frontend/public/` | Files served as they are: icon, link preview image, `robots.txt`, `sitemap.xml` |
| `frontend/src/index.css` | The design tokens (colours, fonts, type sizes) and base styles; Tailwind's own colours and text sizes are switched off |
| `frontend/src/components/` | Shared components and the styles of buttons and fields. The pages do not use `AnswerPanel`, `ProgressBar` and the styles of buttons and fields yet |

## Content

A question lives in the catalog and names a goal in the [curriculum](curriculum.md). The tests load the catalog, which validates every entry, and check that each goal exists. Learning progress will refer to a question by its permanent id.

## Quality gates

Which checks run when is in the [README](../README.md#quality-gates). They run locally through pre-commit (`.pre-commit-config.yaml`) and again in GitHub Actions (`.github/workflows/ci.yml`), which decides whether a pull request can be merged.
