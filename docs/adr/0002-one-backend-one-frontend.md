# 0002. One backend, one frontend

Status: Accepted

## Context

ModelFluent is built and run by one person and has no users yet. It needs accounts, learning progress and AI checks. It follows SKS Lotse, a running app by the same owner with the same learning flow, so its solutions can be carried over.

Options:

1. Several services, for example one for the AI check: each can be scaled and released alone, but there is more to deploy, monitor and debug.
2. One full-stack JavaScript application: a single language, but nothing from the SKS Lotse backend could be reused.
3. One Python backend and one JavaScript frontend, as in SKS Lotse.

## Decision

Option 3:

- **Backend:** one FastAPI application, divided into packages, with SQLAlchemy, Alembic and Postgres.
- **Frontend:** one single-page app with React, TypeScript, Vite and Tailwind, delivered as static files from modelfluent.com.
- The frontend reaches the backend over HTTP, on its own subdomain.

## Consequences

- Little to operate, and proven code can be taken over from SKS Lotse.
- Two languages and two sets of dependencies to keep up to date.
- Two origins: the browser needs CORS rules, and the session cookie has to work across the subdomain.
- Package boundaries in the backend need discipline, because no network boundary enforces them.
- Look at this again if one part, most likely the AI check, needs to scale or be released on its own.
