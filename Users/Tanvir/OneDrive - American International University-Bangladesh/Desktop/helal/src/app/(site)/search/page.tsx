import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'
import { search } from '@/server/repositories/search.repository'

import './search.css'

/**
 * SEARCH.
 *
 * Server-rendered, form-driven, zero client JavaScript. The query lives in the
 * URL, so a result set is shareable and survives a refresh — and it works with
 * JavaScript disabled, which the command-palette overlay cannot.
 *
 * `noindex`: search result pages are thin, infinitely variable, and would
 * dilute the index with near-duplicate content.
 *
 * Results come from Postgres full-text with a bounded trigram fallback. At ~55
 * documents a dedicated search engine would add a service to run, monitor,
 * secure and keep in sync for relevance nobody would notice. Phase 3 asks for
 * TIGHT matching over fuzzy noise, and that is what a constrained field set
 * delivers.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Search',
  description: 'Search projects and writing.',
  path: '/search',
  noindex: true,
})

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q?.trim() ?? ''

  const hits = query.length >= 2 ? await search(query) : []
  const projects = hits.filter((hit) => hit.group === 'projects')
  const articles = hits.filter((hit) => hit.group === 'articles')

  return (
    <section className="band" data-register="view">
      <div className="container container-text">
        <p className="section-marker">Search</p>
        <h1 className="display-2">Search</h1>

        {/* A GET form. The query ends up in the URL, which is the point. */}
        <form method="get" role="search" className="search-form">
          <label htmlFor="q" className="field-label">
            Project, client or place
          </label>
          <div className="search-row">
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              minLength={2}
              maxLength={100}
              autoComplete="off"
              // Autofocus is safe here: searching is the sole purpose of the
              // page, so focus is where the user was already heading.
              autoFocus
            />
            <button type="submit" className="button button-primary">
              Search
            </button>
          </div>
        </form>

        {query.length >= 2 && (
          <>
            {/* Announced politely so a screen-reader user hears the count
                without the page stealing focus from the input. */}
            <p className="caption search-count" role="status">
              {hits.length} result{hits.length === 1 ? '' : 's'} for &ldquo;{query}&rdquo;
            </p>

            {hits.length === 0 ? (
              <div className="search-empty">
                <p className="body-large">Nothing matched that.</p>
                {/* Real destinations, never a cartoon. */}
                <ul className="search-suggestions">
                  <li>
                    <Link href="/work" className="link-forward">
                      All projects
                    </Link>
                  </li>
                  <li>
                    <Link href="/expertise" className="link-forward">
                      Expertise
                    </Link>
                  </li>
                  <li>
                    <Link href="/career" className="link-forward">
                      Career
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="link-forward">
                      Contact
                    </Link>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                {projects.length > 0 && (
                  <section aria-labelledby="results-projects" className="search-group">
                    <h2 id="results-projects" className="eyebrow">
                      Projects · {projects.length}
                    </h2>
                    <ul className="search-results">
                      {projects.map((hit) => (
                        <li key={hit.id}>
                          <Link href={`/work/${hit.slug}`}>
                            <span className="heading-5">{hit.title}</span>
                            {hit.context !== null && (
                              <span className="data search-context">{hit.context}</span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {articles.length > 0 && (
                  <section aria-labelledby="results-writing" className="search-group">
                    <h2 id="results-writing" className="eyebrow">
                      Writing · {articles.length}
                    </h2>
                    <ul className="search-results">
                      {articles.map((hit) => (
                        <li key={hit.id}>
                          <Link href={`/writing/${hit.slug}`}>
                            <span className="heading-5">{hit.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}
