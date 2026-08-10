# Abu Helal Rashid Reza — executive digital presence

Production website and content system for a civil engineering and construction
executive in Dhaka, delivering defence, government, commercial and residential
projects.

**Status: backend foundation.** Public pages are not built yet — see
[what is not built](docs/architecture.md#6-what-is-not-built-yet).

---

## Start here

| You are             | Read                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| A developer joining | [`docs/onboarding.md`](docs/onboarding.md) — 30 minutes to your first PR    |
| The site owner      | [`docs/cms-manual/`](docs/cms-manual/README.md) — plain language, no jargon |
| Reviewing decisions | [`docs/adr/`](docs/adr/) — start at 013                                     |
| Looking for the map | [`docs/architecture.md`](docs/architecture.md)                              |
| On call             | [`docs/runbooks/`](docs/runbooks/)                                          |

---

## Quick start

```bash
pnpm install
cp .env.example .env.local     # then fill it in
pnpm env:check
pnpm db:migrate && pnpm db:seed
pnpm dev
```

---

## Three things that make this codebase unusual

Read these before concluding something is a bug.

### 1. Governance is enforced by the database, not by documentation

Several publication rules here are ethical and legal commitments rather than
preferences. They live as `CHECK` constraints and triggers in
`prisma/migrations/…_governance_constraints/`, so they cannot be forgotten,
worked around, or lost when the application layer is rewritten.

The database will refuse to publish:

- a testimonial without recorded written consent **and** the signed document
- a project without written clearance from the client to describe it
- defence or government imagery marked cleared with no clearance document attached
- a statistic sourced as _estimated_
- an image that has not been re-encoded to remove embedded metadata
- an organisation's insignia without recorded usage rights

Proven by `tests/integration/governance.test.ts`. **If those seven tests fail,
the CMS does not ship.**

### 2. EXIF stripping is a security control, not hygiene

Drone imagery carries GPS coordinates by default, and a meaningful share of this
portfolio is cantonments, a naval base and a border-guard headquarters.
Publishing geotagged aerial imagery of military installations would happen
entirely by accident, because EXIF is invisible in every normal viewing
workflow.

Every image is re-encoded **before** it reaches storage — not stripped on
delivery, which would leave a geotagged original at rest in a third-party
bucket. The output is verified clean before upload.

### 3. The seed does not make the site look finished

28 projects, every fact traceable to the client's résumé. **Most have no years**
— the résumé dates employment, not projects, and inferring one from the other
would be fabrication. **Every defence and government project is unpublishable**,
because no clearance has been sought from any client organisation.

That is the accurate state of the project, not a seed defect.

---

## Stack

Next.js (App Router) · TypeScript strict · PostgreSQL + Prisma · Auth.js with
database-validated sessions ([ADR-015](docs/adr/0015-hybrid-jwt-session.md)) ·
Cloudinary · Resend · Upstash Redis (rate limiting only) · Zod · Vitest ·
Playwright.

Deliberately **not** installed: charting library, map library, UI component
library, client state manager. Each was declined with a reason — see
`04-TECHNICAL-ARCHITECTURE.md` §1.14. The absence of third-party scripts is
what makes the Content-Security-Policy genuinely strict rather than nominally
strict.

---

## Specification

The four phase documents in this directory are the source of truth for
_why_ things are the way they are.

|                                |                                                                     |
| ------------------------------ | ------------------------------------------------------------------- |
| `02-DESIGN-SYSTEM.md`          | Creative direction, colour, typography, grid, motion, accessibility |
| `03-UI-UX-BLUEPRINT.md`        | All 15 routes, page by page                                         |
| `04-TECHNICAL-ARCHITECTURE.md` | Stack decisions, data model, security, deployment                   |
| `docs/adr/`                    | Decisions made during implementation, with rejected alternatives    |

---

## Commands

```bash
pnpm dev  build  start
pnpm typecheck  lint  format
pnpm test                 # unit — fast
pnpm test:integration     # needs a disposable database, see below
pnpm db:migrate  db:seed  db:studio  db:reset
pnpm env:check
```

The integration suite **truncates every table**. It refuses to run unless
`ALLOW_DESTRUCTIVE_TESTS=true`, and refuses outright if `DATABASE_URL` looks
like production. The content in that database exists nowhere else.

---

## Before production

- [ ] Custom domain email — the résumé's personal Gmail must not be published
- [ ] Professional or city-only address — **the residential address is never published**
- [ ] Confirm PMP status: held, or in progress
- [ ] Publication clearance obtained per project, in writing
- [ ] Insignia usage rights confirmed per organisation
- [ ] SPF, DKIM and DMARC on the sending subdomain
- [ ] Database and functions co-located in the region nearest Dhaka
- [ ] **First backup restore drill completed and recorded**
- [ ] Privacy and Terms reviewed by a qualified Bangladeshi legal professional
