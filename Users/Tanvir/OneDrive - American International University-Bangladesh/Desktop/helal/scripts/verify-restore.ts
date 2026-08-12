/**
 * Restore verification.
 *
 * Referenced by docs/runbooks/restore-from-backup.md. Run against a restored
 * copy BEFORE pointing the application at it.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE FAILURE THIS EXISTS TO CATCH
 *
 * A restore that silently lost the governance rules is worse than the incident
 * that caused it. The data looks right, the row counts look right, the site
 * comes back up — and the database will now happily publish an unconsented
 * testimonial or an uncleared defence project.
 *
 * With a single file that is less likely than it was under Postgres, because a
 * file copy takes the triggers with it. It is not impossible: a database
 * rebuilt by replaying migrations against exported rows, or reconstructed by a
 * tool that copies tables and indexes but not triggers, arrives looking
 * complete and enforcing nothing.
 *
 * Nobody would notice until it mattered.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Usage:  DATABASE_URL=file:../data/restored.db pnpm exec tsx scripts/verify-restore.ts
 */
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

/**
 * Every governance rule, by trigger name.
 *
 * Listed exhaustively rather than counted, so a missing rule is named. "38 of
 * 39" tells an operator at 2am nothing useful; "media_publication_preconditions
 * is missing" tells them exactly what is now unguarded.
 */
const REQUIRED_TRIGGERS = [
  // Row-level rules
  'testimonial_requires_written_consent_ins',
  'testimonial_requires_written_consent_upd',
  'project_requires_text_permission_ins',
  'project_requires_text_permission_upd',
  'flagship_requires_full_narrative_ins',
  'flagship_requires_full_narrative_upd',
  'project_years_ordered_ins',
  'project_years_ordered_upd',
  'restricted_imagery_requires_note_ins',
  'restricted_imagery_requires_note_upd',
  'media_publication_preconditions_ins',
  'media_publication_preconditions_upd',
  'portrait_requires_consent_ins',
  'portrait_requires_consent_upd',
  'press_excerpt_length_ins',
  'press_excerpt_length_upd',
  'press_published_requires_source_ins',
  'press_published_requires_source_upd',
  'enquiry_requires_privacy_consent_ins',
  'enquiry_requires_privacy_consent_upd',
  'in_progress_credential_has_no_end_year_ins',
  'in_progress_credential_has_no_end_year_upd',
  'redirect_not_circular_ins',
  'redirect_not_circular_upd',
  'redirect_status_code_valid_ins',
  'redirect_status_code_valid_upd',

  // Cross-table rules
  'trg_defence_imagery_clearance_ins',
  'trg_defence_imagery_clearance',
  'trg_no_estimated_stats_on_publish',
  'trg_no_estimated_stat_on_published_project_ins',
  'trg_no_estimated_stat_on_published_project',
  'trg_exif_stripped_on_project_media_ins',
  'trg_exif_stripped_on_project_media',
  'trg_exif_stripped_on_hero_ins',
  'trg_exif_stripped_on_hero',
  'trg_logo_rights_ins',
  'trg_logo_rights',

  // Audit immutability
  'trg_audit_log_immutable_upd',
  'trg_audit_log_immutable_del',
]

const REQUIRED_INDEXES = [
  'projects_slug_locale_active',
  'articles_slug_locale_active',
  'capabilities_slug_locale_active',
  'project_single_as_drawn',
  'project_single_as_built',
  'project_single_hero',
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

async function verifyTriggers(): Promise<void> {
  const rows = await db.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type = 'trigger'",
  )
  const present = new Set(rows.map((row) => row.name))
  const missing = REQUIRED_TRIGGERS.filter((name) => !present.has(name))

  record(
    `Governance rules (${String(REQUIRED_TRIGGERS.length - missing.length)}/${String(REQUIRED_TRIGGERS.length)})`,
    missing.length === 0,
    missing.length === 0 ? '' : `missing: ${missing.join(', ')}`,
  )
}

async function verifyIndexes(): Promise<void> {
  const rows = await db.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type = 'index'",
  )
  const present = new Set(rows.map((row) => row.name))
  const missing = REQUIRED_INDEXES.filter((name) => !present.has(name))

  record(
    `Indexes (${String(REQUIRED_INDEXES.length - missing.length)}/${String(REQUIRED_INDEXES.length)})`,
    missing.length === 0,
    missing.length === 0 ? '' : `missing: ${missing.join(', ')}`,
  )
}

/**
 * Proves a rule actually fires, rather than merely being listed.
 *
 * A trigger can exist and reference a column that a partial restore left
 * behind, or be attached to a table that was rebuilt underneath it. Attempting
 * a real violation is the only honest check.
 */
async function verifyRulesBite(): Promise<void> {
  try {
    await db.testimonial.create({
      data: {
        authorName: 'Restore probe',
        quote: 'probe',
        consentStatus: 'NONE',
        status: 'PUBLISHED',
        sortRank: 'zzz',
      },
    })
    // Reaching here means the write succeeded, which it must not.
    await db.testimonial.deleteMany({ where: { authorName: 'Restore probe' } })
    record('Consent rule enforces', false, 'an unconsented testimonial was accepted as PUBLISHED')
  } catch {
    record('Consent rule enforces', true, 'rejected an unconsented publish, as expected')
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

/**
 * Corruption check.
 *
 * New with SQLite and worth having: a file copied while it was being written
 * to, or one recovered from a failing disk, can be structurally damaged in
 * ways that only surface later on an unrelated query. `integrity_check` reads
 * the whole file and says so now.
 */
async function verifyIntegrity(): Promise<void> {
  const rows = await db.$queryRawUnsafe<{ integrity_check: string }[]>('PRAGMA integrity_check')
  const result = rows[0]?.integrity_check ?? 'no result'
  record('File integrity', result === 'ok', result === 'ok' ? '' : result)
}

async function main(): Promise<void> {
  console.log('Verifying restored database…\n')

  await verifyIntegrity()
  await verifyTriggers()
  await verifyIndexes()
  await verifyRulesBite()
  await verifyAuditImmutability()
  await verifyRowCounts()

  for (const check of checks) {
    console.log(`${check.ok ? '✓' : '✗'} ${check.label}${check.detail === '' ? '' : ` — ${check.detail}`}`)
  }

  const failed = checks.filter((check) => !check.ok)

  console.log('')
  if (failed.length > 0) {
    console.error(`${String(failed.length)} check(s) failed. DO NOT PROMOTE THIS RESTORE.`)
    process.exitCode = 1
    return
  }

  console.log('All checks passed.')
  console.log('Now run: ALLOW_DESTRUCTIVE_TESTS=true pnpm test:integration')
  console.log('against a COPY — that suite empties every table. It is the strongest')
  console.log('single check, because the governance tests fail immediately if any')
  console.log('rule is missing.')
}

main()
  .catch((error: unknown) => {
    console.error('Verification could not complete:', error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
