import { beforeAll, describe, expect, it } from 'vitest'

beforeAll(() => {
  // eslint-disable-next-line no-restricted-properties -- test bootstrap, before the module under test is imported
  process.env.AUTH_TOKEN_PEPPER ??= 'test-pepper-value-at-least-32-characters-long!!'
})

const {
  consumeRecoveryCode,
  generateRecoveryCodes,
  generateToken,
  hashToken,
  normaliseRecoveryCode,
  verifyToken,
} = await import('./tokens')

describe('single-use tokens', () => {
  it('generates high-entropy, distinct tokens', () => {
    const tokens = new Set(Array.from({ length: 200 }, generateToken))
    expect(tokens.size).toBe(200)
    // 32 bytes base64url -> 43 characters.
    expect(generateToken()).toHaveLength(43)
  })

  it('hashes deterministically under the same pepper', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'))
    expect(hashToken('abc')).not.toBe(hashToken('abd'))
  })

  it('never stores the raw token', () => {
    const token = generateToken()
    expect(hashToken(token)).not.toContain(token)
  })

  it('verifies a correct token and rejects everything else', () => {
    const token = generateToken()
    const stored = hashToken(token)

    expect(verifyToken(token, stored)).toBe(true)
    expect(verifyToken(generateToken(), stored)).toBe(false)
    expect(verifyToken('', stored)).toBe(false)
  })

  it('rejects a malformed stored hash without throwing', () => {
    expect(verifyToken('anything', 'not-hex')).toBe(false)
    expect(verifyToken('anything', '')).toBe(false)
  })
})

describe('recovery codes', () => {
  it('issues ten formatted codes with matching hashes', () => {
    const { plaintext, hashes } = generateRecoveryCodes()

    expect(plaintext).toHaveLength(10)
    expect(hashes).toHaveLength(10)
    for (const code of plaintext) expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/)
  })

  it('excludes characters that are mistranscribed off paper', () => {
    // I, L, O and U are omitted deliberately — these are read aloud or copied
    // by hand under stress, which is the only time they are ever used.
    const { plaintext } = generateRecoveryCodes(50)
    expect(plaintext.join('')).not.toMatch(/[ILOU]/)
  })

  it('accepts a code and removes it from the stored set', () => {
    const { plaintext, hashes } = generateRecoveryCodes()
    const target = plaintext[3] ?? ''

    const result = consumeRecoveryCode(target, hashes)

    expect(result.matched).toBe(true)
    expect(result.remaining).toHaveLength(9)
    expect(result.remaining).not.toContain(hashToken(target))
  })

  it('REFUSES THE SAME CODE TWICE', () => {
    const { plaintext, hashes } = generateRecoveryCodes()
    const target = plaintext[0] ?? ''

    const first = consumeRecoveryCode(target, hashes)
    const second = consumeRecoveryCode(target, first.remaining)

    expect(first.matched).toBe(true)
    expect(second.matched).toBe(false)
    expect(second.remaining).toHaveLength(9)
  })

  it('tolerates the formatting a user actually types', () => {
    const { plaintext, hashes } = generateRecoveryCodes()
    const target = plaintext[1] ?? ''

    expect(consumeRecoveryCode(`  ${target.toLowerCase()}  `, hashes).matched).toBe(true)
    expect(normaliseRecoveryCode(' ab cde ')).toBe('ABCDE')
  })

  it('leaves the set untouched on a miss', () => {
    const { hashes } = generateRecoveryCodes()
    const result = consumeRecoveryCode('ZZZZZ-ZZZZZ', hashes)

    expect(result.matched).toBe(false)
    expect(result.remaining).toEqual(hashes)
  })
})
