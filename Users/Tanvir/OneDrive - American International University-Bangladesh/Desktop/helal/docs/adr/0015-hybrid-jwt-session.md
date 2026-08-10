# ADR-015 — Hybrid JWT + database session validation

**Status:** Accepted
**Date:** 2026-08-06
**Amends:** 04-TECHNICAL-ARCHITECTURE.md §4.4

## Context

Phase 4 §4.4 requires server-side session records with listing and immediate
revocation:

> "Server-side session records … The Owner can list and revoke active sessions
> — the recovery path if a laptop is lost."
> "Password change or role change revokes **all** sessions immediately."

During implementation of Subsystem 4 this collided with a constraint of the
chosen library: **Auth.js v5's Credentials provider does not support the
database session strategy.** Credentials sign-in forces the JWT strategy.

A stateless JWT cannot satisfy either requirement. The token is valid until it
expires regardless of what the database says. A dismissed editor keeps access.
A stolen laptop keeps access. A demoted user keeps their old role.

For a system holding defence and government project metadata, publication
permissions and enquiry PII, that is not an acceptable residual risk.

## Options considered

### A — Accept JWT-only, shorten expiry to ~15 minutes

Reduces the exposure window but does not close it, and forces re-authentication
several times a day on an admin panel used by three people. Trades real
usability for partial mitigation. Rejected.

### B — Abandon Auth.js; hand-roll session cookies

Full control, and the session model would be exactly what §4.4 specifies. But
it means owning cookie attributes, CSRF token issuance and verification, the
sign-in state machine, and the callback surface — precisely the code where
subtle mistakes are most expensive and least visible. Rejected: ADR-013 already
moved a large amount of solved-problem code in-house by replacing the CMS.
Doing it again for authentication compounds the bus-factor risk.

### C — Hybrid: Auth.js JWT carrying a session id, validated against the database

Auth.js keeps the parts it is good at. The JWT carries a `sid` claim
referencing a row in `sessions`. Every privileged request resolves that row and
checks: exists, not revoked, not expired, idle window not exceeded, absolute
window not exceeded, user still active, user not soft-deleted.

## Decision

**Option C.**

Implementation is `src/server/auth/session.ts`. Token lifetime is kept short
(2h idle, 8h absolute) so the stateless window stays small even if the database
check were somehow bypassed.

The lookup is wrapped in React `cache()`, so it executes once per request
rather than once per component that asks who the viewer is.

## Consequences

**Gained**

- Revocation is immediate and real. `revokeAllSessions(userId)` ends access
  now, not whenever tokens expire.
- Role changes take effect on the next request; the JWT's copy of the role is
  never trusted.
- Deactivating or soft-deleting a user locks them out immediately.
- Sessions are listable, with `ipHash`, user agent and last-seen — the recovery
  path §4.4 asks for.

**Paid**

- One indexed lookup per privileged request. At three editors this is
  immaterial; it would need revisiting at a scale this system will not reach.
- `session.ts` must be called on every admin path. **Middleware is not the
  boundary** — the Edge runtime has no database access, so `middleware.ts`
  performs a cookie _presence_ check only. This is stated in that file's header
  because it is exactly the assumption that produces an unguarded route in
  year two.
- `Session.token` became vestigial once the JWT began referencing `session.id`.
  Scheduled for removal.

## Verification

The following must be covered by integration tests before the CMS ships:

1. A revoked session is refused on the next request.
2. A role change is reflected on the next request, not on next sign-in.
3. A deactivated user is refused immediately.
4. A session past its idle window is refused even if `expiresAt` is future.
5. A valid JWT bearing a `sid` that does not exist is refused.

Item 5 is the one that catches a regression in the hybrid itself: if the
database check is ever removed, a forged or stale `sid` starts passing.
