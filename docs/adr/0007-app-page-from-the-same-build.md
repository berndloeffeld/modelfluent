# 0007. The app page comes from the same build as the static pages

Status: Accepted, amends [ADR-0004](0004-static-landing-page-without-javascript.md)

## Context

[ADR-0004](0004-static-landing-page-without-javascript.md) renders every page to HTML and throws the JavaScript away. The part behind the sign-in needs it.

Options:

1. A second entry point in Vite, with its own HTML file and its own bundle: the app does not carry the code of the static pages, but both have to be kept alike, and shared code ends up in further files that the static pages must not load.
2. One entry point and one bundle. The build step that writes the pages decides per page: static pages lose the script, interactive ones keep it.

## Decision

Option 2. A page in `frontend/src/pages.ts` can be marked `interactive`. `frontend/scripts/prerender.js` then leaves its root empty and its script in place, and asks search engines not to list it. The app is one such page, at `/app/`. The rest of ADR-0004 stays.

## Consequences

- The landing page and the legal pages still ship no JavaScript.
- A new page is one line in `pages.ts`.
- The app's bundle also contains the static pages, which is a few kilobytes.
- An unknown path stays a real 404. Once the app has several addresses below `/app/`, the backend has to answer them with the app page.
