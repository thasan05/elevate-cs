import 'server-only'

import { PrismaLibSQL } from '@prisma/adapter-libsql'
import { PrismaClient } from '@prisma/client'

import { isProduction, serverEnv } from '@/lib/env.server'
import { logger } from '@/lib/logger'

/**
 * Prisma client singleton.
 *
 * IMPORT BOUNDARY: only `src/server/repositories/**` may import this module.
 * Enforced by ESLint (`DB_CLIENT_BOUNDARY`). Repositories own soft-delete
 * filtering, publication-permission filtering and cache tagging — a query that
 * bypasses them is how deleted or restricted content reaches a public page.
 *
 * The `globalThis` cache prevents connection exhaustion during development,
 * where hot reload would otherwise construct a new client on every edit.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §2.3 rule 4, §2.4
 */

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

/**
 * Whether the connection string points at hosted libSQL rather than a file.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY BOTH ARE SUPPORTED
 *
 * A local `file:` database is the right thing to develop against: no account,
 * no network, and `pnpm db:setup` produces one in a second. It cannot be
 * deployed to Vercel, whose filesystem is read-only apart from `/tmp` and
 * whose instances are short-lived — a write would either fail or land on a
 * copy that disappears with the instance.
 *
 * Turso is the same database reached over the network, so the schema, the
 * migrations and all 39 governance triggers are unchanged. Only the transport
 * differs, and it is chosen by the URL scheme so there is no flag to set
 * wrongly: development stays on a file, production is whatever the platform's
 * environment says.
 * ══════════════════════════════════════════════════════════════════════════
 */
const usesRemoteDatabase =
  serverEnv.DATABASE_URL.startsWith('libsql://') ||
  serverEnv.DATABASE_URL.startsWith('https://') ||
  serverEnv.DATABASE_URL.startsWith('wss://')

/*
 * Two construction paths rather than one with a spread.
 *
 * Spreading either `{ adapter }` or `{ datasources }` into a single call looks
 * tidier and does not typecheck: Prisma's options are a `Subset<...>` narrowed
 * by what it sees, so a union of the two shapes is rejected for missing
 * `adapter` on the branch that has no adapter.
 *
 * The handlers are attached inline rather than through a helper for the same
 * family of reason — the `$on` event types are derived from the `log` option
 * passed to the constructor, so a helper taking a bare `PrismaClient` narrows
 * every event to `never`.
 */
function createClient(): PrismaClient {
  /*
   * Emitted as EVENTS rather than to stdout so logging passes through the
   * redacting logger. Prisma's built-in stdout logging prints parameter
   * values, which for this system means enquiry names, addresses and message
   * bodies in plain text in the platform log.
   */
  const client = usesRemoteDatabase
    ? new PrismaClient({
        log: [
          { emit: 'event', level: 'error' },
          { emit: 'event', level: 'warn' },
          { emit: 'event', level: 'query' },
        ],
        adapter: new PrismaLibSQL({
          url: serverEnv.DATABASE_URL,
          // `env.ts` refuses a hosted URL without a token at startup, so this
          // is present by the time anything constructs a client.
          authToken: serverEnv.DATABASE_AUTH_TOKEN ?? '',
        }),
      })
    : new PrismaClient({
        log: [
          { emit: 'event', level: 'error' },
          { emit: 'event', level: 'warn' },
          { emit: 'event', level: 'query' },
        ],
        datasources: { db: { url: serverEnv.DATABASE_URL } },
      })

  client.$on('error', (event) => {
    logger.error('prisma error', undefined, { target: event.target, detail: event.message })
  })

  client.$on('warn', (event) => {
    logger.warn('prisma warning', { target: event.target, detail: event.message })
  })

  /*
   * Slow-query surfacing.
   *
   * The `query` event is SUBSCRIBED in both environments so the two
   * constructor branches share one set of event types — omitting it from one
   * makes `$on` narrow to `never`. It is only ACTED ON outside production,
   * where a 200ms threshold matching the production alert means a regression
   * shows up before it ships.
   *
   * Never logged in production: the query text carries parameter values, and
   * for this system that means enquiry PII in the platform log.
   */
  if (!isProduction) {
    client.$on('query', (event) => {
      if (event.duration >= 200) {
        logger.warn('slow query', { durationMs: event.duration, query: event.query })
      }
    })
  }

  return client
}

export const db: PrismaClient = globalForPrisma.prisma ?? createClient()

if (!isProduction) globalForPrisma.prisma = db

/**
 * Error codes surfaced by our own rules.
 *
 * ── THE SQLITE CAVEAT, REPEATED HERE BECAUSE IT MATTERS ──────────────────
 * On Postgres a violated CHECK or trigger arrived as SQLSTATE `23514`. On
 * SQLite every governance trigger reaches the caller as Prisma's
 * `P2003 Foreign key constraint violated`, and the trigger's own message is
 * discarded — so this code CANNOT distinguish "you have no publication
 * clearance" from a genuine foreign-key error.
 *
 * That is why `publish.service.ts` pre-checks each rule and explains it in
 * English before anybody reaches the database. The codes below are still worth
 * keeping: the Postgres ones are harmless if unmatched, and leaving them
 * documents what the move cost.
 */
export const PG_ERROR = {
  UNIQUE_VIOLATION: 'P2002',
  FOREIGN_KEY_VIOLATION: 'P2003',
  RECORD_NOT_FOUND: 'P2025',
  /** Postgres only. Nothing raises this on SQLite — see the note above. */
  CHECK_VIOLATION: '23514',
  /** Postgres only. SQLite has no privilege system. */
  INSUFFICIENT_PRIVILEGE: '42501',
} as const
