'use server'

import { randomBytes } from 'node:crypto'
import { z } from 'zod'

import { hashPassword } from '@/server/auth/password'
import { generateToken, hashToken, resetTokenExpiry } from '@/server/auth/tokens'
import { db } from '@/server/db/client'
import { revokeAllSessions } from '@/server/auth/session'

import { runMutation, type MutationResult } from './mutation'

/**
 * Accounts.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE RULE THAT MATTERS MOST HERE IS THE ONE ABOUT LOCKING YOURSELF OUT
 *
 * There is exactly one Owner and no way to create another. If the Owner
 * demotes or deactivates themselves, nobody can restore them through the
 * interface — recovery means shell access to the database, at a moment when
 * the person who needs it is by definition locked out of everything.
 *
 * So every action here refuses to act on the account performing it. That is
 * not a nicety; it is the difference between a mis-click and an incident.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * ── NOBODY SETS ANOTHER PERSON'S PASSWORD ────────────────────────────────
 * Inviting someone creates the account with an unusable random hash and issues
 * a single-use setup link. The Owner passes the link on; the invitee chooses
 * their own password.
 *
 * The alternative — the Owner types a password and tells them — means a
 * credential that two people know, travelling through whatever channel was
 * convenient, and it is indistinguishable afterwards from a compromise.
 */

const ROLES = ['EDITOR', 'CONTRIBUTOR', 'VIEWER'] as const

const inviteSchema = z.object({
  name: z.string().trim().min(1, 'A name is required — it signs their entries in the audit log.').max(120),
  email: z.string().trim().toLowerCase().email('That is not a valid email address.'),
  // OWNER is absent deliberately. The role is limited to one account and is
  // not something to hand out from a dropdown.
  role: z.enum(ROLES),
})

export interface InviteResult {
  setupPath: string
  expiresAt: Date
}

export async function inviteUserAction(formData: FormData): Promise<MutationResult<InviteResult>> {
  return runMutation(formData, {
    entity: 'user',
    roles: ['OWNER'],
    schema: inviteSchema,
    action: 'CREATE',
    run: async (input) => {
      const existing = await db.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      })

      if (existing !== null) {
        throw new Error('An account already uses that address.')
      }

      // Random and immediately discarded. The account cannot be signed into
      // until the invitee sets their own password — an empty or predictable
      // hash would be an account with a known credential.
      const unusablePassword = await hashPassword(randomBytes(32).toString('base64url'))

      const token = generateToken()

      const user = await db.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash: unusablePassword,
          role: input.role,
          isActive: true,
          resetTokens: {
            create: { tokenHash: hashToken(token), expiresAt: resetTokenExpiry() },
          },
        },
        select: { id: true },
      })

      return {
        // Returned once, to be shown once. Only the hash is stored, so this
        // cannot be recovered — reissuing means a new invitation.
        setupPath: `/admin/set-password/${token}`,
        expiresAt: resetTokenExpiry(),
        userId: user.id,
      }
    },
  })
}

const roleSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(ROLES),
})

export async function changeRoleAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'user',
    roles: ['OWNER'],
    schema: roleSchema,
    action: 'PERMISSION_CHANGE',
    entityId: (input) => input.id,
    run: async (input, context) => {
      if (input.id === context.userId) {
        throw new Error('You cannot change your own role. Ask your developer if this is genuinely needed.')
      }

      const target = await db.user.findUniqueOrThrow({
        where: { id: input.id },
        select: { role: true },
      })

      if (target.role === 'OWNER') {
        throw new Error('The Owner’s role cannot be changed here.')
      }

      await db.user.update({ where: { id: input.id }, data: { role: input.role } })

      // A role change takes effect on the NEXT request for a live session,
      // because the guard resolves the role from the database every time. The
      // sessions are ended anyway: a demotion is usually a response to
      // something, and "effective immediately" should mean immediately.
      await revokeAllSessions(input.id)

      return undefined
    },
  })
}

const activationSchema = z.object({
  id: z.string().uuid(),
  isActive: z.union([z.literal('true'), z.literal('false')]).transform((value) => value === 'true'),
})

export async function setActiveAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'user',
    roles: ['OWNER'],
    schema: activationSchema,
    action: 'PERMISSION_CHANGE',
    entityId: (input) => input.id,
    run: async (input, context) => {
      if (input.id === context.userId) {
        throw new Error('You cannot deactivate your own account.')
      }

      const target = await db.user.findUniqueOrThrow({
        where: { id: input.id },
        select: { role: true },
      })

      if (target.role === 'OWNER') {
        throw new Error('The Owner’s account cannot be deactivated here.')
      }

      await db.user.update({ where: { id: input.id }, data: { isActive: input.isActive } })

      // Deactivation must evict, not merely prevent the next sign-in. Someone
      // whose access has been withdrawn should not keep working in a tab they
      // already had open.
      if (!input.isActive) await revokeAllSessions(input.id)

      return undefined
    },
  })
}
