/**
 * Statistic.
 *
 * ── THE HONESTY RULES ARE THE COMPONENT (P2 §5.7) ───────────────────────
 * Every figure must trace to a résumé line or a client-verified source.
 * Approximations are marked (`30+`, not `31`). No percentage without its
 * denominator. NO INVENTED PRECISION — "99.2% on-time delivery" is forbidden
 * unless the client supplies audited data.
 *
 * That is why `qualifier` exists and why it is not optional in practice: a
 * bare number invites the reader to assume a precision the source does not
 * support.
 *
 * Rendered as static text, not a counting animation. Count-up is reserved for
 * the four hero figures where the scale genuinely needs to be felt; applied
 * everywhere it becomes noise, and tabular figures exist precisely so the
 * width does not jitter while it runs.
 */

export interface StatisticProps {
  value: string
  label: string
  /** The source or scope. Prevents a bare number implying false precision. */
  qualifier?: string
}

export function Statistic({ value, label, qualifier }: StatisticProps) {
  return (
    <div className="statistic">
      <p className="figure-xl statistic-value">{value}</p>
      <hr className="rule-brass statistic-rule" />
      <p className="eyebrow statistic-label">{label}</p>
      {qualifier !== undefined && <p className="caption statistic-qualifier">{qualifier}</p>}
    </div>
  )
}

export function StatisticGroup({ children }: { children: React.ReactNode }) {
  return (
    // A list, semantically. A screen reader announces "4 items" rather than
    // reading four disconnected numbers.
    <ul className="statistic-group">{children}</ul>
  )
}
