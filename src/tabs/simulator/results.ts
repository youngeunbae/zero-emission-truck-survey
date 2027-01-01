// Turns the model's probabilities into what the result bars, tables, image and
// screen reader text show, so they always agree.
import type { ShareBarItem } from '../../components/shareBarItem.ts';
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import type { TruckId } from '../../data/types.ts';
import { formatShares } from '../../format/numbers.ts';
import type { ChoiceResult, ChoiceShare } from '../../model/probabilities.ts';
import { truckColor } from './attributeRows.ts';

/** Left to right in every result bar (design §3). */
const BAR_ORDER: readonly TruckId[] = ['bet', 'hfcet', 'cngt', 'dt'];

export interface ResultView {
  title: string;
  shortTitle: string;
  /** The trucks in the bar, left to right. */
  trucks: TruckId[];
  items: ShareBarItem[];
}

const inBarOrder = (shares: readonly ChoiceShare[]) =>
  BAR_ORDER.flatMap((truck) => shares.filter((s) => s.truck === truck));

export function barItems(shares: readonly ChoiceShare[]): ShareBarItem[] {
  const ordered = inBarOrder(shares);
  const percents = formatShares(ordered.map((s) => s.probability));
  return ordered.map((s, i) => ({
    id: s.truck,
    label: truckLabels[s.truck],
    share: s.probability,
    percent: percents[i] ?? '',
    color: truckColor(s.truck),
  }));
}

export function resultViews(result: ChoiceResult): { free: ResultView; required: ResultView } {
  const text = simulatorContent.results;
  const hasCng = result.unforced.some((s) => s.truck === 'cngt');
  return {
    free: {
      title: hasCng ? text.freeTitleGas : text.freeTitleDiesel,
      shortTitle: text.freeShort,
      trucks: inBarOrder(result.unforced).map((s) => s.truck),
      items: barItems(result.unforced),
    },
    required: {
      title: text.requiredTitle,
      shortTitle: text.requiredShort,
      trucks: inBarOrder(result.forced).map((s) => s.truck),
      items: barItems(result.forced),
    },
  };
}

/** One sentence per bar for screen readers, e.g. "Free choice: ... Diesel 96%." */
export function spokenResult({ title, items }: ResultView): string {
  return `${title}: ${items.map((i) => `${i.label} ${i.percent}`).join(', ')}.`;
}
