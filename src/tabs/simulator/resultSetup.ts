// The settings behind a result, as text for the downloaded image: what the visitor
// chose under Fleet Profile and Scenario Settings. Same words as on screen.
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import { attributeLevels } from '../../data/selectors.ts';
import type { Simulator, TruckId } from '../../data/types.ts';
import { formatDuration, formatKw } from '../../format/numbers.ts';
import { chargingMinutes } from '../../model/chargingTime.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { valueOf } from '../../model/utilities.ts';
import { ATTRIBUTE_ROWS, fixedText, type AttributeRow } from './attributeRows.ts';
import { activeScenario, type SimulatorSettings } from './simulatorState.ts';

/** Marks a level that wasn't in the survey. */
export const NOT_IN_SURVEY = '*';

export interface ResultSetup {
  profile: { label: string; value: string }[];
  /** "Today's Market", ..., or "Custom". */
  scenario: string;
  table: { columns: string[]; rows: string[][] };
  /** True when a cell carries the NOT_IN_SURVEY mark. */
  hasMark: boolean;
}

/** The visitor's answers under Fleet Profile. */
export function profileAnswers(profile: FleetProfile): ResultSetup['profile'] {
  const { profile: p } = simulatorContent;
  const answer = (yes: boolean) => (yes ? p.yes : p.no);
  return [
    { label: p.fleetSize, value: profile.fleetSize === 'small' ? p.small : p.large },
    // Not asked for large fleets.
    ...(profile.fleetSize === 'small'
      ? [{ label: p.revenue, value: profile.revenue === 'under_15m' ? p.under15m : p.over15m }]
      : []),
    { label: p.naturalGas, value: answer(profile.segment === 'ngv') },
    { label: p.betAdopter, value: answer(profile.betAdopter) },
    { label: p.hfcetAdopter, value: answer(profile.hfcetAdopter) },
  ];
}

/** `trucks` are the ones in the result bar, so the table explains exactly that bar. */
export function resultSetup(
  simulator: Simulator,
  settings: SimulatorSettings,
  trucks: readonly TruckId[],
): ResultSetup {
  const { scenarios, grid } = simulatorContent;
  const { profile } = settings;
  const active = activeScenario(simulator.scenarios, settings);
  const rows = ATTRIBUTE_ROWS.map((row) => [
    row.label,
    ...trucks.map((truck) => cell(simulator, settings, row, truck)),
  ]);
  return {
    profile: profileAnswers(profile),
    scenario: active === null ? scenarios.custom : (scenarios.labels[active] ?? active),
    table: { columns: [grid.attributeColumn, ...trucks.map((t) => truckLabels[t])], rows },
    hasMark: rows.some((cells) => cells.some((c) => c.endsWith(NOT_IN_SURVEY))),
  };
}

function cell(
  simulator: Simulator,
  settings: SimulatorSettings,
  row: AttributeRow,
  truck: TruckId,
): string {
  if (row.id === 'refuel_time' && truck === 'bet') {
    const range = valueOf(settings.levels, 'bet_range');
    const time = formatDuration(chargingMinutes(range, settings.chargerKw));
    return simulatorContent.image.chargingTime(time, formatKw(settings.chargerKw));
  }
  const levels = attributeLevels(simulator, row.id, truck);
  const first = levels[0];
  if (!first) return '—';
  const { variable } = first;
  const level =
    first.control === 'fixed' || variable === null
      ? first
      : levels.find((l) => l.value === valueOf(settings.levels, variable));
  if (!level) throw new Error(`No level for the current ${variable}`);
  return fixedText(row.id, level) + (level.in_tested_range === false ? NOT_IN_SURVEY : '');
}
