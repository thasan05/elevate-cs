# ADR-013 — Phase 5 stack revisions

**Status:** Accepted
**Date:** 2026-08-06
**Supersedes (in part):** ADR-002 (Payload CMS), ADR-005 (Drizzle over Prisma), ADR-006 (R2 + Stream)

## Context

Phase 4 approved a stack chosen for minimum maintenance surface. The Phase 5
implementation brief names a partially different stack. Because Phase 5 also
instructs _"faithfully implement the approved architecture"_ and _"if you
discover a better engineering approach than originally planned, explain why
before making the change — do not proceed blindly"_, the divergence is
recorded here rather than resolved silently in either direction.

The client's explicit technology direction governs. What follows documents the
cost of each change so it is a known cost, not a discovered one.

## Decisions

### 1. Prisma replaces Drizzle — **low cost, accepted without reservation**

ADR-005 recorded this as a close call and named Prisma as a valid alternative.
Prisma's guided migrations and Studio are worth more on a project with a
single maintainer and a non-technical stakeholder than Drizzle's smaller
runtime. Studio in particular gives the maintainer a data browser at zero
build cost.

**Cost:** a slightly larger server runtime and a generated client in the build
step. Immaterial for a statically-rendered site whose production database load
is near zero.

### 2. Custom CMS replaces Payload — **high cost, accepted with the cost stated**

This is the expensive change, and it is the one worth reading twice.

Phase 4 §1.4 identified a bespoke CMS as _"the single largest ten-year
liability available to this project"_: roughly 6–10 weeks to build
authentication, RBAC, versioning, drafts, scheduling, media handling, trash
and bulk actions — all solved problems — followed by permanent maintenance of
that code by whoever inherits the project.

**What is genuinely gained:** exact fidelity to the design system in the admin
surface; no framework upgrade treadmill imposed by a third party; complete
control over the governance constraints, which are the most unusual part of
this system.

**What is lost:** the ~8 weeks, and the accumulated hardening of a widely-used
CMS. Every authentication and authorisation defect is now ours.

**Mitigations adopted in consequence:**

- Auth.js handles session and credential mechanics rather than hand-rolled
  cryptography (see decision 3).
- The seven governance integration tests from Phase 4 §13.3 become
  **mandatory before the CMS ships**, not merely planned.
- Every admin route is denied by default and allowed explicitly; the
  middleware fails closed.
- Field-level authorisation for the four permission fields is implemented and
  tested before any content-entry work begins.

**Reversal cost:** high once content exists. This decision should be confirmed
by the client in writing before the CMS subsystem starts.

### 3. Auth.js replaces Payload's built-in authentication

Follows necessarily from decision 2. Auth.js supplies session handling,
CSRF-protected callbacks and adapter-backed persistence; argon2id password
hashing, TOTP second factor, brute-force lockout and the audit trail remain
ours to implement per Phase 4 §4.

### 4. Cloudinary replaces Cloudflare R2 + Stream — **accepted with a monitoring flag**

R2 was chosen specifically because it bills **zero egress**, and Phase 2 §6.3
identifies drone photography as the highest-value image class for this brand —
an unbounded storage and bandwidth curve. Cloudinary bills both egress and
transformations.

Cloudinary does deliver real value in return: transformation, format
negotiation and responsive derivatives without a separate optimisation layer.

**Condition attached:** bandwidth and transformation spend is reviewed at the
90-day mark and again on Gallery activation. Migration is a loader swap plus
an asset re-upload, so this remains reversible.

**Unchanged and non-negotiable:** server-side re-encoding and **EXIF stripping
before storage**. Cloudinary can strip metadata on delivery, but the original
would retain GPS coordinates at rest. Aerial imagery of cantonments, a naval
base and a border-guard headquarters must not carry geolocation into any
third-party bucket. The stripping happens in our pipeline, before upload.
(Phase 4 §6.4 — priority-1 control, unaffected by this ADR.)

### 5. TanStack Query — **scoped to the admin surface only**

Approved for the CMS, where genuinely interactive list, filter and mutation
state exists. **Explicitly excluded from the public site**, which remains
server-rendered with no client data fetching. Phase 2 §9.11 sets a 120 KB
initial-JS budget for public routes; a client cache layer there would consume
it for no benefit, since the content is static.

### 6. shadcn/ui — **admin surface only**

Phase 4 §1.14 declined a component library for the public site because the
design system is bespoke and precise; a generic library would be fought rather
than used. That reasoning is unchanged for public routes.

The admin surface is different: it is internal, not brand-critical, and
velocity matters more than pixel authorship. shadcn/ui components are copied
into the repository rather than imported, so they can be aligned to the token
layer where it matters and left alone where it does not.

### 7. Framer Motion — **admin only, and sparingly**

Phase 2 §8 permits at most three scroll-linked effects and ≤24px travel on the
public site; CSS covers that. Framer Motion is available for admin
interactions only.

## Consequences

- Phase 4 §7.6 (locking down Payload's generated REST and GraphQL endpoints)
  becomes inapplicable — **and is replaced by a larger obligation**: we now own
  the entire admin API surface, so every endpoint requires explicit
  authentication, authorisation and rate limiting. The attack surface did not
  shrink; it changed owner.
- The build timeline extends by approximately 6–10 weeks.
- Phase 4 §16 risk 3 (Payload major upgrades) is retired. Phase 4 §16 risk 4
  (bus factor of one) **increases materially**, because there is now
  substantially more bespoke code to inherit. Documentation and ADR discipline
  matter more, not less.

## Unchanged by this ADR

Governance constraints as database CHECK constraints; EXIF stripping; soft
delete and audit logging; field-level RBAC on the four permission fields;
localisation enabled on day one; static-first public rendering; the four-
endpoint public API discipline; every performance, accessibility and security
budget.
