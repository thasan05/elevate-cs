# Architecture

Implementation companion to `04-TECHNICAL-ARCHITECTURE.md`. That document says
what was decided and why; this one says what actually exists and where.

---

## 1. Shape of the system

```
                      ┌──────────────────────────────────┐
   visitor  ────────► │  CDN edge — pre-rendered HTML    │
                      └───────────────┬──────────────────┘
                                      │ cache miss / dynamic
                      ┌───────────────▼──────────────────┐
                      │  middleware  CSP nonce, admin gate│
                      └───────────────┬──────────────────┘
                ┌─────────────────────┼─────────────────────┐
                ▼                     ▼                     ▼
      ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
      │ Server Components│  │  4 route handlers│  │  Server Actions  │
      │  (public pages)  │  │ health search    │  │   enquiry        │
      │                  │  │ revalidate email │  │                  │
      └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘
               └──────────────┬──────┴─────────────────────┘
                              ▼
                   ┌─────────────────────┐
                   │    repositories     │  ◄── the read boundary
                   │  scope · visibility │
                   └──────────┬──────────┘
                              ▼
                   ┌─────────────────────┐
                   │     PostgreSQL      │  ◄── the write boundary
                   │ CHECK + triggers    │      (governance constraints)
                   └─────────────────────┘
```

Two boundaries carry the system's guarantees:

- **Write boundary — the database.** Forbidden content cannot be _stored_ in a
  publishable state. CHECK constraints and triggers, in
  `prisma/migrations/…_governance_constraints/migration.sql`.
- **Read boundary — repositories.** Non-publishable content is never _read_
  into a page. `src/server/repositories/scope.ts`.

Both are necessary. A row can be legal to store and still wrong to render: a
draft, a soft-deleted item, a project whose clearance was withdrawn after
publication. The constraint fires only on write; the read path re-checks.

---

## 2. Request lifecycles

### A public page (the common case)

1. CDN serves pre-rendered HTML. **No database, no function invocation.**
2. On a miss, a Server Component calls a repository.
3. The repository applies `visibleProjectWhere(scope)` — soft delete,
   publication status, publication date, text permission.
4. `applyImageryPermission` strips media from projects whose imagery is not
   cleared, leaving the text and the restriction note.
5. Result cached under a tag (`project:{slug}`).

Production database load is near zero. Queries run at build and on publish, not
per request.

### A publish

1. `publishProject` verifies role (`OWNER` or `EDITOR`) and the optimistic lock.
2. Transaction: conditional `updateMany` on `updatedAt` + audit entry. Both or
   neither.
3. A `check_violation` is translated by `publish.service.ts` into editor-
   readable guidance.
4. **After commit**, `revalidateTag` purges the affected entries. Inside the
   transaction, a rollback would repopulate the cache from an uncommitted read.

### An enquiry

1. Server Action re-validates with the same Zod schema the client used.
2. Rate limit (Redis), then spam heuristics.
3. **Persist first.** The enquiry is durable before any email is attempted.
4. `after()` defers notification and acknowledgement — not `void`, which in a
   serverless runtime means the instance may be torn down before the promise
   settles and the mail never sends.
5. Suspected spam is stored with status `SPAM`, never rejected. A false
   positive is then recoverable rather than invisible.

---

## 3. Module boundaries

Enforced by ESLint (`eslint.config.mjs`), not by convention. Conventions decay.

| From          | May not import                               | Why                                                |
| ------------- | -------------------------------------------- | -------------------------------------------------- |
| `components/` | `features/`, `server/`                       | A primitive that knows a domain is not a primitive |
| `features/a`  | `features/b`                                 | Prevents the feature graph becoming a mesh         |
| `lib/`        | `next`, `react`, `server/`, `@prisma/client` | Keeps `lib/` pure and fast to test                 |
| anything      | `server/db/client`                           | Except `server/repositories/**`                    |

A note on the flat-config trap: `no-restricted-imports` options are **replaced**
by a later matching block, not merged. Each boundary block therefore repeats
every pattern that applies to it. The duplication is load-bearing — an earlier
version silently disabled two boundaries.

---

## 4. Caching

| Layer           | Holds                            | Invalidated by  |
| --------------- | -------------------------------- | --------------- |
| CDN edge        | Pre-rendered HTML                | Publish webhook |
| Next data cache | Query results, tagged per entity | `revalidateTag` |
| Redis           | Rate-limit counters only         | TTL             |

Publish-driven, not time-based. A time-based fallback exists only as a safety
net for a missed webhook.

Redis exists for rate limiting and nothing else. Serverless instances share no
memory, so in-process counters provide no protection. Do not find other uses
for it.

---

## 5. Where the security controls live

| Control                     | Location                                                      |
| --------------------------- | ------------------------------------------------------------- |
| EXIF stripping (priority 1) | `services/media.service.ts` — before upload, verified after   |
| Publication permission      | DB constraints + `repositories/scope.ts`                      |
| Field-level RBAC            | `scope.ts` → `OWNER_ONLY_FIELDS`                              |
| PII redaction               | `lib/redact.ts`                                               |
| Session revocation          | `auth/session.ts` — see ADR-015                               |
| Rate limiting               | `auth/rate-limit.ts` — fails open, see below                  |
| CSP                         | `middleware.ts` — nonce + `strict-dynamic`                    |
| Audit trail                 | `services/audit.service.ts`, append-only by grant and trigger |

Two trades stated openly:

- **The rate limiter fails open.** A Redis outage would otherwise lock everyone
  out of both the admin panel and the enquiry form. Acceptable only because the
  escalating account lockout is in Postgres and still applies.
- **Middleware is not the authorisation boundary.** The Edge runtime cannot
  reach Postgres, so it checks cookie _presence_ only. Every admin path must
  still call `requireSession`.

---

## 6. What is not built yet

Honest inventory, so nobody assumes coverage that does not exist.

| Missing                                | Consequence                                  |
| -------------------------------------- | -------------------------------------------- |
| Admin UI (shell, lists, forms, editor) | CMS is foundation only                       |
| Cloudinary upload adapter              | `media.service` processes but does not store |
| Scheduled-publish cron                 | `SCHEDULED` status is set but never promoted |
| Trash / restore UI                     | Soft delete works; nothing surfaces it       |
| React Email templates                  | Notifications are plain text                 |
| CI workflow                            | Every gate is specified, none runs           |
| Public pages                           | Phase 5 is backend foundation by design      |

**The most important gap:** the full media-pipeline integration test — real
geotagged JPEG in, verified metadata-free AVIF out. Until it exists, the
highest-consequence control in the system is argued rather than proven.
