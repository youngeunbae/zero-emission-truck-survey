// Shared number formatting (AGENTS.md §4): every percentage, score and
// "43% (30 of 70)" on screen goes through these, never ad hoc in a component.
// Bad input (missing, negative or not a number) throws, so a data problem shows
// up as an error instead of "NaN%" on screen.

function assertShare(share: number): void {
  if (!Number.isFinite(share) || share < 0) throw new RangeError(`Not a valid share: ${share}`);
}

/** Whole percentage, e.g. 0.4286 -> "43%". Shares above 0 but under 1% show
 *  as "<1%" (SPEC §6), so a small share never reads as zero or as a full 1%. */
export function formatPercent(share: number): string {
  assertShare(share);
  const pct = share * 100;
  if (pct > 0 && pct < 1) return '<1%';
  return `${Math.round(pct)}%`;
}

/** Whole numbers that add up to exactly `total` (100 by default), using the
 *  largest-remainder method (SPEC §6): round everything down, then give the
 *  leftover units to the largest remainders. On a tie the earlier item gets
 *  the unit (a choice made here, not in the SPEC), so the result never
 *  depends on chance. */
export function largestRemainder(values: readonly number[], total = 100): number[] {
  values.forEach(assertShare);
  const sum = values.reduce((a, b) => a + b, 0);
  if (values.length === 0 || sum <= 0) return values.map(() => 0);
  const exact = values.map((v) => (v / sum) * total);
  const floors = exact.map(Math.floor);
  let leftover = total - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((e, i) => ({ i, remainder: e - Math.floor(e) }))
    .sort((a, b) => b.remainder - a.remainder || a.i - b.i);
  const result = [...floors];
  for (const { i } of order) {
    if (leftover <= 0) break;
    result[i] = (result[i] ?? 0) + 1;
    leftover -= 1;
  }
  return result;
}

/** Percent labels for one 100% bar (e.g. simulator results, a stacked bar):
 *  whole numbers that add to 100%, with any non-zero share that rounds to 0
 *  shown as "<1%" (SPEC §6). Bars, labels and tooltips all take their percent
 *  from here, so they never disagree. */
export function formatShares(values: readonly number[]): string[] {
  const rounded = largestRemainder(values);
  return rounded.map((pct, i) => ((values[i] ?? 0) > 0 && pct === 0 ? '<1%' : `${pct}%`));
}

/** Tooltip form "43% (30 of 70)" for one count out of a group. For a share
 *  that sits in a 100% bar, use formatShares for the percent instead. */
export function formatCountOf(count: number, n: number): string {
  if (!Number.isInteger(n) || n <= 0)
    throw new RangeError(`Group size must be 1 or more, got ${n}`);
  if (!Number.isInteger(count) || count < 0 || count > n) {
    throw new RangeError(`Count must be between 0 and ${n}, got ${count}`);
  }
  return `${formatPercent(count / n)} (${count} of ${n})`;
}

/** Scores out of 7 with one decimal (design §7), e.g. 3.37 -> "3.4". */
export function formatScore(score: number): string {
  if (!Number.isFinite(score)) throw new RangeError(`Not a valid score: ${score}`);
  return score.toFixed(1);
}

/** Durations as "about 2 hr 30 min", "about 18 min" or "about 3 hr" (SPEC §6). */
export function formatDuration(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new RangeError(`Need whole minutes, got ${minutes}`);
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `about ${rest} min`;
  return rest === 0 ? `about ${hours} hr` : `about ${hours} hr ${rest} min`;
}

/** p-values with two decimals, e.g. 0.2619 -> "0.26"; very small ones as "<0.01". */
export function formatPValue(p: number): string {
  if (!Number.isFinite(p) || p < 0 || p > 1) throw new RangeError(`Not a valid p-value: ${p}`);
  return p < 0.01 ? '<0.01' : p.toFixed(2);
}

/** Charger power, e.g. 1000 -> "1,000 kW". */
export function formatKw(kw: number): string {
  if (!Number.isFinite(kw) || kw <= 0) throw new RangeError(`Not a valid power: ${kw}`);
  return `${kw.toLocaleString('en-US')} kW`;
}
