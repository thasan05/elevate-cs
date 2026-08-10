import 'server-only'

import { db } from '@/server/db/client'

/**
 * Health probes.
 *
 * Exists so `/api/health` does not import the Prisma client directly — the
 * boundary rule caught that and it was right to. A route handler reaching past
 * the repository layer is the exact habit the rule prevents, and "it is only a
 * SELECT 1" is how the first exception always gets argued.
 */

/**
 * Confirms the database is reachable and answering.
 *
 * `SELECT 1` deliberately: it exercises connection, authentication and the
 * query path without depending on any table existing, so it stays meaningful
 * during a migration.
 */
export async function pingDatabase(): Promise<void> {
  await db.$queryRaw`SELECT 1`
}
