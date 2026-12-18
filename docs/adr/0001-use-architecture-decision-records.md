# 0001. Use Architecture Decision Records

Status: Accepted

## Context

ModelFluent is built by one person, mostly with Claude Code. Every new session, and every later reader, starts without the reasons behind the code. Without a record, the reasons and the rejected alternatives are lost within weeks.

Options:

1. Only an architecture overview: simple, but it shows the result and not the reasons.
2. A published documentation site: one more build to maintain, with no reader who needs it.
3. One short file per decision, next to an overview of the current state.

## Decision

Option 3. Decisions are files in `docs/adr/`, numbered in order, in the format of `template.md`. `docs/ARCHITECTURE.md` describes what exists today.

Write an ADR when a technical decision is costly to reverse or would puzzle a later reader, in the pull request that makes the decision. Routine choices need none. Product decisions (who can do what, learning rules, prices) stay in `docs/plan.md`.

A test checks the form: numbering, sections, status, index and links. It cannot notice that an ADR is missing; the pull request checklist asks for that.

## Consequences

- Decisions are reviewed and versioned together with the code.
- A changed decision needs a new ADR that links to the old one, instead of an edit.
- The overview has to be updated whenever a part is added or removed.
