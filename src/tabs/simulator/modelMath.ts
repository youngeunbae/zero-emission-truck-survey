// What "Show the math" shows, as plain text. Utility functions and estimates come from
// simulator.json (04c and 04a); the derived terms are those of 04b (SPEC §6). The unit
// tests work out probabilities from this text, so it can't drift from the model.
import type { Parameter, UtilitySet } from '../../data/types.ts';

/** Terms the utility functions use that depend on the fleet profile (04b). */
export const DERIVED_TERMS = [
  ['asc_bet_value', 'asc_bet + asc_bet_shift_adopter * bet_adopter'],
  ['asc_hfcet_value', 'asc_hfcet + asc_hfcet_shift_adopter * hfcet_adopter'],
  ['b_ocost_value', 'b_ocost_small_fleet * small_fleet + b_ocost_large_fleet * large_fleet'],
  ['b_offsite_value', 'b_offsite_small_org * small_org + b_offsite_large_org * large_org'],
] as const;

export interface UtilityGroup {
  /** Choice and fleet segment, e.g. "unforced_ngv". */
  id: string;
  /** e.g. ["V_bet", "asc_bet_value + b_pcost * bet_pcost + ..."]. */
  functions: [name: string, formula: string][];
}

/** The 04c functions by choice. 'V[["bet"]] = ...' becomes "V_bet" and its formula. */
export function utilityGroups(utilities: readonly UtilitySet[]): UtilityGroup[] {
  const groups: UtilityGroup[] = [];
  for (const u of utilities) {
    const id = `${u.choice_type}_${u.segment}`;
    let group = groups.find((g) => g.id === id);
    if (!group) groups.push((group = { id, functions: [] }));
    const formula = u.formula.slice(u.formula.indexOf('=') + 1).trim();
    group.functions.push([`V_${u.alternative}`, formula.replace(/\s*\*\s*/g, ' * ')]);
  }
  return groups;
}

/** Significance levels for the markers, the ones the paper uses. */
export const MARKERS = [
  ['***', 0.01],
  ['**', 0.05],
  ['*', 0.1],
] as const;

/** From the robust p-value. The data's `stars` follow classical t, so they aren't used. */
export function marker(robustP: number | null): string {
  if (robustP === null) return '';
  return MARKERS.find(([, limit]) => robustP < limit)?.[0] ?? '';
}

export interface ParameterRow {
  name: string;
  estimate: string;
  fixed: boolean;
  t: string;
  robustT: string;
  marker: string;
}

/** Three decimals, as in the paper, with a real minus sign. */
const three = (x: number | null) => (x === null ? '–' : x.toFixed(3).replace('-', '−'));

export function parameterRows(parameters: readonly Parameter[]): ParameterRow[] {
  return parameters.map((p) => ({
    name: p.name,
    estimate: three(p.estimate),
    fixed: p.fixed,
    t: three(p.t),
    robustT: three(p.robust_t),
    marker: marker(p.robust_p),
  }));
}
