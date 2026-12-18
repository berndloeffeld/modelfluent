# ModelFluent

English web app for learning how LLMs work.

## Rules

- **Language:** everything in the product and the repo is English: UI, questions, AI feedback, emails, error messages, code, docs. Talk to the owner in German.
- **Branches:** never commit to `main`. Every change is a branch and a pull request, squash-merged once CI is green.
- **This repo is public.** Never commit secrets, personal data (except the operator's name and address for the imprint), or details of the hosting and database setup.
- **Questions** live only in `backend/app/data/questions.yaml`. The rules are in `backend/app/content/catalog.py`. An id is permanent: never change or reuse one, because learning progress hangs on it. Use your own wording and a free source you have actually read; `checked` is the date you read it.
- **Curriculum:** every question names a goal in `docs/curriculum.md`. Change the summary line there together with the goals; a test compares them.
- **Architecture:** `docs/ARCHITECTURE.md` describes what exists. Update it in the pull request that adds, moves or removes a part; don't describe plans there.
- **ADRs:** a technical decision that is costly to reverse or would puzzle a later reader gets an ADR in the same pull request ([index and rules](docs/adr/README.md)). Never rewrite a decision: add a new ADR and link both `Status:` lines. Product decisions go in the plan.
- **Plan:** `docs/plan.md` holds the product decisions and the order of work. Update it when a decision or a step changes.
- **Dependencies:** edit the `.in` files, never the locks (README → Dependencies). Prefer releases that are at least five days old.
- Over the complexity limit (10): split the function, don't raise the limit. A `# noqa` or `# type: ignore` states its reason.
- Keep README and this file true to what exists.

Commands and gates: [README.md](README.md).
