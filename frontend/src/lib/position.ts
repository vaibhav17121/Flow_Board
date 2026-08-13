/** Computes a fractional position for an item inserted between two neighbors (either may be absent at a boundary). */
export function computePosition(prev: number | undefined, next: number | undefined): number {
  if (prev === undefined && next === undefined) return 0;
  if (prev === undefined) return next! - 1;
  if (next === undefined) return prev + 1;
  return (prev + next) / 2;
}

export function positionForIndex(positions: number[], index: number): number {
  const prev = index > 0 ? positions[index - 1] : undefined;
  const next = index < positions.length ? positions[index] : undefined;
  return computePosition(prev, next);
}
