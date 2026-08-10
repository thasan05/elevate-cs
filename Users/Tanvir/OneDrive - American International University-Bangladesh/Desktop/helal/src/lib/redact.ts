/**
 * Structural redaction for anything bound for a log sink.
 *
 * EXTRACTED FROM `logger.ts` DURING IMPLEMENTATION — reasoning recorded here
 * because it is a deliberate deviation from the file list in the approved
 * architecture (§2.2):
 *
 *   1. `logger.ts` carries `server-only` and validates the environment at
 *      import time. That made the most security-critical function in the
 *      subsystem reachable only through a module with two side effects,
 *      which is a poor unit-test surface for a control this important.
 *   2. Redaction is pure: input in, sanitised copy out. It belongs in `lib/`
 *      under the purity rule (§2.3 rule 5). Leaving it inside the logger
 *      required an eslint exception; extracting it removes the exception
 *      rather than documenting it.
 *   3. Single responsibility: the logger's job is levels, formatting and
 *      transport. Sanitisation is a separate concern with a separate test
 *      suite and a separate reason to change.
 *
 * This is the control that keeps enquiry PII — names, organisations, email
 * addresses and message bodies belonging to government officials — out of
 * every log line.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.11, §10.10
 */

/**
 * Keys whose values are replaced wholesale, matched case-insensitively on the
 * key name at any depth.
 *
 * Two groups: credentials (a leak is a compromise) and personal data (a leak
 * is a privacy breach). Both are redacted identically — there is no debugging
 * scenario that justifies either appearing in a log line.
 */
export const REDACTED_KEYS: ReadonlySet<string> = new Set([
  // Credentials and tokens
  'password',
  'newpassword',
  'currentpassword',
  'passwordhash',
  'token',
  'accesstoken',
  'refreshtoken',
  'sessiontoken',
  'secret',
  'apikey',
  'authorization',
  'cookie',
  'setcookie',
  'totp',
  'recoverycode',
  // Personal data carried by enquiry submissions
  'email',
  'emailaddress',
  'phone',
  'phonenumber',
  'message',
  'name',
  'fullname',
  'ip',
  'ipaddress',
])

export const REDACTED = '[redacted]'

export interface RedactOptions {
  /** Guards against unbounded recursion in ORM and framework objects. */
  maxDepth?: number
  maxArrayItems?: number
  maxStringLength?: number
  /** Include stack traces. Enabled outside production only. */
  includeStack?: boolean
}

const DEFAULTS = {
  maxDepth: 6,
  maxArrayItems: 20,
  maxStringLength: 2_000,
  includeStack: false,
} satisfies Required<RedactOptions>

/**
 * Returns a structurally-cloned, sanitised copy. Never mutates the input and
 * never throws — a logger that can throw turns a handled error into an
 * unhandled one, which is the worst possible failure mode for this module.
 */
export function redact(value: unknown, options: RedactOptions = {}): unknown {
  const config = { ...DEFAULTS, ...options }
  try {
    return walk(value, 0, new WeakSet(), config)
  } catch {
    return '[redaction failed]'
  }
}

function walk(
  value: unknown,
  depth: number,
  seen: WeakSet<object>,
  config: Required<RedactOptions>,
): unknown {
  if (value === null || value === undefined) return value

  switch (typeof value) {
    case 'string':
      return value.length > config.maxStringLength
        ? `${value.slice(0, config.maxStringLength)}…[truncated]`
        : value
    case 'number':
    case 'boolean':
      return value
    case 'bigint':
      return value.toString()
    case 'function':
    case 'symbol':
      return `[${typeof value}]`
    case 'undefined':
      return undefined
    case 'object':
      break
    default:
      return '[unserialisable]'
  }

  if (depth >= config.maxDepth) return '[max depth]'
  if (value instanceof Date) return value.toISOString()
  if (value instanceof Error) return walkError(value, depth, seen, config)

  const object = value
  if (seen.has(object)) return '[circular]'
  seen.add(object)

  if (Array.isArray(value)) {
    const visible = value.slice(0, config.maxArrayItems).map((item) => walk(item, depth + 1, seen, config))
    return value.length > config.maxArrayItems
      ? [...visible, `…${String(value.length - config.maxArrayItems)} more`]
      : visible
  }

  const output: Record<string, unknown> = {}
  for (const [key, nested] of Object.entries(object)) {
    output[key] = REDACTED_KEYS.has(key.toLowerCase()) ? REDACTED : walk(nested, depth + 1, seen, config)
  }
  return output
}

/**
 * Serialises an `Error`, including any `AppError` diagnostic fields.
 *
 * Uses structural duck-typing rather than importing `AppError`, so this module
 * stays dependency-free and the purity rule holds.
 */
function walkError(
  error: Error,
  depth: number,
  seen: WeakSet<object>,
  config: Required<RedactOptions>,
): Record<string, unknown> {
  const output: Record<string, unknown> = { name: error.name, message: error.message }

  if (config.includeStack && error.stack !== undefined) output.stack = error.stack

  const candidate = error as unknown as Record<string, unknown>
  for (const field of ['code', 'httpStatus', 'isOperational'] as const) {
    if (candidate[field] !== undefined) output[field] = candidate[field]
  }
  if (candidate.context !== undefined) {
    output.context = walk(candidate.context, depth + 1, seen, config)
  }
  if (error.cause !== undefined && depth < config.maxDepth) {
    output.cause = walk(error.cause, depth + 1, seen, config)
  }

  return output
}
