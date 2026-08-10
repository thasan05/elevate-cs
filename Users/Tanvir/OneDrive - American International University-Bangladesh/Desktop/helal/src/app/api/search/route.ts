import { z } from 'zod'

import { ValidationError } from '@/lib/errors'
import { enforceRateLimit } from '@/server/auth/rate-limit'
import { handle } from '@/server/api/handler'
import { search } from '@/server/repositories/search.repository'

/**
 * Public search.
 *
 * The only read endpoint the browser calls. Everything else on the public site
 * is server-rendered, which is why this file is short — a small HTTP surface
 * is the security property, not the brevity.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §7.3
 */

const querySchema = z.object({
  q: z.string().trim().min(2, 'Enter at least two characters.').max(100),
  locale: z.enum(['en', 'bn']).default('en'),
})

export const GET = handle(
  async (request, context) => {
    if (context.ipHash !== null) await enforceRateLimit('searchPerIp', context.ipHash)

    const parsed = querySchema.safeParse({
      q: request.nextUrl.searchParams.get('q') ?? '',
      locale: request.nextUrl.searchParams.get('locale') ?? 'en',
    })

    if (!parsed.success) {
      throw new ValidationError({ q: parsed.error.issues[0]?.message ?? 'Invalid query.' })
    }

    const hits = await search(parsed.data.q, parsed.data.locale)

    // Grouped rather than flat: Phase 3 §12 specifies results grouped by type
    // with mono group labels, and grouping server-side keeps that presentation
    // decision out of the client bundle.
    return {
      query: parsed.data.q,
      total: hits.length,
      groups: {
        projects: hits.filter((hit) => hit.group === 'projects'),
        articles: hits.filter((hit) => hit.group === 'articles'),
        pages: hits.filter((hit) => hit.group === 'pages'),
      },
    }
  },
  { route: 'api/search' },
)
