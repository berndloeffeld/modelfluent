# 0004. Static landing page without JavaScript

Status: Accepted, amended by [ADR-0007](0007-app-page-from-the-same-build.md) and [ADR-0008](0008-umami-cloud-for-visitor-statistics.md)

## Context

The landing page goes online before the app exists. Search engines, link previews and AI crawlers should read its text without running JavaScript, and it should load fast. It has no interaction beyond links.

Options:

1. Deliver it as the single-page app does: an empty HTML file that React fills in the browser.
2. Write it by hand as a separate HTML file: nothing to render, but the logo, the buttons and the design tokens exist twice.
3. Write it as React components and render it to HTML during the build, with or without the JavaScript that makes it interactive.

## Decision

Option 3, without the JavaScript. `npm run build` runs `frontend/scripts/prerender.js` after Vite: it renders the page into `dist/index.html` and removes the script. `npm run dev` still renders it in the browser.

## Consequences

- The full text is in the HTML, and the page ships no JavaScript.
- The page shares its components and design tokens with the app to come.
- State, effects and event handlers have no effect on the landing page in production, although they work in development.
- Look at this again when the app itself is built (step 1 of the plan): it needs its JavaScript, so the build then has to produce the landing page and the app as separate HTML files.
