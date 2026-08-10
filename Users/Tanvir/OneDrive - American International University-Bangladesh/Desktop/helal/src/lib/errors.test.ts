import { describe, expect, it } from 'vitest'

import {
  ForbiddenError,
  InternalError,
  NotFoundError,
  RateLimitError,
  UnsupportedMediaTypeError,
  ValidationError,
  isAppError,
  normalizeError,
} from './errors'

describe('error taxonomy', () => {
  describe('public bodies never leak internals', () => {
    it('reduces an unknown throw to a generic internal error', () => {
      const normalised = normalizeError(new Error('Prisma: relation "users" does not exist at line 42'))
      const body = normalised.toPublicBody('req_abc')

      expect(body.error.code).toBe('INTERNAL_ERROR')
      expect(body.error.message).not.toContain('Prisma')
      expect(body.error.message).not.toContain('users')
      expect(body.error.requestId).toBe('req_abc')
    })

    it('keeps diagnostic context out of the public body', () => {
      const error = new NotFoundError('Project', 'bns-sher-e-bangla')
      const body = error.toPublicBody('req_1')

      expect(error.context).toEqual({ resource: 'Project', identifier: 'bns-sher-e-bangla' })
      expect(JSON.stringify(body)).not.toContain('bns-sher-e-bangla')
    })

    it('does not reflect a client-supplied content type back to the caller', () => {
      const error = new UnsupportedMediaTypeError('image/svg+xml;<script>', ['image/jpeg'])
      const body = error.toPublicBody('req_2')

      expect(JSON.stringify(body)).not.toContain('script')
      expect(body.error.details).toEqual({ allowed: ['image/jpeg'] })
    })

    it('gives the same message for forbidden regardless of resource existence', () => {
      // A distinguishable 403 vs 404 is an enumeration oracle.
      expect(new ForbiddenError({ resourceExists: true }).publicMessage).toBe(
        new ForbiddenError({ resourceExists: false }).publicMessage,
      )
    })
  })

  describe('operational classification drives alerting', () => {
    it.each([
      [new ValidationError({ field: 'email' }), true],
      [new NotFoundError('Project'), true],
      [new RateLimitError(60), true],
      [new InternalError('unexpected'), false],
    ])('classifies %s correctly', (error, expected) => {
      expect(error.isOperational).toBe(expected)
    })
  })

  describe('helpers', () => {
    it('identifies application errors', () => {
      expect(isAppError(new ValidationError({}))).toBe(true)
      expect(isAppError(new Error('plain'))).toBe(false)
      expect(isAppError('a string')).toBe(false)
    })

    it('passes an existing AppError through unchanged', () => {
      const original = new NotFoundError('Project')
      expect(normalizeError(original)).toBe(original)
    })

    it('handles a non-Error throw', () => {
      const normalised = normalizeError({ weird: true })
      expect(normalised.code).toBe('INTERNAL_ERROR')
      expect(normalised.context.thrownType).toBe('object')
    })

    it('preserves the original as a cause for the log sink', () => {
      const root = new Error('socket hang up')
      expect(normalizeError(root).cause).toBe(root)
    })
  })

  describe('rate limiting exposes retry guidance', () => {
    it('returns retryAfterSeconds in public details', () => {
      expect(new RateLimitError(90).toPublicBody('req_3').error.details).toEqual({ retryAfterSeconds: 90 })
    })
  })
})
