# 0005. The backend serves the frontend

Status: Accepted, amends [ADR-0002](0002-one-backend-one-frontend.md)

## Context

[ADR-0002](0002-one-backend-one-frontend.md) keeps one backend and one frontend, but delivers them separately: static files from modelfluent.com, the API on its own subdomain. With the landing page, the first part goes online, so the way of delivery gets fixed now.

Options:

1. Deliver them separately: the pages come from a content network and stay up when the backend is down, but there are two deployments, two origins, CORS rules and a session cookie across subdomains.
2. Let the backend serve the built frontend: one deployment and one origin, but the pages depend on the backend.

## Decision

Option 2. The `Dockerfile` builds the frontend and puts it into one image with the backend. FastAPI serves the files from `/`; API routes come under `/api` and win over files. A path that is neither is a 404. The rest of ADR-0002 stays.

## Consequences

- Frontend and API are always on the same version, and there is one thing to operate.
- One origin: no CORS rules, and the session cookie stays on one host.
- The landing page is down whenever the backend is down, and its files come from one place instead of a content network.
- A running server is needed from the first day, although the landing page alone would not need one.
- A change to the frontend also restarts the backend.
- In development, Vite still serves the frontend on its own port. It needs a proxy for `/api` once the first route exists.
- Look at this again if the pages have to stay up without the backend, or load too slowly far from the server.
