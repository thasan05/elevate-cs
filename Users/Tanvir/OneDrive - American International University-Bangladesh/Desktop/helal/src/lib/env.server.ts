import 'server-only'

import { parseServerEnv, type ServerEnv } from './env'

/**
 * Server-only environment access.
 *
 * The `server-only` import is a build-time tripwire: if any module reachable
 * from a client component imports this file, the build fails with an explicit
 * error rather than shipping secrets to the browser. That is a stronger
 * guarantee than a naming convention or a code review.
 *
 * Validation is performed once at module evaluation. In a serverless runtime
 * that means once per cold start — cheap, and it fails the instance
 * immediately rather than on the first request that happens to need the
 * missing value.
 */
export const serverEnv: ServerEnv = parseServerEnv()

export const isProduction = serverEnv.NODE_ENV === 'production'
export const isDevelopment = serverEnv.NODE_ENV === 'development'
export const isTest = serverEnv.NODE_ENV === 'test'
