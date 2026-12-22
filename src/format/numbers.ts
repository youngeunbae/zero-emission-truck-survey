// Shared number formatting (AGENTS.md §4): every percentage, score and
// "43% (30 of 70)" on screen goes through these, never ad hoc in a component.

/** Whole percentage, e.g. 0.4286 -> "43%". Shares above 0 but under 1% show
 *  as "<1%" (SPEC §6), so a small share never reads as zero or as a full 1%. */
export function formatPercent(share: number): string {
  const pct = share * 100;
  if (pct > 0 && pct < 1) return '<1%';
  return `${Math.round(pct)}%`;
}

/** Tooltip form "43% (30 of 70)". */
export function formatCountOf(count: number, n: number): string {
  const share = n > 0 ? count / n : 0;
  return `${formatPercent(share)} (${count} of ${n})`;
}

/** Scores out of 7 with one decimal (design §7), e.g. 3.37 -> "3.4". */
export function formatScore(score: number): string {
  return score.toFixed(1);
}

/** Whole numbers that add up to exactly `total` (100 by default), using the
 *  largest-remainder method: round everything down, then give the leftover
 *  units to the largest remainders. Ties go to the earlier item, so the result
 *  never depends on chance. Used so a bar's percentages add to 100%. */
export function largestRemainder(values: readonly number[], total = 100): number[] {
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
