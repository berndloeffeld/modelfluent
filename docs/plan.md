# ModelFluent plan

As of 2026-12-18. Step 0 is done, the landing page is built, and of step 1 the sign-in and practice work, for the owner only, with the 21 questions of units 1.1 and 1.2. What learners learn is in [curriculum.md](curriculum.md), this file says how the product works and in which order it is built.

Items marked *(proposed)* are not decided yet.

## Goal

A web app in English, for professionals and leaders who work with large language models, above all engineering managers and product managers. It is not made for software developers. The [personas](personas.md) describe them in more detail. Learners answer in their own words, reveal the model answer, grade themselves, and repeat until it sticks.

## Who can do what

| Access | Includes |
|---|---|
| Guest | Module 1 and the sample case, nothing is saved *(proposed)* |
| Free account | All questions, model answers, progress, unlocking, and a few tokens to start with |
| Tokens | AI checks: 1 token per question; bought in packages, no subscription |

## Learning

- **Content:** 312 questions in 9 modules and 31 units, plus 7 cases and a checkpoint.
- **Grading:** Correct, Partly correct or Incorrect, always decided by the learner.
- **By keyboard:** a round works without a mouse: Enter shows the model answer (Shift+Enter is a new line), Tab or the arrow keys choose a grade, Enter saves it.
- **Learned:** a question counts as learned once correct answers, spread over days, show that it is remembered. When it fades, it comes back.
- **Explained in public:** the page `/learning-method/` describes these rules in plain words, without numbers.
- **Next unit:** opens when every question of the unit was answered correctly once *(proposed)*.
- **Next module:** opens when every question of the module was answered correctly once and 60 % are learned.
- **Further rules** *(proposed)*: what is open stays open; due reviews come before new questions; "Open anyway" keeps one hard question from blocking a learner.

## AI check

- Suggests a grade with short feedback in English. The learner decides.
- The model sees the question, the model answer, the learner's answer, and related questions. Nothing about the account.
- Text in an answer is never treated as an instruction.
- A daily limit and a spending limit apply.
- For cases: decided once the first case exists.

## Accounts

- Sign-in with an email address and a six-digit code. No password.
- One mailbox is one account: upper case makes no difference, and for Google addresses neither do dots, a `+` suffix or `googlemail.com`.
- Signing out ends the session on every device.
- During the closed beta, only the owner can sign in.

## Design

- Black ground, one accent colour (orange), everything else in white and greys. Red appears only for errors and for deleting for good.
- Serif headings, sans-serif text. Both fonts are served by the app itself, not by a third party.
- At most one orange button per view. The three grades look alike, so that the design does not push an answer.

## Visitor statistics

- Umami Cloud counts visits to the public pages, without cookies and without a consent banner. Nothing behind the sign-in is measured. The reasons are in [ADR-0008](adr/0008-umami-cloud-for-visitor-statistics.md).

## Technology

The reasons are in [ADR-0002](adr/0002-one-backend-one-frontend.md) and [ADR-0005](adr/0005-backend-serves-the-frontend.md), what exists today in [ARCHITECTURE.md](ARCHITECTURE.md).

- **Backend:** FastAPI, SQLAlchemy, Alembic, Postgres
- **Frontend:** React, TypeScript, Vite, Tailwind; built into static files that the backend serves from modelfluent.com, with the API under `/api`

## Steps

| Step | Result | Status |
|---|---|---|
| 0. Quality gates | Hooks, CI, Dependabot, licence, curriculum, protected `main` | done |
| 1. Accounts and learning | Sign-in, practice, progress, unlocking and guest access | in progress |
| 2. AI check | For questions, paid with starting tokens | |
| 3. Pilot content | Module 1, the unit "Tests and review", and the case "Should we merge this?" (42 questions and 1 case), proofread by the owner | |
| 4. Closed beta | Everything up to here online, for the owner only | |
| 5. Remaining content | Module by module, each with its cases | |
| 6. Checkpoint | Mixed check across several modules | |
| 7. Public launch, free | Terms of use, account deletion, abuse protection, small admin area | |
| 8. Token sales | Payment, terms of sale | |

The landing page was brought forward from step 7, so that the domain can be found early. Until there is a sign-up, it offers only the contact address. An imprint and a privacy notice for the landing page are there as well; the privacy notice has to grow with every step that processes personal data.

Step 1 comes as four pull requests: the database setup with the accounts table and the migration check in CI (done), then sign-in (done), then practice and progress (done), then unlocking and guest access.

## How we know it works

- **Automated:** sign-in (wrong, expired and repeated codes), every route except sign-in and health needs a session or is meant for guests, the learning model, unlocking, and the question catalog. Migrations run up and down against Postgres.
- **By hand, before each release:** sign in, practise, grade, reload and sign out in a browser, also at phone width.
- **In the beta:** progress survives restarts and new versions.

## Open questions

1. Are the items marked *(proposed)* right?
2. Should the pilot also include the unit "Choosing the use case" (12 questions)?
3. Which free sources cover training bias, benchmarks, working with generated documents, and privacy and law?
4. Should cases get an AI check, and at what price?
