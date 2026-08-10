# API

The public HTTP surface is **four endpoints**, plus one authenticated cron
entry point. That is a security property, not brevity for its own sake: every
endpoint that does not exist cannot be attacked, rate-limited, versioned,
documented or broken.

Everything else is Server Components (reads) and Server Actions (writes).

---

## 1. Why so little

| Operation     | Mechanism                   | Reason                                                                  |
| ------------- | --------------------------- | ----------------------------------------------------------------------- |
| Page reads    | RSC → repository → Postgres | No client fetch, no endpoint, no bundle cost                            |
| Mutations     | Server Actions              | Framework CSRF protection; no hand-written endpoint                     |
| Filter / sort | URL params, server-rendered | Phase 3 requires shareable URLs; also removes the need for a filter API |
| Search        | `GET /api/search`           | Genuinely needs to be callable from the browser                         |

---

## 2. Endpoints

### `GET /api/search`

Public, read-only. `?q=` (2–100 chars), `?locale=en|bn`.

Returns published, permission-cleared results grouped by type. **Never** returns
drafts, soft-deleted rows, or projects whose `textPermission` is not `GRANTED` —
the visibility predicates are repeated inline in the raw SQL because it cannot
reuse `visibleProjectWhere`, and they must stay in sync with it. Without them,
search becomes a side door onto uncleared content.

Rate limit 30/min/IP. Edge-cached 60s.

### `POST /api/revalidate`

HMAC-signed. Purges cache tags on publish.

The signature covers **timestamp and body** — signing the body alone permits
unlimited replay of a captured request. ±5 minute window, constant-time
comparison. The raw body is read and verified _before_ parsing, so no JSON
parser runs over unauthenticated input.

Rejection reasons are logged, never returned: telling a caller their signature
was "stale" rather than "mismatched" is a free hint.

### `GET /api/health`

App version, commit SHA, dependency probes. Returns **503** when degraded, not
200-with-a-flag — monitors alert on status codes, and a degraded system
reporting 200 pages nobody.

Used by uptime monitoring and by the post-deploy smoke test, which rolls back
automatically on failure.

### `POST /api/webhooks/email`

Signature-verified bounce and complaint ingestion. Alerts on bounce rate: an
enquiry that submits successfully but lands in spam is a **silent total failure**
of the site's only conversion path.

### `GET /api/cron/[job]`

Bearer-token authenticated, constant-time comparison. Returns **404** — not 401 —
to an unauthenticated caller, so its existence is not disclosed.

Jobs: `promote-scheduled`, `purge-trash`, `purge-enquiries`,
`refresh-role-durations`, `collapse-redirects`. Schedules in `vercel.json`.

A failure returns 500 deliberately: a non-2xx is what makes the platform's cron
monitoring alert, and returning 200 with an error body would leave the failure
invisible — the exact silence these jobs exist to prevent.

---

## 3. Conventions

**Errors** — one envelope everywhere:

```
{ "error": { "code": "RATE_LIMITED", "message": "…", "details": {…}, "requestId": "…" } }
```

`code` is a stable machine string. `message` is always safe to display.
`requestId` also appears in the `x-request-id` header, so a user quoting a
reference lands on the exact log line.

**Internal errors never leak a stack trace, SQL fragment or file path.**
`normalizeError` is the single choke point that guarantees it, however deep the
failure originated.

**Filtering and sorting** — allowlisted fields only. Never interpolate a
client-supplied string into `ORDER BY`; map to a fixed set of permitted columns.
This is where otherwise-safe ORM code usually introduces injection.

**Caching** — static pages `s-maxage=31536000, stale-while-revalidate` (the edge
holds until revalidated); search `s-maxage=60`; everything authenticated
`private, no-store`.

**Versioning** — none. Four endpoints, one first-party consumer. Version by path
(`/api/v1/`) if a client portal ever introduces external consumers. Premature
versioning is overhead.

---

## 4. Server Actions

Same rules as endpoints, with one that is easy to skip and never optional:

> **Every Server Action re-validates its input server-side with the same Zod
> schema the client used.** Client validation is a UX affordance and provides
> zero security.

One schema per form, imported by both sides. Divergence between two copies is a
vulnerability, so there is only one.

Two further conventions worth knowing before writing one:

- **Deferred work uses `after()`, never a bare `void`.** A floating promise in a
  serverless runtime may never settle — the instance can be frozen the moment
  the response returns. This already cost one silent bug in the enquiry path.
- **Field-level authorisation asserts on _changed_ fields, not submitted ones.**
  A form posts everything it renders, including fields the user can see but not
  edit. Asserting on presence would refuse an Editor for submitting a value they
  never touched.

---

## 5. Rate limits

| Surface                      | Limit                              |
| ---------------------------- | ---------------------------------- |
| Login (per account / per IP) | 5 per 15 min / 20 per 15 min       |
| Password reset               | 3/hour per address, 10/hour per IP |
| Enquiry                      | 3/hour per IP, 5/day per email     |
| Search                       | 30/min per IP                      |

Counters live in Redis because serverless instances share no memory — an
in-process limiter here would provide essentially no protection.

**The limiter fails open.** A Redis outage would otherwise lock everyone out of
both the admin panel and the enquiry form, turning a dependency outage into a
total site outage. This is acceptable _only_ because the escalating account
lockout is in Postgres and still applies. Brute-force protection degrades; it
does not vanish.
