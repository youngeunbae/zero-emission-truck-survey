// The rows of the attribute grid, in screen order (design §3).
import { simulatorContent } from '../../content/simulator.ts';
import type { AttributeLevel, TruckId } from '../../data/types.ts';
import { formatPercent } from '../../format/numbers.ts';
import type { EvidenceId } from './simulatorState.ts';

const text = simulatorContent.grid;

export type AttributeId = keyof typeof text.rows;

export interface AttributeRow {
  id: AttributeId;
  label: string;
  /** Short name for screen readers, e.g. "Purchase price". */
  shortLabel: string;
  /** Added when a value is read out, e.g. "150% of diesel". */
  unit?: string;
  evidence?: EvidenceId;
}

function row(id: AttributeId, evidence?: EvidenceId): AttributeRow {
  const words: { label: string; short: string; unit?: string } = text.rows[id];
  return { id, label: words.label, shortLabel: words.short, unit: words.unit, evidence };
}

export const ATTRIBUTE_ROWS: readonly AttributeRow[] = [
  row('pcost'),
  row('ocost', 'ocost'),
  row('range'),
  row('offsite_binary', 'offsite'),
  row('onsite', 'onsiteHfcet'),
  row('emission'),
  row('refuel_time'),
];

/** Text for a value the visitor can't change. The number comes from the data;
 *  only its form follows the design ("5–9 hr slow-fill" for "5-9 hr (time-fill)"). */
export function fixedText(row: AttributeId, level: AttributeLevel): string {
  if (row === 'emission') return formatPercent(level.value);
  return level.display
    .replaceAll('time-fill', 'slow-fill')
    .replace(/\((\w+-fill)\)/g, '$1')
    .replaceAll('; ', ', ')
    .replace(/(\d)-(\d)/g, '$1–$2');
}

/** "Purchase price" for one truck, as read out on its slider. */
export function controlLabel(row: AttributeRow, truckLabel: string): string {
  return `${truckLabel}: ${row.shortLabel}`;
}

/** What a screen reader says for a slider step (design §9). */
export function spokenLevel(row: AttributeRow, level: AttributeLevel): string {
  const value = row.unit ? `${level.display} ${row.unit}` : level.display;
  return `${value}, ${text.spokenZone(level.in_tested_range !== false)}`;
}

export const truckColor = (truck: TruckId): string => `var(--color-truck-${truck})`;
