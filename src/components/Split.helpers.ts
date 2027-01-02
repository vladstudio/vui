// Pure helpers extracted so they can be unit-tested in isolation.
// Kept package-internal (not re-exported from index).

export const SPLIT_GUTTER_PX = 8;

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * Factor that scales the visible panels' fr sizes to sum to at least 1. Grid leaves free space empty when fr tracks
 * sum to less than 1, which happens when a resize stores two panels as `0.85fr` and `1.15fr` and one of them hides.
 */
export const frScale = (sizes: readonly string[]) => {
  const total = sizes
    .filter((s) => s.endsWith("fr"))
    .reduce((sum, s) => sum + Number.parseFloat(s), 0);
  return total > 0 && total < 1 ? 1 / total : 1;
};

/**
 * Apply a pointer delta to a gutter at index `pivot`.
 *
 * Only the two panels immediately bordering the gutter (`pivot` and `pivot + 1`)
 * are resized. The drag stops in a direction as soon as one of them hits its
 * min/max; farther panels are never touched.
 */
export const redistributeDelta = (
  start: readonly number[],
  mins: readonly number[],
  maxs: readonly number[],
  pivot: number,
  delta: number,
): number[] => {
  const next = [...start];
  if (delta === 0) return next;

  const growIdx = delta > 0 ? pivot : pivot + 1;
  const shrinkIdx = delta > 0 ? pivot + 1 : pivot;
  const growRoom = Math.max(0, (maxs[growIdx] ?? Number.POSITIVE_INFINITY) - (start[growIdx] ?? 0));
  const shrinkRoom = Math.max(0, (start[shrinkIdx] ?? 0) - (mins[shrinkIdx] ?? 0));
  const effective = Math.min(Math.abs(delta), growRoom, shrinkRoom);
  if (effective === 0) return next;

  next[growIdx] = (start[growIdx] ?? 0) + effective;
  next[shrinkIdx] = (start[shrinkIdx] ?? 0) - effective;
  return next;
};
