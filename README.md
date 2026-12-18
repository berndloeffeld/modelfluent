# ModelFluent

A web app for learning how large language models work, for engineering managers, product managers and other professionals and leaders who work with AI, not for software developers. Learners answer in their own words, reveal the model answer, grade themselves, and repeat until it sticks.

**Status:** early development. The quality gates and a landing page are in place; the app itself is not built yet. What comes next is in [docs/plan.md](docs/plan.md), the planned content in [docs/curriculum.md](docs/curriculum.md).

## Layout

| Path | Content |
|---|---|
| `backend/` | FastAPI (Python 3.12); the question catalog is `app/data/questions.yaml` |
| `frontend/` | React, TypeScript, Vite, Tailwind; the design tokens are in `src/index.css` |
| `Dockerfile` | Builds both into the one image that goes live |
| `docs/ARCHITECTURE.md` | What exists today and where each responsibility lives |
| `docs/adr/` | Why it is built this way, one file per decision ([index](docs/adr/README.md)) |
| `docs/plan.md` | How the product works and in which order it is built |
| `docs/curriculum.md` | Learning goals; every question belongs to one |

## Setup

Needs Python 3.12, Node 24 and [pre-commit](https://pre-commit.com).

```bash
(cd backend && python3.12 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt)
(cd frontend && npm ci)
pre-commit install --install-hooks -t pre-commit -t pre-push
```

Run it: `.venv/bin/uvicorn app.main:app --reload` in `backend/`, `npm run dev` in `frontend/`. After `npm run build` in `frontend/` and a restart, the backend serves the built page as well.

As one image, the way it goes live: `docker build --build-arg 'VITE_OPERATOR_ADDRESS=Example Street 1|12345 Example City' -t modelfluent . && docker run -p 10000:10000 modelfluent`, then open <http://localhost:10000>. The build needs the address for the imprint; the real one is never committed.

## Quality gates

| Gate | On commit | On push | CI |
|---|---|---|---|
| No commits to `main`, no private keys, no large files | ✓ | | |
| Lint and format (ruff, ESLint with accessibility rules, Prettier) | ✓ | | ✓ |
| Question catalog and curriculum | ✓ | | ✓ |
| Docs: ADRs and their index, links, architecture overview | ✓ | | ✓ |
| Types (mypy, tsc) | | ✓ | ✓ |
| Tests with coverage (95 % lines; frontend branches 90 %) | | | ✓ |
| Known vulnerabilities (pip-audit, npm audit) | | | ✓ |
| Production build, and the image starts and serves the page | | | ✓ |

Dependabot proposes updates every Monday.

## Dependencies

Edit `backend/requirements*.in`, run `./scripts/lock_backend_requirements.sh`, and commit the `.in` and `.txt` files together.

## Contact and licence

Questions: [contact@modelfluent.com](mailto:contact@modelfluent.com). Security issues: [SECURITY.md](SECURITY.md).

The code and content can be read here for reference only. All rights reserved, see [LICENSE](LICENSE).
