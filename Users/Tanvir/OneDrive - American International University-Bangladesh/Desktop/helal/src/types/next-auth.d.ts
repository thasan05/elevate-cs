import type { DefaultSession } from 'next-auth'

/**
 * Auth.js module augmentation.
 *
 * `sessionId` is the ONLY custom claim. It is an opaque handle that grants
 * nothing on its own — `guard.ts` resolves it against the database, which is
 * where role, activity and revocation are actually determined.
 *
 * Deliberately absent: `role`, `email`, `name`. Adding them here would make a
 * stale snapshot look authoritative and it would be trusted, because reading
 * `session.user.role` is easier than the correct path. See ADR-015.
 */
declare module 'next-auth' {
  interface Session extends DefaultSession {
    sessionId?: string
  }

  interface User {
    sessionId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    sessionId?: string
  }
}

export {}
