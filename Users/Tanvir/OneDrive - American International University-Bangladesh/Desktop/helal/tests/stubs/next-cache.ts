/**
 * `next/cache` stub for the integration suite.
 *
 * ── WHY THIS EXISTS ──────────────────────────────────────────────────────
 * `unstable_cache` requires Next's per-request incremental-cache context. In a
 * bare Vitest process that context does not exist, so any repository read that
 * goes through it throws:
 *
 *   Invariant: incrementalCache missing in unstable_cache
 *
 * That is a framework-runtime dependency, not a defect in the repository — the
 * same code works in the running application.
 *
 * The stub makes caching a PASS-THROUGH so the tests exercise what they were
 * written to exercise: the visibility and publication-permission filters. If
 * these tests ran against the real cache they would additionally be asserting
 * cache behaviour, and a stale entry would produce a confusing failure in a
 * suite about permissions.
 *
 * `revalidateTag` becomes a no-op for the same reason — there is nothing to
 * invalidate, and the publish path's correctness is covered by the governance
 * suite instead.
 */

export function unstable_cache<T extends (...args: never[]) => Promise<unknown>>(
  callback: T,
): T {
  return callback
}

export function revalidateTag(_tag: string): void {
  // no-op
}

export function revalidatePath(_path: string): void {
  // no-op
}
