/** One piece of a 100% bar. Kept apart from the component so plain TypeScript
 *  (and its tests) can use it. */
export interface ShareBarItem {
  id: string;
  label: string;
  /** 0 to 1. */
  share: number;
  /** Already rounded, so all items add up to 100%. */
  percent: string;
  /** A CSS color from tokens.css, e.g. "var(--color-truck-bet)". */
  color: string;
}
