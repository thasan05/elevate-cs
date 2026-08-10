# Database

Companion to `prisma/schema.prisma`. The schema states _what_; this states
_why_, and only the second kind of documentation is worth maintaining by hand.

An ERD and a column reference are generated in CI from the schema itself, so
they cannot drift.

---

## 1. The two boundaries

| Boundary  | Where                                                                           | Guarantees                                                  |
| --------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| **Write** | CHECK constraints and triggers in `prisma/migrations/…_governance_constraints/` | Forbidden content cannot be _stored_ in a publishable state |
| **Read**  | `src/server/repositories/scope.ts`                                              | Non-publishable content is never _read_ into a page         |

Both are necessary. A row can be legal to store and still wrong to render — a
draft, a soft-deleted item, or a project whose clearance was withdrawn _after_
publication. The constraint fires only on write; the read path re-checks.

---

## 2. Governance rules, and what they defend

These are ethical and legal commitments expressed as database objects. They are
in SQL rather than application code because application layers get rewritten
and the next team will not have read the brand documents.

| Rule                                                          | Object                                         | Defends against                                                                                                                                   |
| ------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Testimonial needs granted consent **and** the signed document | `testimonial_requires_written_consent`         | The résumé names two private referees with personal mobile numbers. Publishing them as endorsements would breach privacy and professional ethics. |
| Project needs written text clearance                          | `project_requires_text_permission`             | Describing a defence or government project the client never agreed to.                                                                            |
| Defence imagery needs an attached clearance document          | `enforce_defence_imagery_clearance`            | A tick-box is not evidence. If permission is ever questioned, the document plus the audit entry are the only proof.                               |
| No `ESTIMATED` statistic on a published project               | two triggers, both write directions            | One fabricated metric, caught by a procurement officer, invalidates every other claim on the site.                                                |
| Media needs alt text and `exifStripped`                       | `media_publication_preconditions`              | Drone imagery carries GPS by default; the portfolio includes cantonments and a naval base.                                                        |
| Un-stripped media cannot be attached at all                   | `enforce_exif_stripped_on_attach`, `…_on_hero` | An asset can reach a public page through a relation without ever being "published" itself.                                                        |
| Flagship sheet needs all three narrative sections             | `flagship_requires_full_narrative`             | A half-written case study looks worse than a complete short entry.                                                                                |
| Organisation logo needs granted usage rights                  | `enforce_logo_rights`                          | Army, Navy and BGB insignia may require permission.                                                                                               |
| Audit log is append-only                                      | privilege revocation **plus** trigger          | An audit trail the application can rewrite is not an audit trail.                                                                                 |

**If you add a governance rule, three other places need updating**, or the
editor meets it as a refusal rather than as a task:

1. `publish.service.ts` — the message that explains it
2. `attention.repository.ts` — the dashboard queue
3. `projects/[id]/page.tsx` → `collectBlockers` — the pre-publish list

---

## 3. Conventions

| Convention                                                          | Reason                                                                                        |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| UUID primary keys                                                   | Non-enumerable in public URLs                                                                 |
| `slug citext` unique **per locale**, partial on `deletedAt IS NULL` | A deleted item must not reserve its URL forever                                               |
| Soft delete everywhere                                              | Recovery from editor error; nothing is hard-deleted by a person                               |
| `timestamptz`, never bare `timestamp`                               | Always UTC                                                                                    |
| `sort_rank text`, lexicographic                                     | Reordering one item rewrites **one row**                                                      |
| FK `RESTRICT` by default, `CASCADE` only for owned children         | Deleting a sector must not silently delete projects                                           |
| Rich text as **JSON, never HTML**                                   | Portable across renderers, immune to stored XSS by construction, survives a front-end rewrite |

---

## 4. Localisation

Translation rows, not per-field JSONB — see [ADR-014](adr/0014-translation-rows-over-jsonb.md).

Every translatable entity carries `locale` and a self-referencing
`translationOf`. Adding Bangla is an `INSERT`, never a migration.

**Relations attach to the source row, not the translation.** A project's
capabilities, media and statistics are shared; only prose is translated. This
keeps the Expertise evidence counts correct across locales.

**Known limitation:** PostgreSQL ships no Bengali text-search configuration.
Bangla rows use `simple`, which does no stemming, and rely on trigram
similarity. This is the strongest argument for adopting a dedicated search
engine when localisation lands — a decision to revisit _then_, not now.

---

## 5. Migrations

Forward-only. Down-migrations are rarely tested, frequently wrong, and give
false confidence.

**Expand/contract for anything destructive:** add the column → dual-write →
backfill → switch reads → drop the old column in a _later_ release. This is
what makes zero-downtime deploys possible and stops a rollback meeting a schema
it cannot read.

The governance migration is **hand-authored SQL**. CI runs `migrate deploy`,
never `db push` — a schema push would skip it, and every governance test would
then pass against a database with no constraints. That false green is the worst
failure mode available here, so CI also asserts the constraints exist.

---

## 6. Operations

| Task             | Where                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------- |
| Restore          | [`runbooks/restore-from-backup.md`](runbooks/restore-from-backup.md)                   |
| Verify a restore | `scripts/verify-restore.ts` — attempts a violation, does not merely read the catalogue |
| Retention purges | `src/server/jobs/`                                                                     |
| Index review     | Quarterly, via `pg_stat_user_indexes`; unused indexes are a write-cost tax             |

**Region:** the database and the serverless functions must be co-located near
Dhaka. A US-default database adds roughly 250ms to every uncached query and
would silently destroy the INP budget while every dashboard stayed green.
Verify at provisioning; do not assume.
