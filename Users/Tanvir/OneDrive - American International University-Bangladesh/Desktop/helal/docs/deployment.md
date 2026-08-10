# Deployment

---

## 1. Environments

| Env              | Database                           | Data                | Indexed                                 |
| ---------------- | ---------------------------------- | ------------------- | --------------------------------------- |
| Local            | Local Postgres or a dev branch     | Seeded, synthetic   | n/a                                     |
| Preview (per PR) | **Ephemeral branch**, auto-created | Seeded, synthetic   | `noindex` + empty sitemap + robots deny |
| Staging          | Long-lived branch                  | **Anonymised** copy | `noindex`                               |
| Production       | Primary                            | Real                | Indexed                                 |

**Preview environments must never hold real enquiry data.** A production copy
behind a shareable preview URL is a PII breach — those rows contain the contact
details of government officials. Staging copies are anonymised by script, not
by intention.

Preview non-indexing has three independent mechanisms (meta directive, empty
sitemap, robots deny) because `robots.txt` is advisory and does not prevent
indexing of a page linked from elsewhere.

---

## 2. Region

**Functions and database must be co-located near Dhaka.** `vercel.json` pins
`bom1`; verify the database provider offers a matching region at provisioning.

A US-default database adds roughly 250ms to every uncached query and would
silently destroy the INP budget while every dashboard stayed green. Static
assets serve from the global edge regardless — the region governs cache misses,
admin traffic and form submissions.

Verify with a measured latency check, not by reading a config file.

---

## 3. Pipeline

Trunk-based. Short-lived branch → PR → preview + full CI → squash merge →
automatic production deploy. `main` is always deployable.

CI gates, all blocking:

```
static            typecheck · lint (--max-warnings=0) · format
test-unit         unit suite · EXIF stripping (named separately)
test-integration  migrate deploy · assert constraints exist · governance,
                  session and visibility suites
build-and-audit   build · bundle budget · axe (13 routes × 3 bp × 2 modes) · e2e
security          pnpm audit · gitleaks (full history)
```

The EXIF job is named separately so a failure is unmistakable in the checks
list. It is the priority-1 security control.

CI runs `migrate deploy`, never `db push`. A schema push skips the hand-authored
governance migration, and every governance test would then pass against a
database with no constraints — a false green that looks like success. A
`pg_constraint` count assertion guards it.

---

## 4. Migrations

Forward-only. Expand/contract for anything destructive. Applied in a pre-deploy
step; a failure aborts before traffic shifts. **On-demand backup before any
destructive migration.**

---

## 5. Rollback

| Failure         | Response                                                           | Time     |
| --------------- | ------------------------------------------------------------------ | -------- |
| Bad deploy      | Platform instant rollback                                          | < 1 min  |
| Bad migration   | Roll **forward** with a corrective migration                       | < 30 min |
| Data corruption | Point-in-time restore → [runbook](runbooks/restore-from-backup.md) | < 4 h    |
| Content mistake | CMS version restore — **client self-service**                      | < 2 min  |

---

## 6. Secrets

Platform environment variables, distinct per environment. **Preview never
receives production secrets** and uses a branch database.

`REVALIDATE_SECRET` and `CRON_SECRET` are deliberately separate — purging cache
and running arbitrary maintenance jobs are different privileges, and
compromising one must not grant the other.

Rotate annually and immediately on any personnel change. `.env.example`
documents every variable with no values; `pnpm env:check` validates before build.

---

## 7. Monitoring

Alert on: 5xx rate · **enquiry submission failures** (the only conversion path)
· **email bounce rate** (silent total failure) · failed scheduled job · failed
backup · certificate expiry · uptime · Core Web Vitals field regression.

Deliberately **not** on CPU or memory. This is a serverless application and
infrastructure metrics would be noise.

Sentry Session Replay stays **disabled** — it would capture enquiry form
contents, which is third-party PII.

A scheduled job that stops running raises no error. It is visible as an absence
of rows in `scheduled_jobs`, which is what the alert watches for.

---

## 8. Launch checklist

- [ ] Custom domain email — the résumé's personal Gmail must not be published
- [ ] Professional or city-only address — **the residential address is never published**
- [ ] SPF, DKIM, DMARC on the dedicated sending subdomain
- [ ] Region pairing verified by measured latency
- [ ] `pnpm env:check` clean in production
- [ ] CSP moved from report-only to enforcing, after a clean violation report
- [ ] **First backup restore drill completed and recorded**
- [ ] Cron jobs firing — confirm rows appear in `scheduled_jobs`
- [ ] Synthetic enquiry submitted end to end, notification received
- [ ] PMP status confirmed: held, or in progress
- [ ] Publication clearance obtained per project, in writing
- [ ] Insignia usage rights confirmed per organisation
- [ ] Privacy and Terms reviewed by a qualified Bangladeshi legal professional
- [ ] Manual NVDA and VoiceOver pass on the five core routes
- [ ] Field test on a real mid-range Android over 4G, in daylight

The last two cannot be automated and are not optional. Phase 2 flagged
dark-hero legibility in Dhaka daylight and scroll performance on mid-range
hardware as real risks for this audience; neither is observable in an emulator.
