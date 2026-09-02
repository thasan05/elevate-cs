# Deploying to Vercel

Follow this once. Every later deploy is `git push`.

---

## Why the database changes

The site develops against a SQLite **file** at `data/site.db`. That cannot run
on Vercel: its filesystem is read-only apart from `/tmp`, and each request may
hit a different short-lived instance. Reads might work from a bundled copy;
**every write would fail or vanish** — enquiries, content edits, accounts.

**Turso** is the same database reached over the network. The schema, the
migrations and all 39 governance triggers are unchanged; only the transport
differs, and the code picks it from the URL scheme. Nothing to switch on.

- `file:...` → local file, no token
- `libsql://...` → Turso, token required

`env.ts` refuses the mismatched combinations at startup, because a hosted URL
with no token connects fine and then fails at the first query — a green build,
rendered pages, and every read a 500.

---

## 1. Create the Turso database

Install the CLI, sign up, and create it in a region near Dhaka:

```bash
curl -sSfL https://get.tur.so/install.sh | bash
turso auth signup
turso db create ahrr --location bom
```

`bom` is Mumbai — the same region as `vercel.json` pins the functions to. A US
default adds roughly 250ms to every uncached query and quietly destroys the
interaction budget while every dashboard stays green.

Get the two values you need:

```bash
turso db show ahrr --url
turso db tokens create ahrr
```

---

## 2. Create the schema, then move the content

Point the migrations at Turso and run them. This creates the tables, the
indexes and every governance trigger:

```bash
turso db shell ahrr < <(pnpm exec prisma migrate diff \
  --from-empty --to-schema-datamodel prisma/schema.prisma --script)
```

Simpler and preferred — apply the real migration files, so the migration
history matches:

```bash
DATABASE_URL="libsql://…" DATABASE_AUTH_TOKEN="…" pnpm db:migrate:deploy
```

Then either seed it fresh:

```bash
DATABASE_URL="libsql://…" DATABASE_AUTH_TOKEN="…" pnpm db:seed
```

…or push the local database up, content and all:

```bash
sqlite3 data/site.db .dump > dump.sql
turso db shell ahrr < dump.sql
```

**Verify before trusting it.** This is the check that a half-applied migration
did not leave the database ungoverned:

```bash
DATABASE_URL="libsql://…" DATABASE_AUTH_TOKEN="…" \
  pnpm exec tsx scripts/verify-restore.ts
```

Expect 39 of 39 governance rules and 7 of 7 indexes.

---

## 3. Supporting services

Three are required. All have free tiers that comfortably cover this site.

| Service           | For                                    | Why it cannot be skipped                                                                                                                           |
| ----------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cloudinary**    | Images and documents                   | Vercel cannot store uploads. Already wired.                                                                                                        |
| **Upstash Redis** | Rate limiting                          | Sign-in lockout and enquiry throttling. It fails **open** if unreachable, so the site works without it — and brute-force protection quietly stops. |
| **Resend**        | Enquiry notifications, password resets | An enquiry that is stored but never notified looks like "nobody contacts me through the website".                                                  |

Resend needs SPF, DKIM and DMARC on the sending domain. Without them the
acknowledgement lands in spam, which is worse than not sending one.

---

## 4. Environment variables

In the Vercel project, **Settings → Environment Variables**. Generate every
secret with `openssl rand -base64 48` — never reuse one.

| Variable                                             | Value                                                                                                      |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                       | `libsql://ahrr-….turso.io`                                                                                 |
| `DATABASE_AUTH_TOKEN`                                | from `turso db tokens create`                                                                              |
| `AUTH_SECRET`                                        | generated, 32+ chars                                                                                       |
| `AUTH_URL`                                           | `https://your-domain.com`                                                                                  |
| `AUTH_TOKEN_PEPPER`                                  | generated. Rotating it invalidates every outstanding reset link — that is the intended emergency behaviour |
| `IP_HASH_SALT`                                       | generated                                                                                                  |
| `REVALIDATE_SECRET`                                  | generated                                                                                                  |
| `CRON_SECRET`                                        | generated. Vercel sends this on cron calls; without it anyone can trigger a purge                          |
| `NEXT_PUBLIC_SITE_URL`                               | `https://your-domain.com`                                                                                  |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN`                  | from Upstash                                                                                               |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | from Cloudinary                                                                                            |
| `RESEND_API_KEY`                                     | from Resend                                                                                                |
| `EMAIL_FROM`                                         | `Abu Helal Rashid Reza <no-reply@your-domain.com>`                                                         |
| `EMAIL_ENQUIRY_RECIPIENT`                            | where enquiries go                                                                                         |
| `RESEND_WEBHOOK_SECRET`                              | from Resend                                                                                                |

`AUTH_URL` must be `https://`. The session cookie's `Secure` flag and
`__Secure-` prefix are derived from that scheme — set it to `http://` and
Chrome silently refuses to store the cookie, so sign-in appears to succeed and
bounces straight back.

`SENTRY_DSN` and `NEXT_PUBLIC_ANALYTICS_DOMAIN` are optional.

---

## 5. Deploy

```bash
vercel --prod
```

Or connect the GitHub repository in the Vercel dashboard and push to `main`.

`vercel.json` already pins functions to `bom1` and registers four cron jobs.
Cron requires a Vercel **Pro** plan; on Hobby they simply never run, and the
consequences are silent — scheduled posts stay unpublished, the trash never
empties, and the 24-month enquiry retention the privacy notice promises stops
being honoured. If you stay on Hobby, call the routes from an external
scheduler instead, passing `CRON_SECRET` as a bearer token.

---

## 6. Create the Owner account

Nothing can be edited until this exists.

```bash
DATABASE_URL="libsql://…" DATABASE_AUTH_TOKEN="…" pnpm create-owner
```

It runs from your machine against the production database, prompts for a name,
email and password, and refuses to run without a terminal. Then sign in at
`https://your-domain.com/admin/sign-in`, complete the forced two-factor
enrolment, and **save the ten recovery codes** — they are shown once and are
the only way back in if the phone is lost.

---

## After the first deploy

- [ ] Sign in and reach the dashboard
- [ ] Send a test enquiry from `/contact` and confirm the email arrives
- [ ] Set the real contact address under **Settings** — `enquiries@example.com`
      is live until you do
- [ ] Confirm `/admin` is `noindex` (it is, at three layers)
- [ ] Set up a nightly Turso backup: `turso db shell ahrr .dump > backup.sql`

Turso keeps point-in-time recovery on paid tiers. On the free tier, a dump you
take yourself is the only backup that exists.
