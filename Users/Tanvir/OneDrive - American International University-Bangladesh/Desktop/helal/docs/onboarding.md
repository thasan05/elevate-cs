# Developer onboarding

**Target: your first correct pull request within 30 minutes.**

If it took longer, the fault is in this document — fix it as your first
contribution. Onboarding time is measured on the next hire and this file is
corrected from that observation, not from memory.

---

## 1. Setup (10 minutes)

```bash
git clone <repo> && cd <repo>
pnpm install
cp .env.example .env.local
```

Fill in `.env.local`. Generate every secret with:

```bash
openssl rand -base64 48
```

There is no database to install. The content lives in one SQLite file at
`data/site.db`, created by the commands below.

One rule: the integration suite EMPTIES every table, so it must never point at
the file you develop against. It refuses to run unless `DATABASE_URL` names a
test database, which is why the command below says `test.db`.

```bash
pnpm env:check          # validates configuration before anything else runs
pnpm db:migrate:deploy  # schema + governance rules
pnpm db:seed            # 28 projects, all résumé-traceable
pnpm dev
```

`pnpm env:check` exists so a malformed connection string costs you seconds
rather than surfacing as a confusing error after a successful build.

---

## 2. The five things that will surprise you

Read these before writing code. Each one is a decision that looks like a bug
until you know why it is there.

### 2.1 Most projects have no years, and that is correct

The seed populates 28 projects with `yearStart: null`. The client's résumé
dates _employment_, not _projects_. Inferring a project year from an employment
period would be fabrication, and this site's entire value is verifiable
precision.

**Do not "fix" this by filling in plausible years.**

### 2.2 Most projects will not publish, and that is also correct

Every defence and government project seeds as `DRAFT` with `PENDING`
permission. No publication clearance has been sought from any client
organisation. The database will refuse to publish them.

That is the accurate state of the project, not a seed defect.

### 2.3 The database refuses things the application allows

Governance rules live in `prisma/migrations/…_governance_constraints/`, not in
application code. Publishing an unconsented testimonial, an estimated
statistic, an un-stripped image or an uncleared defence project is refused by
a database trigger. Note that Prisma reports every one of these as
`P2003 Foreign key constraint violated` and discards the trigger's own message
— the refusal is real, the wording is not. `publish.service.ts` is what
explains the reason in English before anyone reaches that point.

If you hit one, read the message — `publish.service.ts` translates them into
plain guidance. Do not remove the constraint. `tests/integration/governance.test.ts`
will fail if you do, and those seven tests are the reason the constraints exist.

### 2.4 You cannot import the Prisma client

```ts
import { db } from '@/server/db/client' // ESLint error outside repositories
```

Only `src/server/repositories/**` may touch it. Repositories own soft-delete
filtering, publication-permission filtering and cache tagging. A query written
outside them will return deleted or restricted content — this has already
happened once, in `sitemap.ts`, and the lint rule caught it.

Other boundaries, all enforced by lint rather than convention:

| Rule                                | Meaning                                                         |
| ----------------------------------- | --------------------------------------------------------------- |
| `components/` ⇸ `features/`         | Primitives know nothing about domains                           |
| `features/a` ⇸ `features/b`         | Features are islands; share via `server/repositories` or `lib/` |
| `lib/` ⇸ `next`, `react`, `server/` | `lib/` is pure and unit-testable in isolation                   |
| anything ⇸ `server/db/client`       | Except repositories                                             |

### 2.5 `console.log` is a lint error

Use `logger` from `@/lib/logger`. It redacts credentials **and** enquiry PII —
names, organisations, email addresses, message bodies belonging to government
officials — before anything reaches a log sink. `console` bypasses that.

When logging an entity, log its `id` or `slug`, never its `name`. `name` is on
the redaction list precisely because it is usually a person's.

---

## 3. Where things live

```
src/lib/          pure utilities — no I/O, no framework
src/server/       server-only: db, repositories, services, auth, actions
src/features/     domain slices: components + queries + schemas
src/components/   design-system primitives only
src/app/          routes
prisma/           schema + migrations (governance SQL lives here)
docs/adr/         why decisions were made — read these before proposing changes
```

The one non-obvious rule: **repositories are the read boundary, constraints are
the write boundary.** Everything else is arrangement.

---

## 4. Commands

```bash
pnpm dev                  pnpm typecheck
pnpm lint                 pnpm format
pnpm test                 unit — fast, run on save
pnpm test:integration     needs a disposable DB, see below
pnpm db:studio            browse data
pnpm db:reset             wipe + migrate + seed
```

The integration suite **truncates every table** and refuses to run unless you
opt in:

```bash
ALLOW_DESTRUCTIVE_TESTS=true pnpm test:integration
```

It also refuses if `DATABASE_URL` contains `prod`, `live` or `main.`. That
guard is not a formality — the content in that database exists nowhere else.

---

## 5. Your first pull request

1. Branch: `feat/short-description`.
2. Make the change.
3. `pnpm typecheck && pnpm lint && pnpm test` — all three, all clean.
4. If you touched the schema, add an integration test. If you touched a
   governance rule, you almost certainly should not have.
5. If you made a decision a future engineer would question, write an ADR. They
   are numbered, short, and the _rejected alternatives_ are the valuable part.

Squash-merge to `main`. `main` is always deployable.

---

## 6. Reading order for context

The four phase documents in the repository root are the specification. You do
not need all of them, but you need the parts your work touches:

| If you are working on | Read                                               |
| --------------------- | -------------------------------------------------- |
| Anything visual       | `02-DESIGN-SYSTEM.md` §2 colour, §3 type, §4 grid  |
| A page or component   | `03-UI-UX-BLUEPRINT.md` — find your page, read A–M |
| Data, auth, infra     | `04-TECHNICAL-ARCHITECTURE.md` §3, §4, §10         |
| Anything at all       | `docs/adr/` — start at 013                         |

Two things worth internalising early, because they explain most of the unusual
decisions in this codebase:

- **The audience is government and defence procurement.** Precision, speed and
  sobriety beat cleverness every time.
- **A single fabricated fact or leaked permission would invalidate the whole
  site.** That is why the constraints exist, why EXIF stripping is a security
  control, and why the seed refuses to look finished.
