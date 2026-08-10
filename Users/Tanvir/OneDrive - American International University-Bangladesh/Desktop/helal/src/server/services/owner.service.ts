import 'server-only'

import type { PrismaClient } from '@prisma/client'

import { isBreachedPassword } from '@/server/auth/breach'
import { hashPassword, validatePasswordPolicy } from '@/server/auth/password'

/**
 * Owner account creation.
 *
 * ── WHY THIS IS A SERVICE AND NOT JUST THE BODY OF THE SCRIPT ────────────
 * It started as the body of `scripts/create-owner.ts`. That put the only code
 * path capable of minting the account that can publish anything on this site
 * behind an interactive terminal prompt, where no test can reach it — so the
 * single-Owner rule, the audit write and the policy check were all unverified.
 *
 * Split out, the script keeps the part that genuinely needs a human (reading a
 * password without echoing it) and this keeps the part that has rules. Those
 * rules are covered by tests/integration/owner.test.ts.
 *
 * The client is passed in rather than imported so the tests can hand it their
 * own connection to the throwaway branch.
 */

export type CreateOwnerResult =
  | { ok: true; id: string; email: string }
  | { ok: false; reason: string }

export interface CreateOwnerInput {
  name: string
  email: string
  password: string
}

export async function createOwnerAccount(
  db: PrismaClient,
  input: CreateOwnerInput,
): Promise<CreateOwnerResult> {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()

  if (name === '') {
    return { ok: false, reason: 'A name is required — it appears on the audit trail of every change.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: 'That does not look like an email address.' }
  }

  // Checked before the constraint would refuse it. The partial unique index
  // `single_owner_account` is the guarantee; this is the readable message.
  const existingOwner = await db.user.findFirst({
    where: { role: 'OWNER', deletedAt: null },
    select: { email: true, createdAt: true },
  })

  if (existingOwner !== null) {
    return {
      ok: false,
      reason:
        `An Owner already exists: ${existingOwner.email} ` +
        `(created ${existingOwner.createdAt.toISOString().slice(0, 10)}). ` +
        'This system permits one. If it is locked out, reset its password; ' +
        'if it must be replaced, deactivate it first.',
    }
  }

  const taken = await db.user.findUnique({ where: { email }, select: { id: true } })
  if (taken !== null) return { ok: false, reason: 'An account already uses that address.' }

  const policy = await validatePasswordPolicy(input.password, isBreachedPassword)
  if (!policy.ok) return { ok: false, reason: policy.reason }

  const passwordHash = await hashPassword(input.password)

  // One transaction. An Owner that exists without the audit row recording its
  // creation is precisely the artefact an intruder would want to leave behind,
  // so the two facts are written together or not at all.
  const user = await db.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'OWNER',
        isActive: true,
        // Deliberately NOT set: totpSecret, totpEnabledAt. The account has no
        // second factor yet and the auth guard forces enrolment on first
        // sign-in. Generating the secret here would mean printing it to a
        // terminal, and in most shells into a scrollback buffer that outlives
        // the session.
        emailVerified: new Date(),
      },
      select: { id: true, email: true },
    })

    await tx.auditLog.create({
      data: {
        action: 'CREATE',
        entityType: 'user',
        entityId: created.id,
        // `actorId` stays null, which is the honest record: no user of this
        // system performed this. Provenance goes in the diff so the Owner row
        // does not appear to have created itself.
        diff: { role: { before: null, after: 'OWNER' }, via: 'create-owner script' },
      },
    })

    return created
  })

  return { ok: true, id: user.id, email: user.email }
}
