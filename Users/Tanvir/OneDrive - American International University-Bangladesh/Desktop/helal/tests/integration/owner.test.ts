import { PrismaClient } from '@prisma/client'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { verifyPassword } from '@/server/auth/password'
import { decodeRecoveryCodeHashes } from '@/server/auth/recovery-codes'
import { createOwnerAccount } from '@/server/services/owner.service'

import { resetDatabase } from './helpers/fixtures'

/**
 * Owner bootstrap.
 *
 * This is the only path that mints the account able to publish anything on the
 * site, and it runs exactly once in the system's life — from a terminal, under
 * pressure, on the day of launch. There is no second chance to notice that it
 * quietly did the wrong thing.
 *
 * The rules under test are the ones a reviewer would want proven before
 * handing over the credentials:
 *
 *   • Exactly one Owner, ever.
 *   • The password is hashed, never stored, and weak ones are refused.
 *   • The account arrives WITHOUT a second factor, so the guard forces
 *     enrolment on first sign-in.
 *   • The creation is in the audit log, in the same transaction.
 */

const db = new PrismaClient()

const STRONG = 'thicket-halyard-cobalt-mango-71'

afterAll(async () => {
  await db.$disconnect()
})

beforeEach(async () => {
  await resetDatabase(db)
})

describe('owner bootstrap', () => {
  it('creates an Owner with a hashed password and an audit trail', async () => {
    const result = await createOwnerAccount(db, {
      name: 'Abu Helal Rashid Reza',
      email: 'Owner@Example.COM',
      password: STRONG,
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return

    const user = await db.user.findUniqueOrThrow({ where: { id: result.id } })

    // Normalised on the way in, and that now carries the whole weight.
    // Postgres held this column as `citext`, so lookups were case-insensitive
    // whatever was stored. SQLite has no such type, so an address stored with
    // capitals would simply never be found again at sign-in.
    expect(user.email).toBe('owner@example.com')
    expect(user.role).toBe('OWNER')
    expect(user.isActive).toBe(true)

    // The password is not in the row in any recoverable form.
    expect(user.passwordHash).not.toContain(STRONG)
    expect(user.passwordHash.startsWith('$argon2id$')).toBe(true)
    expect(await verifyPassword(user.passwordHash, STRONG)).toBe(true)
    expect(await verifyPassword(user.passwordHash, `${STRONG}x`)).toBe(false)

    // No second factor yet — this is what forces enrolment at first sign-in.
    // If this ever starts arriving pre-enrolled, the secret was generated
    // somewhere it had to be displayed, and that is a finding, not a feature.
    expect(user.totpSecret).toBeNull()
    expect(user.totpEnabledAt).toBeNull()
    // A JSON string now, not an array — SQLite has no array type.
    expect(decodeRecoveryCodeHashes(user.recoveryCodeHashes)).toHaveLength(0)

    const audit = await db.auditLog.findFirst({
      where: { entityType: 'user', entityId: result.id },
    })
    expect(audit).not.toBeNull()
    expect(audit?.action).toBe('CREATE')
    // No actor, because there genuinely was none. An Owner row whose audit
    // entry claims a user created it would be a lie told by the first record
    // in the log.
    expect(audit?.actorId).toBeNull()
  })

  it('PERMITS EXACTLY ONE OWNER', async () => {
    const first = await createOwnerAccount(db, {
      name: 'First Owner',
      email: 'first@example.com',
      password: STRONG,
    })
    expect(first.ok).toBe(true)

    const second = await createOwnerAccount(db, {
      name: 'Second Owner',
      email: 'second@example.com',
      password: STRONG,
    })

    expect(second.ok).toBe(false)
    if (second.ok) return
    // The message has to name the incumbent — "an Owner already exists" without
    // saying which one leaves the operator with no next step.
    expect(second.reason).toContain('first@example.com')

    expect(await db.user.count()).toBe(1)
  })

  it('the DATABASE refuses a second Owner, not merely the service', async () => {
    // The test above proves the readable message. This proves the GUARANTEE.
    //
    // `createOwnerAccount` short-circuits on its own lookup, so it never
    // reaches the index — meaning the previous test would still pass if
    // `single_owner_account` were dropped in a migration or lost in a restore.
    // The rule has to hold against a writer that does not know it exists.
    await createOwnerAccount(db, {
      name: 'First Owner',
      email: 'first@example.com',
      password: STRONG,
    })

    await expect(
      db.user.create({
        data: {
          name: 'Smuggled Owner',
          email: 'smuggled@example.com',
          passwordHash: 'placeholder',
          role: 'OWNER',
        },
      }),
    ).rejects.toThrow()

    expect(await db.user.count({ where: { role: 'OWNER' } })).toBe(1)
  })

  it('refuses a password shorter than the policy minimum, and writes nothing', async () => {
    const result = await createOwnerAccount(db, {
      name: 'Abu Helal Rashid Reza',
      email: 'owner@example.com',
      password: 'short',
    })

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toMatch(/at least 12/i)

    // A partially-created account would be worse than none: it would occupy
    // the single-Owner slot and be unreachable.
    expect(await db.user.count()).toBe(0)
    expect(await db.auditLog.count()).toBe(0)
  })

  it('refuses an address that is already in use', async () => {
    await db.user.create({
      data: {
        name: 'Existing Editor',
        email: 'editor@example.com',
        passwordHash: 'placeholder',
        role: 'EDITOR',
      },
    })

    const result = await createOwnerAccount(db, {
      name: 'Abu Helal Rashid Reza',
      // Different case on purpose. With `citext` gone this collides only
      // because the service lowercases before looking up — the property moved
      // from the database to the code, so this test is now the thing holding
      // it, not a belt beside a brace.
      email: 'EDITOR@example.com',
      password: STRONG,
    })

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toMatch(/already uses that address/i)
    expect(await db.user.count()).toBe(1)
  })

  it('refuses an obviously malformed address before touching the database', async () => {
    const result = await createOwnerAccount(db, {
      name: 'Abu Helal Rashid Reza',
      email: 'not-an-address',
      password: STRONG,
    })

    expect(result.ok).toBe(false)
    expect(await db.user.count()).toBe(0)
  })

  it('refuses an empty name — the audit trail is signed with it', async () => {
    const result = await createOwnerAccount(db, {
      name: '   ',
      email: 'owner@example.com',
      password: STRONG,
    })

    expect(result.ok).toBe(false)
    expect(await db.user.count()).toBe(0)
  })
})
