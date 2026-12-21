# ModelFluent

A web app for learning how large language models work, for engineering managers, product managers and other professionals and leaders who work with AI, not for software developers. Learners answer in their own words, reveal the model answer, grade themselves, and repeat until it sticks.

**Status:** early development. The landing page is online, and in a closed beta, learners can sign in and practise the first questions. What comes next is in [docs/plan.md](docs/plan.md), the planned content in [docs/curriculum.md](docs/curriculum.md).

## Layout

| Path | Content |
|---|---|
| `backend/` | FastAPI (Python 3.12); the question catalog is `app/data/questions.yaml` |
| `frontend/` | React, TypeScript, Vite, Tailwind; the design tokens are in `src/index.css` |
| `Dockerfile` | Builds both into the one image that goes live |
| `compose.yaml` | Postgres for local development |
| `docs/ARCHITECTURE.md` | What exists today and where each responsibility lives |
| `docs/adr/` | Why it is built this way, one file per decision ([index](docs/adr/README.md)) |
| `docs/plan.md` | How the product works and in which order it is built |
| `docs/curriculum.md` | Learning goals; every question belongs to one |
| `docs/personas.md` | Who the product and the questions are written for |

## Setup

Needs Python 3.12, Node 24, Docker and [pre-commit](https://pre-commit.com).

```bash
(cd backend && python3.12 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt)
(cd frontend && npm ci)
pre-commit install --install-hooks -t pre-commit -t pre-push
```

Start the database and load the settings, once per terminal, in `backend/`:

```bash
docker compose up -d --wait
[ -f .env ] || cp .env.example .env
set -a; . ./.env; set +a
.venv/bin/alembic upgrade head
```

Run it: `.venv/bin/uvicorn app.main:app --reload` in `backend/`, `npm run dev` in `frontend/`. Sign in at <http://localhost:5173/app/> with the address in `.env`; the code appears in the log of the backend. After `npm run build` in `frontend/` and a restart, the backend serves the built page as well.

As one image, the way it goes live: `docker build -t modelfluent . && docker run -p 10000:10000 modelfluent`, then open <http://localhost:10000>.

## Settings

Environment variables; [`.env.example`](backend/.env.example) has values for development.

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | Address of the Postgres database |
| `SECRET_KEY` | Random, at least 32 characters: `openssl rand -hex 32` |
| `ALLOWED_EMAILS` | Who can sign in, separated by commas, in any spelling of the address. Empty: nobody |
| `RESEND_API_KEY` | Key for sending the codes |
| `EMAIL_FROM` | Sender of the codes, `ModelFluent <signin@modelfluent.com>` unless set |
| `UMAMI_WEBSITE_ID` | Website id from Umami, for visitor statistics on the static pages. Read when the frontend is built, in Docker as a build argument. Empty: no statistics |
| `DEV_MODE` | `1` only in development: codes go to the log, and the session cookie works without HTTPS |

The static pages work without any of them. With a `DATABASE_URL`, the image runs the migrations each time it starts, and does not start if they fail.

## Database

After a change in `app/models.py`: `.venv/bin/alembic revision --autogenerate --rev-id <next number> -m "<what changes>"`, then read and correct the generated file. The full `pytest` run needs `DATABASE_URL`. The tests that use Postgres work in databases of their own and leave yours alone. Without the variable they are skipped and the coverage limit is missed; `pytest --no-cov` still runs the rest.

## Quality gates

| Gate | On commit | On push | CI |
|---|---|---|---|
| No commits to `main`, no private keys, no large files | ✓ | | |
| Lint and format (ruff, ESLint with accessibility rules, Prettier) | ✓ | | ✓ |
| Question catalog and curriculum | ✓ | | ✓ |
| Docs: ADRs and their index, links, architecture overview | ✓ | | ✓ |
| Types (mypy, tsc) | | ✓ | ✓ |
| Tests with coverage (95 % lines; frontend branches 90 %) | | | ✓ |
| Migrations run up and down on Postgres and match the models | | | ✓ |
| Known vulnerabilities (pip-audit, npm audit) | | | ✓ |
| Production build, and the image migrates, starts and serves the pages | | | ✓ |

Dependabot proposes updates every Monday.

## Dependencies

Edit `backend/requirements*.in`, run `./scripts/lock_backend_requirements.sh`, and commit the `.in` and `.txt` files together.

## Contact and licence

Questions: [contact@modelfluent.com](mailto:contact@modelfluent.com). Security issues: [SECURITY.md](SECURITY.md).

The code and content can be read here for reference only. All rights reserved, see [LICENSE](LICENSE).
