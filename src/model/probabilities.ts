// Choice probabilities for the simulator (SPEC §6). Like predict() for the
// R model: fleet profile + attribute levels in, probabilities out. The golden
// tests check every result against R.
import type { Scenario, Simulator, TruckId, UtilitySet } from '../data/types.ts';
import { fleetVariables, type FleetProfile, type FleetSegment } from './fleetProfile.ts';
import { unscaledUtilities, valueOf, type NamedValues } from './utilities.ts';

/** One truck's share of a choice, 0 to 1. */
export interface ChoiceShare {
  truck: TruckId;
  probability: number;
}

export interface ChoiceResult {
  /** Required-ZEV choice: battery-electric or hydrogen. */
  forced: ChoiceShare[];
  /** Free choice: also diesel, and natural gas for fleets that run it. */
  unforced: ChoiceShare[];
}

/** Logit probabilities, exp(v) / sum(exp(v)). Subtracting the largest utility
 *  first gives the same answer but can't overflow. */
export function softmax(utilities: readonly number[]): number[] {
  const max = Math.max(...utilities);
  const exps = utilities.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Parameter estimates by name. */
export function estimatesByName(parameters: Simulator['parameters']): NamedValues {
  return Object.fromEntries(parameters.map((p) => [p.name, p.estimate]));
}

/** A preset's attribute levels by model variable, e.g. {bet_pcost: 1.5, ...}. */
export function scenarioLevels(scenario: Scenario): NamedValues {
  return Object.fromEntries(scenario.levels.map((l) => [l.variable, l.value]));
}

/** The 04c rows that make up one choice: which trucks, and which scale parameter. */
function choiceSet(
  utilities: readonly UtilitySet[],
  choice: UtilitySet['choice_type'],
  segment: FleetSegment,
): UtilitySet[] {
  const rows = utilities.filter(
    (u) => u.choice_type === choice && (u.segment === 'all' || u.segment === segment),
  );
  if (rows.length === 0) throw new Error(`Choice model: no ${choice} choice for ${segment} fleets`);
  return rows;
}

/** Probabilities of both choices for one fleet and one set of attribute levels. */
export function choiceProbabilities(
  model: Pick<Simulator, 'parameters' | 'utilities'>,
  levels: NamedValues,
  profile: FleetProfile,
): ChoiceResult {
  const estimates = estimatesByName(model.parameters);
  const v = unscaledUtilities(estimates, levels, fleetVariables(profile));

  const sharesFor = (choice: UtilitySet['choice_type']): ChoiceShare[] => {
    const rows = choiceSet(model.utilities, choice, profile.segment);
    const scaled = rows.map(
      (u) => (u.scale === null ? 1 : valueOf(estimates, u.scale)) * v[u.alternative],
    );
    const probabilities = softmax(scaled);
    return rows.map((u, i) => ({ truck: u.alternative, probability: probabilities[i] ?? NaN }));
  };

  return { forced: sharesFor('forced'), unforced: sharesFor('unforced') };
}
