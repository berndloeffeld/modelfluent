# Architecture

What exists today: the parts of the system, how they fit together, and where each responsibility lives. Why it is built this way is in the [ADRs](adr/README.md), what comes next in the [plan](plan.md). A part is added here in the pull request that builds it, not before.

> **State (2026-12-21): sign-in and practice.** The backend serves the static pages and the app page at `/app/`, where an address on the list can sign in, practise the questions in the catalog and see how many are learned. Units and modules do not unlock yet, and there is no guest access. Frontend and backend ship as one image. The external services are Resend, for the emails with the codes, and Umami Cloud, for visitor statistics on the static pages.

## Overview

```mermaid
graph LR
    Learner((Learner))
    Frontend[Frontend<br/>React single-page app]
    Backend[Backend<br/>FastAPI]
    Catalog[/questions.yaml/]
    DB[(Postgres)]
    Resend[Resend<br/>emails]
    Umami[Umami Cloud<br/>visitor statistics]

    Learner --> Frontend
    Backend -- serves --> Frontend
    Frontend -- "JSON, /api" --> Backend
    Backend -- reads --> Catalog
    Backend --> DB
    Backend --> Resend
    Frontend -- "static pages only" --> Umami
```

## Backend

One FastAPI application, Python 3.12. The `Dockerfile` in the root builds the frontend and packs both into the image that goes live. How sign-in works and why is in [ADR-0006](adr/0006-sign-in-with-a-code-and-sessions-in-the-database.md).

| Path | Responsibility |
|---|---|
| `backend/app/main.py` | Creates the application; serves `GET /health`, the API under `/api` and, if there is a build, the built frontend |
| `backend/app/settings.py` | The settings from environment variables, listed in the [README](../README.md#settings) |
| `backend/app/auth/` | Sign-in: `routes.py` (the routes under `/api/auth`), `codes.py` (issuing and checking codes), `email.py` (sending them), `sessions.py` (the cookie, and `CurrentUser` for every route that needs an account) |
| `backend/app/database.py` | Reads the database address from `DATABASE_URL` and opens sessions on it; base class of all tables |
| `backend/app/models.py` | The tables: accounts, sign-in codes, sessions and grades |
| `backend/migrations/` | Alembic migrations, one file per change of the tables. Part of the image, which runs them each time it starts |
| `backend/app/content/` | Format and rules of the question catalog, and the function that loads and validates it. The app loads it once, at the start ([ADR-0003](adr/0003-question-catalog-in-the-repository.md)) |
| `backend/app/learning/` | Practice: `routes.py` (`GET /api/practice` with the progress and the next round, `POST /api/gradings` to save a grade), `memory.py` (the learning model, [ADR-0009](adr/0009-learning-progress-from-a-log-of-grades.md)) |
| `backend/app/data/` | The question catalog itself, `questions.yaml` |

## Frontend

A single-page app: React and TypeScript, styled with Tailwind, built by Vite into static files. The landing page, the page about the learning method, the imprint and the privacy notice are rendered to plain HTML without the app's JavaScript during the build ([ADR-0004](adr/0004-static-landing-page-without-javascript.md)); the app page at `/app/` runs in the browser ([ADR-0007](adr/0007-app-page-from-the-same-build.md)). The fonts are part of the build, so the only thing a page loads from a third party is Umami's script, on the static pages of a build with a website id ([ADR-0008](adr/0008-umami-cloud-for-visitor-statistics.md)). The design rules are in the [plan](plan.md#design).

| Path | Responsibility |
|---|---|
| `frontend/src/main.tsx` | Entry point: loads the fonts and styles and mounts the page. In production, static pages keep only the fonts and styles |
| `frontend/src/pages.ts` | The list of all pages, and which of them are interactive |
| `frontend/src/App.tsx` | The landing page |
| `frontend/src/LearningMethodPage.tsx` | Explains to learners and search engines how questions are repeated and count as learned |
| `frontend/src/LearnerApp.tsx`, `frontend/src/SignIn.tsx` | Decides whether the learner is signed in, and the sign-in itself |
| `frontend/src/Learn.tsx`, `frontend/src/PracticeRound.tsx` | The learner's start page with the progress, and a round of questions |
| `frontend/src/useHasKeyboard.ts` | Whether to offer keyboard shortcuts: not on touch devices |
| `frontend/src/api.ts` | All calls to the backend |
| `frontend/src/ImprintPage.tsx`, `frontend/src/PrivacyPage.tsx` | The legal pages |
| `frontend/src/site.ts` | Contact address and operator |
| `frontend/index.html` | Title, description and link preview of the landing page |
| `frontend/scripts/prerender.js` | Last step of the build: writes every page as an HTML file, the static ones without the script of the app and, if configured, with Umami's |
| `frontend/public/` | Files served as they are: icon, link preview image, `robots.txt`, `sitemap.xml` |
| `frontend/src/index.css` | The design tokens (colours, fonts, type sizes) and base styles; Tailwind's own colours and text sizes are switched off |
| `frontend/src/components/` | Shared components and the styles of buttons and fields |

## Content

A question lives in the catalog and names a goal in the [curriculum](curriculum.md). The tests load the catalog, which validates every entry, and check that each goal exists. A grade refers to a question by its permanent id. What a learner writes as an answer stays in the browser.

## Quality gates

Which checks run when is in the [README](../README.md#quality-gates). They run locally through pre-commit (`.pre-commit-config.yaml`) and again in GitHub Actions (`.github/workflows/ci.yml`), which decides whether a pull request can be merged.
