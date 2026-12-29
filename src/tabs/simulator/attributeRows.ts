// The rows of the attribute grid, in screen order (design §3).
import type { AttributeLevel, TruckId } from '../../data/types.ts';
import { formatPercent } from '../../format/numbers.ts';
import type { EvidenceId } from './simulatorState.ts';

export type AttributeId =
  'pcost' | 'ocost' | 'range' | 'offsite_binary' | 'onsite' | 'emission' | 'refuel_time';

export interface AttributeRow {
  id: AttributeId;
  label: string;
  /** Short name for screen readers, e.g. "Purchase price". */
  shortLabel: string;
  /** Added when a value is read out, e.g. "150% of diesel". */
  unit?: string;
  evidence?: EvidenceId;
}

export const ATTRIBUTE_ROWS: readonly AttributeRow[] = [
  {
    id: 'pcost',
    label: 'Purchase price (compared with diesel, after incentives)',
    shortLabel: 'Purchase price',
    unit: 'of diesel',
  },
  {
    id: 'ocost',
    label: 'Fuel and maintenance cost (compared with diesel)',
    shortLabel: 'Fuel and maintenance cost',
    unit: 'of diesel',
    evidence: 'ocost',
  },
  {
    id: 'range',
    label: 'Driving range on a full charge or tank',
    shortLabel: 'Driving range',
  },
  {
    id: 'offsite_binary',
    label: 'Off-site charging or fueling station within 20 minutes',
    shortLabel: 'Off-site station within 20 minutes',
    evidence: 'offsite',
  },
  {
    id: 'onsite',
    label: 'Share of on-site station cost the fleet pays (after incentives)',
    shortLabel: 'Share of on-site station cost the fleet pays',
    evidence: 'onsiteHfcet',
  },
  {
    id: 'emission',
    label: 'Emissions (compared with diesel)',
    shortLabel: 'Emissions',
  },
  {
    id: 'refuel_time',
    label: 'Charging or refueling time',
    shortLabel: 'Charging or refueling time',
  },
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
  return `${value}, ${level.in_tested_range === false ? 'outside' : 'inside'} the tested range`;
}

export const truckColor = (truck: TruckId): string => `var(--color-truck-${truck})`;
