import 'server-only'

/**
 * Encoding for the stored recovery-code hashes.
 *
 * ── WHY THIS MODULE EXISTS ───────────────────────────────────────────────
 * Under Postgres the column was `String[]`. SQLite has no array type, and
 * Prisma will not emulate one, so the hashes are stored as a JSON string.
 *
 * That could have been `JSON.parse` scattered across the three places that
 * touch the column. It is a module instead because the failure modes are
 * asymmetric and quiet:
 *
 *   • Parsing garbage throws inside the sign-in path. Recovery codes are used
 *     by someone who has already lost their phone; throwing there turns a bad
 *     day into a locked account. `decode` therefore never throws — a value it
 *     cannot read becomes an empty list, which fails the code check honestly
 *     rather than crashing the request.
 *
 *   • A non-array JSON value (`"null"`, `"{}"`, `"5"`) parses successfully and
 *     then behaves nothing like a list. The shape is checked, not assumed.
 *
 * The column default is `'[]'`, so a freshly created user decodes to an empty
 * list without any special case.
 */

export function encodeRecoveryCodeHashes(hashes: readonly string[]): string {
  return JSON.stringify(hashes)
}

export function decodeRecoveryCodeHashes(stored: string): string[] {
  try {
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    // Filtered rather than trusted: one malformed entry must not poison the
    // comparison for the other nine.
    return parsed.filter((entry): entry is string => typeof entry === 'string')
  } catch {
    return []
  }
}
