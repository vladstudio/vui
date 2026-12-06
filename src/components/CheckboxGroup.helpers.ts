// Range-selection helpers (anchor-based, mirrors the dashboard shift-click semantics).
// Pure and order-driven: callers must pass the order the user sees (e.g. checked-first
// when showCheckedFirst is on) so the selected range matches the visible range.

/**
 * Values within the visible span from anchor to clicked (inclusive, either direction),
 * optionally filtered to `selectable`. The span is fixed by position in `ids` (so it matches
 * what the user sees); `selectable` only drops non-selectable values such as disabled options
 * from the result — it never moves the span boundaries.
 */
export const rangeIds = <T extends string | number>(
  toId: T,
  ids: T[],
  anchorId: T | null,
  selectable?: Set<T>,
): T[] => {
  const to = ids.indexOf(toId);
  if (to < 0) return [toId];
  // No anchor yet → the span is just the clicked id. (Using -1 here would slice from
  // the last element and, for lists longer than `to`, yield an empty selection.)
  const anchor = anchorId != null ? ids.indexOf(anchorId) : -1;
  const from = anchor < 0 ? to : anchor;
  const slice = ids.slice(Math.min(from, to), Math.max(from, to) + 1);
  return selectable ? slice.filter((id) => selectable.has(id)) : slice;
};

/** On add, the clicked id becomes the new anchor. On remove, clear only if the anchor itself was removed. */
export const nextAnchor = <T extends string | number>(
  anchorId: T | null,
  id: T,
  added: boolean,
): T | null => (added ? id : anchorId === id ? null : anchorId);
