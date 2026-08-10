# Runbook — restore from backup

**Targets: RPO ≤ 5 minutes, RTO ≤ 4 hours.**

Run as a drill **every quarter**, and record the result. A backup that has
never been restored is a hypothesis, not a backup — and this is the single most
commonly falsified claim in production systems.

---

## Before you need it

| What                   | Where                                     | Retention  |
| ---------------------- | ----------------------------------------- | ---------- |
| Database, continuous   | Provider point-in-time restore            | 30 days    |
| Database, nightly dump | Object storage — **a different provider** | 90 days    |
| Media                  | Object versioning                         | 90 days    |
| Media, replicated      | Second region                             | 30 days    |
| Audit log export       | Cold storage                              | 24 months  |
| Code + config          | Git, plus one mirror                      | indefinite |

Two providers hold recoverable copies deliberately. A single-vendor account
suspension or billing failure is a real failure mode for a small project, and
it takes everything with it if all copies live in one place.

---

## Decide what actually happened

Restoring the whole database for a problem that affects one page is the wrong
call — it discards every legitimate edit since the incident.

| Symptom                          | Correct response                                                      | Time     |
| -------------------------------- | --------------------------------------------------------------------- | -------- |
| Client deleted or broke one item | **Version history / Trash in the CMS.** They can do it themselves.    | 2 min    |
| Bad deploy, data intact          | Platform rollback to the previous deployment                          | < 1 min  |
| Bad migration                    | Roll **forward** with a corrective migration. Never a down-migration. | < 30 min |
| Data corruption or mass deletion | Point-in-time restore — continue below                                | < 4 h    |
| Provider outage, data intact     | Wait. Post a status note. Do not restore.                             | —        |

**Only proceed past this point for genuine data loss.**

---

## Restore procedure

### 1. Stop the bleeding

Put the site into maintenance or leave the CDN serving stale pages. The public
site is pre-rendered and will keep serving from cache with no database at all —
use that. Do **not** let editors keep writing into a database you are about to
replace.

Establish the incident time as precisely as you can. The audit log is the best
source: find the last known-good action.

### 2. Restore to a NEW branch — never over the top

```bash
# Provider PITR to a new branch at the chosen timestamp
neonctl branches create --name restore-YYYYMMDD-HHMM --parent-timestamp <ISO8601>
```

Restoring in place destroys the evidence of what happened and removes any
chance of recovering rows written after the incident. Always restore beside the
damaged database, never onto it.

If PITR is unavailable, use the nightly dump:

```bash
createdb ahrr_restore
pg_restore --no-owner --no-privileges --dbname=ahrr_restore latest.dump
```

### 3. Verify before promoting

Do not skip this. A restore that silently lost the governance constraints is
worse than the incident.

```bash
DATABASE_URL=<restored> pnpm exec tsx scripts/verify-restore.ts
```

Check by hand as well:

- [ ] Row counts are plausible — projects, media, enquiries, audit entries.
- [ ] **Constraints survived.** `\d+ testimonials` must show
      `testimonial_requires_written_consent`. `pg_dump` restores these, but a
      partial or `--data-only` restore does not.
- [ ] **Triggers survived.** `\dft` should list the EXIF, clearance and
      estimated-statistic functions.
- [ ] The audit log is present and its immutability trigger is attached.
- [ ] A sample of media rows resolves to a real object in storage.
- [ ] `pnpm test:integration` passes against the restored database. **This is
      the strongest single check** — the seven governance tests will fail
      immediately if any constraint is missing.

### 4. Promote

Point `DATABASE_URL` and `DIRECT_DATABASE_URL` at the restored branch. Deploy.
Verify `/api/health` returns 200 with all probes passing. Run the smoke test.

### 5. Reconcile what was lost

Between the restore point and the incident, some legitimate work is gone.

- Enquiries in that window are **not recoverable from the database** — but they
  were emailed. Check the notification mailbox and re-enter them.
- Content edits in that window are lost. Check the audit log export for what
  changed and tell the client specifically what to redo. "Some recent changes
  were lost" is not an acceptable message; "your edits to these three projects
  between 14:00 and 16:20 were lost" is.

### 6. Write it up

Within 48 hours: what happened, what was lost, elapsed time versus the 4-hour
target, and what would have prevented it. File in `docs/runbooks/incidents/`.

---

## The quarterly drill

The drill is the point. Run it against a throwaway branch:

1. Restore the previous night's dump into a fresh branch.
2. Run the verification checklist above.
3. Run `ALLOW_DESTRUCTIVE_TESTS=true pnpm test:integration` against it.
4. **Record the elapsed time.**

Then append a line to the log below.

| Date      | Performed by | Elapsed | Result | Notes                                            |
| --------- | ------------ | ------- | ------ | ------------------------------------------------ |
| _pending_ |              |         |        | First drill is owed **before launch**, not after |

A failed or skipped drill is an incident in its own right. If the elapsed time
exceeds the 4-hour RTO, either the procedure or the target is wrong — fix
whichever it is, and record which.
