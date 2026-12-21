# 0006. Sign-in with an email code, sessions in the database

Status: Accepted

## Context

Learners sign in with an email address and a six-digit code, without a password; signing out ends the session on every device (product decisions, see the plan). The backend serves the frontend from the same origin ([ADR-0005](0005-backend-serves-the-frontend.md)).

Two things are open: how a short code stays safe, and how the app recognises a signed-in browser. For the second:

1. A signed token (JWT) in a cookie: no lookup for the token itself, but ending sessions needs a version number per account in the database anyway.
2. A random token in a cookie, and a table of sessions: one lookup per request, and deleting a row ends the session.
3. An external sign-in service: less code, but one more company gets the addresses of all learners.

## Decision

Option 2. The cookie holds a random 256-bit token, the database only its hash. The cookie is `__Host-`, `HttpOnly`, `Secure` and `SameSite=Lax`, and lasts 30 days. Signing out deletes all sessions of the account.

A code works once, for 10 minutes and for five tries. Only the newest one of an address counts. An address gets at most one code a minute and five an hour. The database holds an HMAC of the code, keyed with `SECRET_KEY`.

Only addresses in `ALLOWED_EMAILS` can sign in, and an empty list means nobody. Other addresses get the same answers as allowed ones.

Emails go out through Resend, with a plain HTTP call.

## Consequences

- A leaked database contains no usable code or session.
- A new `SECRET_KEY` makes open codes useless, sessions stay.
- No protection against forged requests from other sites is needed beyond `SameSite=Lax`, as long as no `GET` route changes anything.
- Anyone who knows an allowed address can use up its codes for an hour, and so keep the learner from signing in on a new device. Existing sessions are not affected.
- There is no limit per IP address: addresses off the list cost almost nothing. That changes when the list goes; abuse protection is part of the public launch in the plan.
- Expired codes and sessions are deleted whenever an allowed address asks for a code, not by a separate job.
