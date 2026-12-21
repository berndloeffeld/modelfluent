# 0008. Umami Cloud for visitor statistics

Status: Accepted, amends [ADR-0004](0004-static-landing-page-without-javascript.md)

## Context

The landing page is online early so that people find it. Without statistics nobody knows whether they do, or where they come from. The site has no consent banner and should not need one.

Options:

1. Umami Cloud: no cookies, free at this size, nothing to run. A script from a third party runs on our pages, and the provider is in the USA.
2. Umami on our own server: the same without the third party, but a second service and its database to run and update.
3. Counting in the server logs: no script, but bots and people are hard to tell apart, and the logs would need an evaluation of their own.

## Decision

Option 1. `frontend/scripts/prerender.js` adds Umami's script to the static pages when `UMAMI_WEBSITE_ID` is set during the build.

- **Never on an interactive page.** A script from a third party has the rights of the page, and at `/app/` people type their address, the code and later their answers.
- **Only on `modelfluent.com`** (`data-domains`), so other addresses of the same image are not counted.
- **The visitor identifier changes daily** (`data-salt-rotation`) instead of monthly, which is Umami's default.
- **Do Not Track is respected** (`data-do-not-track`).

The rest of ADR-0004 stays: the static pages are finished HTML and load none of our own JavaScript.

## Consequences

- The static pages load one script from a third party. They work the same when it is blocked, and those visits are missing from the numbers.
- Someone who returns on another day counts as a new visitor.
- What happens behind the sign-in is not measured. If that is needed, count it in the backend or decide again.
- The id is part of the build: changing it takes a new build. It is public in the HTML, but it is not kept in the repository.
- The privacy notice names Umami, what is processed and how long it is kept. It has to change with the plan at Umami or with these settings.
