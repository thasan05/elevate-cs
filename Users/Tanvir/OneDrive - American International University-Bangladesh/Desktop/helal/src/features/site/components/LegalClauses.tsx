/**
 * Legal clause list.
 *
 * Shared by Privacy and Terms because both use the same device: the formal
 * clause in the main column, a plain-language translation in the margin.
 *
 * The margin note is rendered AFTER its clause in the DOM and placed alongside
 * by grid, so a screen reader hears the formal text and then its summary — the
 * reading order stays coherent at every breakpoint, including where the margin
 * reflows inline.
 */

export interface LegalClause {
  number: string
  title: string
  /** The formal text. */
  body: string
  /** The human translation. Never a substitute for the clause — an addition. */
  plain: string
}

export function LegalClauses({ clauses }: { clauses: readonly LegalClause[] }) {
  return (
    <ol className="clause-list">
      {clauses.map((clause) => (
        <li key={clause.number} className="legal-clause">
          <p className="clause-number data" aria-hidden="true">
            {clause.number}
          </p>

          <div>
            <h2 className="heading-4">
              {/* The numeral is decorative in the margin, so the accessible
                  name carries it instead — a screen-reader user receives the
                  same numbering the layout conveys. */}
              <span className="visually-hidden">{clause.number} — </span>
              {clause.title}
            </h2>
            <p className="legal-body">{clause.body}</p>
          </div>

          <aside className="legal-plain">
            <p className="eyebrow">In short</p>
            <p className="body-small">{clause.plain}</p>
          </aside>
        </li>
      ))}
    </ol>
  )
}
