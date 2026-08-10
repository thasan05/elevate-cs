import 'server-only'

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

function createClient(): PrismaClient {
  const client = new PrismaClient({
    // Query logging is an event, not stdout: it must pass through the redacting
    // logger. Prisma's built-in stdout logging would print parameter values,
    // which for this system means enquiry PII in plain text.
    log: isProduction
      ? [
          { emit: 'event', level: 'error' },
          { emit: 'event', level: 'warn' },
        ]
      : [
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

  if (!isProduction) {
    client.$on('query', (event) => {
      // Slow-query surfacing during development. The threshold matches the
      // 200ms production alert so a regression is visible before it ships.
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
 * Postgres error codes surfaced by our own constraints and triggers.
 *
 * `23514` is `check_violation`, which both CHECK constraints and the
 * governance triggers raise. Mapping it to a domain error is what turns
 * "database rejected the write" into a message an editor can act on.
 */
export const PG_ERROR = {
  UNIQUE_VIOLATION: 'P2002',
  FOREIGN_KEY_VIOLATION: 'P2003',
  RECORD_NOT_FOUND: 'P2025',
  CHECK_VIOLATION: '23514',
  INSUFFICIENT_PRIVILEGE: '42501',
} as const
