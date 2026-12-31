// The "Scenario Settings and Sources" table: what each preset assumes and where the
// value comes from. Everything is read from simulator.json.
import { attributeLevels } from '../../data/selectors.ts';
import { TRUCK_IDS, type Simulator, type TruckId } from '../../data/types.ts';
import { ATTRIBUTE_ROWS, fixedText } from './attributeRows.ts';

export interface SourcedValue {
  scenario: string;
  display: string;
  /** Numbers in the source list. Empty for an assumption without a source. */
  sources: number[];
}
export interface SourceRow {
  id: string;
  label: string;
  values: SourcedValue[];
}
export interface SourceTable {
  trucks: { truck: TruckId; rows: SourceRow[] }[];
  /** Only the sources the table uses, numbered from 1 in order of appearance. */
  sources: { number: number; id: string; text: string; url: string | null }[];
}

export function scenarioSourceTable(simulator: Simulator): SourceTable {
  const used: string[] = [];
  const numberOf = (id: string) => {
    if (!used.includes(id)) used.push(id);
    return used.indexOf(id) + 1;
  };
  const trucks = TRUCK_IDS.map((truck) => ({
    truck,
    rows: ATTRIBUTE_ROWS.flatMap((row): SourceRow[] => {
      const levels = attributeLevels(simulator, row.id, truck);
      const variable = levels[0]?.variable;
      if (!variable) return []; // Not part of the presets (emissions, refueling time).
      const values = simulator.scenarios.map((scenario) => {
        const set = scenario.levels.find((l) => l.variable === variable);
        const level = levels.find((l) => l.value === set?.value);
        if (!set || !level) throw new Error(`No level for ${variable} in ${scenario.id}`);
        return {
          scenario: scenario.id,
          display: fixedText(row.id, level),
          sources: set.sources.map(numberOf),
        };
      });
      return [{ id: row.id, label: row.shortLabel, values }];
    }),
  }));
  const sources = used.map((id, i) => {
    const citation = simulator.sources.find((s) => s.id === id)?.citation;
    if (!citation) throw new Error(`No citation for ${id}`);
    // Citations end with their web address, if they have one.
    const [, text = citation, url = null] = /^(.*?)\s*(https?:\/\/\S+)$/.exec(citation) ?? [];
    return { number: i + 1, id, text, url };
  });
  return { trucks, sources };
}
