// Where the steps of a slider sit. Plain TypeScript, so it can be unit tested.

/** No two neighbors are closer than this share of the slider: nearer steps would
 *  run into each other and be hard to hit with a finger. */
const MIN_GAP = 0.06;

/** Positions from 0 to 1, spaced by the size of the values: 200 to 300 miles takes
 *  twice the room of 150 to 200. Gaps that would be smaller than MIN_GAP get MIN_GAP,
 *  and the others share what is left, still in proportion. */
export function stepPositions(values: readonly number[]): number[] {
  const sizes = values.slice(1).map((v, i) => v - (values[i] ?? v));
  if (sizes.some((s) => !(s > 0))) throw new RangeError('Slider levels must increase');
  if (sizes.length * MIN_GAP > 1) throw new RangeError('Too many slider levels');
  const small = sizes.map(() => false);
  const share = (size: number) => {
    const room = 1 - small.filter(Boolean).length * MIN_GAP;
    const rest = sizes.reduce((sum, s, i) => (small[i] ? sum : sum + s), 0);
    return (size / rest) * room;
  };
  // Widening one gap shrinks the others, so repeat until every gap is wide enough.
  for (;;) {
    const next = sizes.findIndex((s, i) => !small[i] && share(s) < MIN_GAP - 1e-9);
    if (next < 0) break;
    small[next] = true;
  }
  const positions = [0];
  let end = 0;
  sizes.forEach((s, i) => {
    end += small[i] ? MIN_GAP : share(s);
    positions.push(end);
  });
  // Exactly 1 despite rounding in the sums.
  if (positions.length > 1) positions[positions.length - 1] = 1;
  return positions;
}

/** The step closest to a position on the slider. */
export function nearestStep(positions: readonly number[], position: number): number {
  let best = 0;
  positions.forEach((p, i) => {
    if (Math.abs(p - position) < Math.abs((positions[best] ?? 0) - position)) best = i;
  });
  return best;
}
