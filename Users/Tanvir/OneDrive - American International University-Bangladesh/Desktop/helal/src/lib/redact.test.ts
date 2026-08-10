import { describe, expect, it } from 'vitest'

import { redact, REDACTED } from './redact'

/**
 * These are the highest-value tests in the foundation subsystem.
 *
 * The threat they guard is not a hacker — it is an engineer adding
 * `logger.info('enquiry received', { enquiry })` during a debugging session
 * and shipping it. That single line would write the name, organisation, email
 * address, phone number and full message body of a government official into a
 * third-party log sink, indefinitely.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §10.1 (threat model, priority 2)
 */
describe('redact', () => {
  describe('credential and PII removal', () => {
    it('removes credential values at the top level', () => {
      const result = redact({ username: 'ahrr', password: 'correct horse battery staple' })
      expect(result).toEqual({ username: 'ahrr', password: REDACTED })
    })

    it('removes enquiry PII at any depth', () => {
      const enquiry = {
        type: 'delivery',
        submission: {
          organisation: 'Ministry of Housing',
          contact: {
            name: 'A. Official',
            email: 'a.official@example.gov.bd',
            phone: '+8801700000000',
            message: 'We would like to discuss a project.',
          },
        },
      }

      expect(redact(enquiry)).toEqual({
        type: 'delivery',
        submission: {
          // Organisation is retained: it is business context, not personal data,
          // and it is genuinely useful when triaging a delivery failure.
          organisation: 'Ministry of Housing',
          contact: { name: REDACTED, email: REDACTED, phone: REDACTED, message: REDACTED },
        },
      })
    })

    it('matches key names case-insensitively', () => {
      const result = redact({ Email: 'x@y.z', AUTHORIZATION: 'Bearer abc', apiKey: 'k' })
      expect(result).toEqual({ Email: REDACTED, AUTHORIZATION: REDACTED, apiKey: REDACTED })
    })

    it('redacts inside arrays', () => {
      const result = redact({ recipients: [{ email: 'a@b.c' }, { email: 'd@e.f' }] })
      expect(result).toEqual({ recipients: [{ email: REDACTED }, { email: REDACTED }] })
    })

    it('does not mutate the input', () => {
      const input = { password: 'secret' }
      redact(input)
      expect(input.password).toBe('secret')
    })
  })

  describe('structural safety', () => {
    it('survives circular references', () => {
      const node: Record<string, unknown> = { id: 1 }
      node.self = node
      expect(redact(node)).toEqual({ id: 1, self: '[circular]' })
    })

    it('stops at the depth limit rather than recursing without bound', () => {
      const deep = { a: { b: { c: { d: {} } } } }
      const result = redact(deep, { maxDepth: 2 }) as Record<string, Record<string, unknown>>
      expect(result.a?.b).toBe('[max depth]')
    })

    it('truncates oversized strings', () => {
      const result = redact({ body: 'x'.repeat(50) }, { maxStringLength: 10 }) as { body: string }
      expect(result.body).toBe(`${'x'.repeat(10)}…[truncated]`)
    })

    it('caps array length and reports the remainder', () => {
      const result = redact({ items: [1, 2, 3, 4, 5] }, { maxArrayItems: 2 }) as { items: unknown[] }
      expect(result.items).toEqual([1, 2, '…3 more'])
    })

    it('never throws, whatever it is given', () => {
      const hostile = {
        get boom(): never {
          throw new Error('property access exploded')
        },
      }
      expect(() => redact(hostile)).not.toThrow()
      expect(redact(hostile)).toBe('[redaction failed]')
    })
  })

  describe('error serialisation', () => {
    it('omits the stack unless explicitly enabled', () => {
      const result = redact(new Error('boom')) as Record<string, unknown>
      expect(result.message).toBe('boom')
      expect(result.stack).toBeUndefined()
    })

    it('includes the stack when enabled for local development', () => {
      const result = redact(new Error('boom'), { includeStack: true }) as Record<string, unknown>
      expect(result.stack).toBeTypeOf('string')
    })

    it('redacts sensitive fields inside an error context', () => {
      const error = Object.assign(new Error('auth failed'), {
        code: 'UNAUTHENTICATED',
        context: { email: 'a@b.c', attempt: 3 },
      })
      const result = redact(error) as { code: string; context: Record<string, unknown> }
      expect(result.code).toBe('UNAUTHENTICATED')
      expect(result.context).toEqual({ email: REDACTED, attempt: 3 })
    })

    it('follows the cause chain', () => {
      const root = new Error('connection refused')
      const wrapper = new Error('database unavailable', { cause: root })
      const result = redact(wrapper) as { cause: Record<string, unknown> }
      expect(result.cause.message).toBe('connection refused')
    })
  })

  describe('primitives', () => {
    it.each([
      ['null', null, null],
      ['undefined', undefined, undefined],
      ['number', 42, 42],
      ['boolean', true, true],
    ])('passes %s through unchanged', (_label, input, expected) => {
      expect(redact(input)).toBe(expected)
    })

    it('stringifies bigint, which JSON.stringify cannot serialise', () => {
      expect(redact({ n: 9007199254740993n })).toEqual({ n: '9007199254740993' })
    })
  })
})
