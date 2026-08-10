'use server'

import { AuthError } from 'next-auth'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { logger } from '@/lib/logger'
import { signIn } from '@/server/auth/config'

/**
 * Sign-in Server Action.
 *
 * Two-step by necessity: an account with a second factor cannot be
 * authenticated in one round trip, because the form does not know to ask for a
 * code until the password has been checked.
 *
 * The state machine is deliberately small:
 *
 *   idle ──password ok, no 2FA──► signed in
 *        └─password ok, 2FA────► awaiting_code ──code ok──► signed in
 *        └─anything else───────► error (one message, always the same)
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.2, §4.6
 */

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  secondFactor: z.string().trim().max(32).optional(),
  callbackUrl: z.string().optional(),
})

export type SignInState =
  | { step: 'idle' }
  | { step: 'awaiting_code'; email: string }
  | { step: 'error'; message: string; email?: string; awaitingCode?: boolean }

/**
 * One message for every failure mode.
 *
 * Wrong email, wrong password, wrong code, locked account, deactivated
 * account — all identical. An attacker learns exactly one bit. Every real
 * reason is in the audit log and the server log, where it belongs.
 */
const GENERIC_FAILURE = 'Those details are not correct.'

export async function signInAction(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = schema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    secondFactor: formData.get('secondFactor') ?? undefined,
    callbackUrl: formData.get('callbackUrl') ?? undefined,
  })

  if (!parsed.success) {
    return { step: 'error', message: GENERIC_FAILURE }
  }

  const { email, password, secondFactor, callbackUrl } = parsed.data
  const requestHeaders = await headers()

  try {
    await signIn('credentials', {
      email,
      password,
      secondFactor: secondFactor ?? '',
      redirect: false,
    })
  } catch (error) {
    // Auth.js wraps the provider's throw. The second-factor prompt is the one
    // case that is not a failure — it is the expected middle of the flow.
    if (error instanceof AuthError && error.cause?.err?.message === 'SECOND_FACTOR_REQUIRED') {
      return { step: 'awaiting_code', email }
    }

    logger.warn('sign-in attempt failed', {
      // The email is redacted by the logger. Only the shape of the attempt is
      // recorded here; the audit log holds the authoritative record.
      hadSecondFactor: secondFactor !== undefined && secondFactor !== '',
      userAgent: requestHeaders.get('user-agent')?.slice(0, 120) ?? null,
    })

    return {
      step: 'error',
      message: GENERIC_FAILURE,
      email,
      awaitingCode: secondFactor !== undefined && secondFactor !== '',
    }
  }

  /*
   * ── PURGE THE ROUTER CACHE BEFORE REDIRECTING ──────────────────────────
   * The App Router keeps client-side RSC payloads per path. Everything fetched
   * before this moment was fetched as an ANONYMOUS visitor, and for `/admin/*`
   * that means a payload whose answer is "you are not signed in, go to
   * sign-in". Redirecting into that cache replays the pre-authentication
   * answer to a now-authenticated user, and the router keeps refetching the
   * same stale entry.
   *
   * Signing in changes what every admin route returns, so every admin route's
   * cached payload is invalid. `'layout'` invalidates the subtree rather than
   * the single path.
   */
  revalidatePath('/admin', 'layout')

  // `redirect` throws by design, so it must sit outside the try block —
  // inside, the catch would swallow it and the user would stay on the form
  // having successfully signed in. A classic and very confusing bug.
  redirect(safeCallback(callbackUrl))
}

/**
 * Open-redirect guard.
 *
 * `callbackUrl` arrives from a query string an attacker can author. Only a
 * same-origin admin path is accepted; anything else falls back to `/admin`.
 * Protocol-relative URLs (`//evil.example`) are rejected explicitly because
 * they pass a naive `startsWith('/')` check.
 */
function safeCallback(candidate: string | undefined): string {
  if (candidate === undefined || candidate === '') return '/admin'
  if (!candidate.startsWith('/')) return '/admin'
  if (candidate.startsWith('//')) return '/admin'
  if (!candidate.startsWith('/admin')) return '/admin'
  if (candidate.startsWith('/admin/sign-in')) return '/admin'
  return candidate
}
