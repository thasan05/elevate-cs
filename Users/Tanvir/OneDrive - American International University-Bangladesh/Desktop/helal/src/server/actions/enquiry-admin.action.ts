'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { ForbiddenError, ValidationError } from '@/lib/errors'
import { requireAdminAction } from '@/server/auth/guard'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'

/**
 * Enquiry triage.
 *
 * Kept in a separate module from `enquiry.action.ts` on purpose. That file
 * holds the PUBLIC submission path, reachable by anyone on the contact page;
 * this one holds admin-only transitions. Every export of a `'use server'`
 * module is a network endpoint, so a reader auditing "what can an anonymous
 * visitor call" should be able to answer it by reading one short file rather
 * than by checking a guard on each export of a long one.
 *
 * ── WHAT THIS DELIBERATELY DOES NOT DO ───────────────────────────────────
 * There is no reply-from-the-admin feature, and no message field. Replies go
 * out from the client's own mail client via a `mailto:` link, because:
 *
 *   • A reply sent from the application would arrive from a no-reply
 *     transactional domain, land in Promotions, and carry no signature. For an
 *     audience of Ministry officials that is worse than not replying quickly.
 *   • The reply then exists in his Sent folder, where he can find it, forward
 *     it and follow it up — rather than inside a CMS he opens twice a month.
 *   • Storing outbound message bodies would put a second copy of the
 *     correspondence under a 24-month retention promise that the Privacy page
 *     makes about enquiry data.
 *
 * `RESPONDED` is therefore an assertion by the operator, not an observation by
 * the system. That is stated plainly in the UI rather than implied.
 */

const STATUS_VALUES = ['NEW', 'READ', 'RESPONDED', 'ARCHIVED', 'SPAM'] as const

const transitionSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(STATUS_VALUES),
})

export type EnquiryTransitionResult = { ok: true } | { ok: false; message: string }

/**
 * Moves an enquiry between triage states.
 *
 * VIEWER is refused. The role exists so an assistant can be given read access
 * to the site's content without the ability to change anything, and enquiry
 * triage is a record of who did what about a real person's message.
 */
export async function setEnquiryStatusAction(formData: FormData): Promise<EnquiryTransitionResult> {
  const { session, scope } = await requireAdminAction()

  if (session.role === 'VIEWER') {
    throw new ForbiddenError({ action: 'setEnquiryStatus', role: session.role })
  }

  const parsed = transitionSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: 'That status is not one this system uses.' }

  const { id, status } = parsed.data

  const current = await db.enquiry.findUnique({
    where: { id },
    select: { status: true, respondedAt: true },
  })
  if (current === null) return { ok: false, message: 'That enquiry no longer exists.' }
  if (current.status === status) return { ok: true }

  await db.enquiry.update({
    where: { id },
    data: {
      status,
      // Stamped on the first transition to RESPONDED and never overwritten.
      // The date a reply went out is the answer to "how quickly do we come
      // back to people" — re-stamping it on a later re-open would quietly
      // improve that number, which is the kind of metric corruption nobody
      // notices until it is being reported to somebody.
      ...(status === 'RESPONDED' && current.respondedAt === null
        ? { respondedAt: new Date() }
        : {}),
    },
  })

  await recordAudit(scope, {
    action: 'UPDATE',
    entityType: 'enquiry',
    entityId: id,
    diff: { status: { before: current.status, after: status } },
  })

  revalidatePath('/admin/enquiries')
  revalidatePath(`/admin/enquiries/${id}`)

  return { ok: true }
}

/**
 * Form-shaped wrapper.
 *
 * `<form action={…}>` inside a Server Component requires a void-returning
 * action; there is no `useActionState` to receive a value. Failures surface by
 * throwing, which the route's error boundary renders.
 */
export async function setEnquiryStatusFormAction(formData: FormData): Promise<void> {
  const result = await setEnquiryStatusAction(formData)
  if (!result.ok) throw new ValidationError({ _form: result.message })
}
