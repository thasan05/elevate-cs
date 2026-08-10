/**
 * Error taxonomy.
 *
 * Two audiences, deliberately separated:
 *
 *   • The **caller** receives `{ code, message, details?, requestId }` where
 *     `message` is always safe to render in the UI.
 *   • The **log sink** receives the full error including `context` and the
 *     original `cause`.
 *
 * Nothing from `context` or `cause` is ever serialised toward a client. Stack
 * traces, SQL fragments and file paths are a reconnaissance gift to an
 * attacker and meaningless to a Ministry official filling in a contact form.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §7.4, §10.1
 */

export const ERROR_CODES = [
  'VALIDATION_FAILED',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'PAYLOAD_TOO_LARGE',
  'UNSUPPORTED_MEDIA_TYPE',
  'EXTERNAL_SERVICE_UNAVAILABLE',
  'INTERNAL_ERROR',
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

/** Structured, non-sensitive metadata safe to return to the caller. */
export type PublicErrorDetails = Record<string, string | number | boolean | string[]>

/** Diagnostic metadata for logs only. Never serialised toward a client. */
export type ErrorContext = Record<string, unknown>

export interface PublicErrorBody {
  error: {
    code: ErrorCode
    message: string
    details?: PublicErrorDetails
    requestId: string
  }
}

export abstract class AppError extends Error {
  abstract readonly code: ErrorCode
  abstract readonly httpStatus: number

  /**
   * `true` for errors that are an expected part of operating the system
   * (validation, not-found, rate limits). `false` marks a genuine defect.
   *
   * The distinction drives alerting: operational errors are counted, defects
   * page someone. Without it, a noisy 404 crowds out a real incident.
   */
  readonly isOperational: boolean = true

  /** Safe to display verbatim. Subclasses must keep this free of internals. */
  abstract readonly publicMessage: string

  readonly context: ErrorContext
  readonly details: PublicErrorDetails | undefined

  protected constructor(
    message: string,
    options: { context?: ErrorContext; details?: PublicErrorDetails; cause?: unknown } = {},
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause })
    this.name = new.target.name
    this.context = options.context ?? {}
    this.details = options.details
    Error.captureStackTrace(this, new.target)
  }

  toPublicBody(requestId: string): PublicErrorBody {
    return {
      error: {
        code: this.code,
        message: this.publicMessage,
        ...(this.details ? { details: this.details } : {}),
        requestId,
      },
    }
  }
}

// ---------------------------------------------------------------------------
// Concrete errors
// ---------------------------------------------------------------------------

export class ValidationError extends AppError {
  readonly code = 'VALIDATION_FAILED'
  readonly httpStatus = 400
  readonly publicMessage = 'Some of the information provided is not valid.'

  constructor(details: PublicErrorDetails, context?: ErrorContext) {
    super('Input validation failed', { details, ...(context ? { context } : {}) })
  }
}

export class UnauthenticatedError extends AppError {
  readonly code = 'UNAUTHENTICATED'
  readonly httpStatus = 401
  readonly publicMessage = 'You need to sign in to continue.'

  constructor(context?: ErrorContext) {
    super('Authentication required', context ? { context } : {})
  }
}

export class ForbiddenError extends AppError {
  readonly code = 'FORBIDDEN'
  readonly httpStatus = 403
  /**
   * Deliberately identical whether the resource is absent or merely
   * off-limits. A distinguishable response is an enumeration oracle.
   */
  readonly publicMessage = 'You do not have permission to do that.'

  constructor(context?: ErrorContext) {
    super('Authorization denied', context ? { context } : {})
  }
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND'
  readonly httpStatus = 404
  readonly publicMessage = 'That item could not be found.'

  constructor(resource: string, identifier?: string) {
    super(`${resource} not found`, {
      context: { resource, ...(identifier === undefined ? {} : { identifier }) },
    })
  }
}

export class ConflictError extends AppError {
  readonly code = 'CONFLICT'
  readonly httpStatus = 409

  constructor(
    readonly publicMessage: string,
    context?: ErrorContext,
  ) {
    super(publicMessage, context ? { context } : {})
  }
}

export class RateLimitError extends AppError {
  readonly code = 'RATE_LIMITED'
  readonly httpStatus = 429
  readonly publicMessage = 'Too many requests. Please wait a moment and try again.'

  constructor(
    readonly retryAfterSeconds: number,
    context?: ErrorContext,
  ) {
    super('Rate limit exceeded', {
      details: { retryAfterSeconds },
      ...(context ? { context } : {}),
    })
  }
}

export class PayloadTooLargeError extends AppError {
  readonly code = 'PAYLOAD_TOO_LARGE'
  readonly httpStatus = 413
  readonly publicMessage = 'That file is larger than the maximum allowed size.'

  constructor(limitBytes: number, actualBytes: number) {
    super('Upload exceeds size limit', {
      details: { limitBytes, actualBytes },
      context: { limitBytes, actualBytes },
    })
  }
}

export class UnsupportedMediaTypeError extends AppError {
  readonly code = 'UNSUPPORTED_MEDIA_TYPE'
  readonly httpStatus = 415
  readonly publicMessage = 'That file type is not accepted.'

  constructor(detectedType: string, allowed: readonly string[]) {
    super('Rejected upload content type', {
      details: { allowed: [...allowed] },
      // The detected type stays in context: echoing a client-controlled value
      // back into a response is a needless reflection surface.
      context: { detectedType },
    })
  }
}

export class ExternalServiceError extends AppError {
  readonly code = 'EXTERNAL_SERVICE_UNAVAILABLE'
  readonly httpStatus = 502
  readonly publicMessage = 'A required service is temporarily unavailable. Please try again shortly.'
  override readonly isOperational = false

  constructor(service: string, cause?: unknown) {
    super(`External service failed: ${service}`, { context: { service }, cause })
  }
}

export class InternalError extends AppError {
  readonly code = 'INTERNAL_ERROR'
  readonly httpStatus = 500
  readonly publicMessage = 'Something went wrong on our side. The problem has been recorded.'
  override readonly isOperational = false

  constructor(message: string, cause?: unknown, context?: ErrorContext) {
    super(message, { cause, ...(context ? { context } : {}) })
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError
}

/**
 * Coerces anything thrown into a typed `AppError`.
 *
 * Unknown throws collapse to `InternalError`, whose public message reveals
 * nothing. This is the single choke point that guarantees the API never leaks
 * an unexpected stack trace, however deep the failure originated.
 */
export function normalizeError(thrown: unknown): AppError {
  if (isAppError(thrown)) return thrown
  if (thrown instanceof Error) return new InternalError(thrown.message, thrown)
  return new InternalError('Unknown error thrown', thrown, { thrownType: typeof thrown })
}
