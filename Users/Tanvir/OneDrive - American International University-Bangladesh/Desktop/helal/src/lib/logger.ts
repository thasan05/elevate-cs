import 'server-only'

import { serverEnv, isProduction } from './env.server'
import { redact } from './redact'

/**
 * Structured logger.
 *
 * Runtime-agnostic (Node and Edge) and dependency-free — `pino` and friends
 * assume Node streams, which the Edge runtime does not provide.
 *
 * Sanitisation is delegated to `@/lib/redact`; see that module for why the
 * separation exists. `console.*` is banned by lint rule everywhere else
 * precisely because it bypasses that step.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.11, §10.10
 */

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 } as const
export type LogLevel = keyof typeof LEVELS

export interface LogFields {
  /** Correlates a log line with the `requestId` returned to the caller. */
  requestId?: string
  userId?: string
  route?: string
  durationMs?: number
  [key: string]: unknown
}

interface LogRecord extends LogFields {
  level: LogLevel
  time: string
  msg: string
  err?: unknown
}

const threshold = LEVELS[serverEnv.LOG_LEVEL]
const redactOptions = { includeStack: !isProduction }

function emit(level: LogLevel, msg: string, fields: LogFields, error?: unknown): void {
  if (LEVELS[level] < threshold) return

  const record: LogRecord = {
    level,
    time: new Date().toISOString(),
    msg,
    ...(redact(fields, redactOptions) as LogFields),
  }
  if (error !== undefined) record.err = redact(error, redactOptions)

  const line = isProduction ? JSON.stringify(record) : formatForHumans(record)

  // Deliberate: this is the one module permitted to reach the console.
  if (level === 'error') console.error(line)
  else if (level === 'warn') console.warn(line)
  else console.log(line)
}

function formatForHumans(record: LogRecord): string {
  const { level, time, msg, ...rest } = record
  const stamp = time.slice(11, 23)
  const extras = Object.keys(rest).length > 0 ? ` ${JSON.stringify(rest, null, 2)}` : ''
  return `${stamp} ${level.toUpperCase().padEnd(5)} ${msg}${extras}`
}

export interface Logger {
  debug(msg: string, fields?: LogFields): void
  info(msg: string, fields?: LogFields): void
  warn(msg: string, fields?: LogFields): void
  error(msg: string, error?: unknown, fields?: LogFields): void
  /** Returns a logger with `boundFields` merged into every subsequent line. */
  child(boundFields: LogFields): Logger
}

function createLogger(boundFields: LogFields = {}): Logger {
  return {
    debug: (msg, fields) => {
      emit('debug', msg, { ...boundFields, ...fields })
    },
    info: (msg, fields) => {
      emit('info', msg, { ...boundFields, ...fields })
    },
    warn: (msg, fields) => {
      emit('warn', msg, { ...boundFields, ...fields })
    },
    error: (msg, error, fields) => {
      emit('error', msg, { ...boundFields, ...fields }, error)
    },
    child: (fields) => createLogger({ ...boundFields, ...fields }),
  }
}

export const logger = createLogger()
