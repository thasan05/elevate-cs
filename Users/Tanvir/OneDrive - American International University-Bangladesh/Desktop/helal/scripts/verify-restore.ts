/**
 * Restore verification.
 *
 * Referenced by docs/runbooks/restore-from-backup.md. Run against a restored
 * branch BEFORE promoting it.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE FAILURE THIS EXISTS TO CATCH
 *
 * A restore that silently lost the governance constraints is worse than the
 * incident that caused it. The data looks right, the row counts look right,
 * the site comes back up — and the database will now happily publish an
 * unconsented testimonial or an uncleared defence project, because
 * `pg_restore --data-only`, a partial restore, or a hand-rolled dump/reload
 * brings the rows without the CHECK constraints and triggers.
 *
 * Nobody would notice until it mattered.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Usage:  DATABASE_URL=<restored> pnpm exec tsx scripts/verify-restore.ts
 */
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const REQUIRED_CONSTRAINTS = [
  'testimonial_requires_written_consent',
  'project_requires_text_permission',
  'flagship_requires_full_narrative',
  'project_years_ordered',
  'restricted_imagery_requires_note',
  'media_publication_preconditions',
  'portrait_requires_consent',
  'press_excerpt_length',
  'enquiry_requires_privacy_consent',
  'in_progress_credential_has_no_end_year',
  'redirect_not_circular',
]

const REQUIRED_FUNCTIONS = [
  'enforce_defence_imagery_clearance',
  'enforce_no_estimated_stats_on_publish',
  'enforce_no_estimated_stat_on_published_project',
  'enforce_exif_stripped_on_attach',
  'enforce_exif_stripped_on_hero',
  'enforce_logo_rights',
  'prevent_audit_mutation',
  'compute_role_duration',
  'touch_updated_at',
]

const REQUIRED_INDEXES = [
  'projects_search_idx',
  'articles_search_idx',
  'projects_slug_locale_active',
  'project_single_as_drawn',
  'project_single_as_built',
  'single_owner_account',
]

interface Check {
  label: string
  ok: boolean
  detail: string
}

const checks: Check[] = []

function record(label: string, ok: boolean, detail = ''): void {
  checks.push({ label, ok, detail })
}

async function verifyConstraints(): Promise<void> {
  const rows = await db.$queryRaw<{ conname: string }[]>`
    SELECT conname FROM pg_constraint WHERE contype = 'c'
  `
  const present = new Set(rows.map((row) => row.conname))
  const missing = REQUIRED_CONSTRAINTS.filter((name) => !present.has(name))

  record(
    `CHECK constraints (${String(REQUIRED_CONSTRAINTS.length - missing.length)}/${String(REQUIRED_CONSTRAINTS.length)})`,
    missing.length === 0,
    missing.length === 0 ? '' : `missing: ${missing.join(', ')}`,
  )
}

async function verifyTriggerFunctions(): Promise<void> {
  const rows = await db.$queryRaw<{ proname: string }[]>`
    SELECT proname FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
  `
  const present = new Set(rows.map((row) => row.proname))
  const missing = REQUIRED_FUNCTIONS.filter((name) => !present.has(name))

  record(
    `Trigger functions (${String(REQUIRED_FUNCTIONS.length - missing.length)}/${String(REQUIRED_FUNCTIONS.length)})`,
    missing.length === 0,
    missing.length === 0 ? '' : `missing: ${missing.join(', ')}`,
  )
}

async function verifyIndexes(): Promise<void> {
  const rows = await db.$queryRaw<{ indexname: string }[]>`
    SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
  `
  const present = new Set(rows.map((row) => row.indexname))
  const missing = REQUIRED_INDEXES.filter((name) => !present.has(name))

  record(
    `Indexes (${String(REQUIRED_INDEXES.length - missing.length)}/${String(REQUIRED_INDEXES.length)})`,
    missing.length === 0,
    missing.length === 0 ? '' : `missing: ${missing.join(', ')}`,
  )
}

/**
 * Proves a constraint actually fires, rather than merely existing.
 *
 * A constraint can be present but `NOT VALID`, in which case it exists in the
 * catalogue and enforces nothing on existing rows. Attempting a violation is
 * the only honest check.
 */
async function verifyConstraintsBite(): Promise<void> {
  try {
    await db.$executeRaw`
      INSERT INTO testimonials (id, "authorName", quote, "consentStatus", status, "sortRank", "createdAt", "updatedAt")
      VALUES (gen_random_uuid(), 'Restore probe', 'probe', 'NONE', 'PUBLISHED', 'zzz', now(), now())
    `
    // Reaching here means the write succeeded, which it must not.
    await db.$executeRaw`DELETE FROM testimonials WHERE "authorName" = 'Restore probe'`
    record('Consent constraint enforces', false, 'an unconsented testimonial was accepted as PUBLISHED')
  } catch {
    record('Consent constraint enforces', true, 'rejected an unconsented publish, as expected')
  }
}

async function verifyAuditImmutability(): Promise<void> {
  const entry = await db.auditLog.create({
    data: { action: 'EXPORT', entityType: 'RestoreProbe' },
  })

  try {
    await db.$executeRaw`UPDATE audit_log SET "entityType" = 'tampered' WHERE id = ${entry.id}`
    record('Audit log is append-only', false, 'an audit row was successfully modified')
  } catch {
    record('Audit log is append-only', true, 'rejected an update, as expected')
  }
}

async function verifyRowCounts(): Promise<void> {
  const [projects, media, enquiries, audit, users] = await Promise.all([
    db.project.count(),
    db.media.count(),
    db.enquiry.count(),
    db.auditLog.count(),
    db.user.count(),
  ])

  // Not thresholds — the operator compares these against what they expect.
  // An automated "looks plausible" check would give false comfort after a
  // partial restore.
  record(
    'Row counts',
    users > 0,
    `projects ${String(projects)}, media ${String(media)}, enquiries ${String(enquiries)}, audit ${String(audit)}, users ${String(users)}`,
  )
}

async function main(): Promise<void> {
  console.log('Verifying restored database…\n')

  await verifyConstraints()
  await verifyTriggerFunctions()
  await verifyIndexes()
  await verifyConstraintsBite()
  await verifyAuditImmutability()
  await verifyRowCounts()

  for (const check of checks) {
    console.log(`${check.ok ? '✓' : '✗'} ${check.label}${check.detail === '' ? '' : ` — ${check.detail}`}`)
  }

  const failed = checks.filter((check) => !check.ok)

  console.log('')
  if (failed.length > 0) {
    console.error(`${String(failed.length)} check(s) failed. DO NOT PROMOTE THIS RESTORE.`)
    console.error('Re-run the restore including schema objects, not data only.')
    process.exitCode = 1
    return
  }

  console.log('All checks passed.')
  console.log('Now run: ALLOW_DESTRUCTIVE_TESTS=true pnpm test:integration')
  console.log('That is the strongest single check — the governance tests fail immediately')
  console.log('if any constraint is missing.')
}

main()
  .catch((error: unknown) => {
    console.error('Verification could not complete:', error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
