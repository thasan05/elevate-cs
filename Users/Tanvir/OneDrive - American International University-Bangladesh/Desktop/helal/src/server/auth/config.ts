import NextAuth, { type NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'

import { serverEnv } from '@/lib/env.server'
import { logger } from '@/lib/logger'

import { authenticate } from './login.service'

/**
 * Auth.js configuration.
 *
 * DELIBERATELY THIN. Auth.js owns the cookie, CSRF protection and the sign-in
 * state machine. It does NOT own authorisation: the JWT carries only a session
 * id, and every privileged request resolves that id against the database.
 *
 * See ADR-015 for why. Short version: the Credentials provider forces the JWT
 * strategy, and a stateless token cannot be revoked — which the requirements
 * explicitly need.
 *
 * The token holds a session id and nothing else. No role, no email, no name.
 * Anything embedded in a JWT is a snapshot that goes stale the moment the
 * underlying record changes, and a stale role in a token is a privilege bug.
 */

/**
 * Whether cookies should carry the `Secure` flag and the `__Secure-` prefix.
 *
 * Derived from the deployment URL rather than from NODE_ENV — see the comment
 * on `cookies.sessionToken` for the failure that distinction caused.
 */
const usesSecureCookies = serverEnv.AUTH_URL.startsWith('https://')

export const authConfig: NextAuthConfig = {
  secret: serverEnv.AUTH_SECRET,

  session: {
    strategy: 'jwt',
    // Short by design: this is the window in which a revoked session would
    // still be accepted if the database check were ever bypassed.
    maxAge: 8 * 60 * 60,
    updateAge: 15 * 60,
  },

  pages: {
    signIn: '/admin/sign-in',
    error: '/admin/sign-in',
  },

  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        secondFactor: { label: 'Authentication code', type: 'text' },
      },

      /**
       * All guard logic lives in `login.service.ts` — rate limiting,
       * constant-time comparison, lockout, second factor, audit. This callback
       * is only the adapter between Auth.js's shape and ours.
       *
       * Returning `null` produces Auth.js's generic failure. Every rejection
       * reason is logged server-side and none is returned to the caller: an
       * attacker learns exactly one bit from a failed attempt.
       */
      authorize: async (credentials) => {
        // `credentials` is non-nullable in the callback signature; the values
        // inside it are `unknown` and are narrowed individually.
        const email = typeof credentials.email === 'string' ? credentials.email : ''
        const password = typeof credentials.password === 'string' ? credentials.password : ''
        const secondFactor =
          typeof credentials.secondFactor === 'string' ? credentials.secondFactor : undefined

        if (email === '' || password === '') return null

        try {
          const result = await authenticate({ email, password, secondFactor })

          if (result.status === 'second_factor_required') {
            // Surfaced to the sign-in form as a distinct state so it can render
            // the code field. It reveals only that the account has 2FA — which
            // the person holding the correct password already knows.
            throw new Error('SECOND_FACTOR_REQUIRED')
          }

          // The ONLY claim placed in the token.
          return { id: result.userId, sessionId: result.sessionId }
        } catch (error) {
          if (error instanceof Error && error.message === 'SECOND_FACTOR_REQUIRED') throw error
          logger.warn('sign-in rejected', { reason: 'authenticate_threw' })
          return null
        }
      },
    }),
  ],

  callbacks: {
    /**
     * Copies the session id into the token, once.
     *
     * ── THE TYPE HERE IS A LIE, AND IT COSTS THE WHOLE CMS ────────────────
     * Auth.js types `user` as always present. It is present only on the FIRST
     * invocation, immediately after `authorize` returns. Every later call —
     * one per session read, so one per request — passes `undefined`.
     *
     * `'sessionId' in undefined` throws a TypeError. The throw happens inside
     * Auth.js, which converts it to a JWTSessionError and returns a null
     * session rather than propagating. The visible result is a sign-in that
     * validates the password, writes the session row, sets the cookie,
     * redirects — and lands back on the sign-in form, for ever. Total lockout,
     * with a stack trace that names an internal file rather than this one.
     *
     * So `user` is narrowed through `unknown`: the declared type cannot be
     * trusted, and writing the check as though it can is what produced the
     * bug. The narrowing also removes the need for a second `typeof` on the
     * property, which the `in` operator has already established.
     */
    jwt: ({ token, user }) => {
      const credentials: unknown = user

      if (
        typeof credentials === 'object' &&
        credentials !== null &&
        'sessionId' in credentials &&
        typeof credentials.sessionId === 'string'
      ) {
        token.sessionId = credentials.sessionId
      }

      // Returned unchanged on every subsequent call, which is what keeps the
      // claim alive across requests.
      return token
    },

    /**
     * The session object carries the session id and NOTHING ELSE.
     *
     * Not the role, not the email, not the name. Those would be a stale
     * snapshot dressed up as authoritative data — and they would get used,
     * because reading `session.user.role` is easier than the correct path.
     *
     * A session id is safe to expose here precisely because it is inert: it
     * grants nothing until `guard.ts` resolves it against the database, which
     * is where role, activity and revocation are actually determined.
     */
    session: ({ session, token }) => {
      if (typeof token.sessionId === 'string') {
        return { ...session, sessionId: token.sessionId }
      }
      return session
    },
  },

  cookies: {
    sessionToken: {
      /*
       * ── KEYED ON THE SCHEME, NOT ON NODE_ENV ──────────────────────────
       * These were derived from `isProduction`, which conflated "this is a
       * production build" with "this is served over TLS". They are not the
       * same thing, and the gap is a running production build on
       * http://localhost — which is exactly what `pnpm start` and the
       * end-to-end suite use.
       *
       * Chrome refuses to store a `__Secure-`-prefixed cookie that did not
       * arrive over https. It does so silently. Sign-in therefore appeared to
       * succeed — correct password, session row written, 303 issued — and the
       * cookie simply evaporated, so the next request was anonymous and
       * bounced back to the sign-in page. Every navigation after that
       * refetched and bounced again, forever.
       *
       * The deployment URL is the honest signal: `https://…` in production,
       * `http://localhost:3000` locally, and the cookie follows it. A real
       * deployment still gets the prefix and the Secure flag; a local
       * production build becomes testable instead of silently broken.
       */
      name: usesSecureCookies ? '__Secure-authjs.session-token' : 'authjs.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: usesSecureCookies,
      },
    },
  },

  trustHost: true,
}

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
