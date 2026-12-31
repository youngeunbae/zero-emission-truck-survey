// The simulator's settings and the small pure functions around them. No React
// here, so everything can be unit tested.
import type { Parameter, Scenario, Simulator, TruckId } from '../../data/types.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { scenarioLevels } from '../../model/probabilities.ts';
import type { NamedValues } from '../../model/utilities.ts';

export interface SimulatorSettings {
  profile: FleetProfile;
  /** Every truck's attribute levels by model variable, e.g. {bet_pcost: 1.5}. */
  levels: NamedValues;
  /** Display only: sets the charging time, not the choice. */
  chargerKw: number;
  /** The visitor pressed "Custom". Changing a level away from a preset also counts
   *  as custom, without setting this. */
  custom: boolean;
}

const DEFAULT_SCENARIO = 'today';
const DEFAULT_CHARGER_KW = 150;

/** Design §3, default view: Today's market, small diesel-only fleet, no ZEVs. */
export function defaultSettings(simulator: Pick<Simulator, 'scenarios'>): SimulatorSettings {
  const scenario = simulator.scenarios.find((s) => s.id === DEFAULT_SCENARIO);
  if (!scenario) throw new Error(`No "${DEFAULT_SCENARIO}" scenario in simulator.json`);
  return {
    profile: {
      fleetSize: 'small',
      revenue: 'under_15m',
      segment: 'non_ngv',
      betAdopter: false,
      hfcetAdopter: false,
    },
    levels: scenarioLevels(scenario),
    chargerKw: DEFAULT_CHARGER_KW,
    custom: false,
  };
}

/** Trucks in the grid. CNG is there only for fleets that run natural gas. */
export function visibleTrucks(profile: FleetProfile): TruckId[] {
  return profile.segment === 'ngv' ? ['bet', 'hfcet', 'cngt', 'dt'] : ['bet', 'hfcet', 'dt'];
}

/** The scenario whose levels are all in place, or null ("Custom"). Levels of a
 *  truck that isn't on screen don't count: the visitor couldn't see why. */
export function activeScenario(
  scenarios: readonly Scenario[],
  { levels, profile, custom }: SimulatorSettings,
): string | null {
  if (custom) return null;
  const trucks = visibleTrucks(profile);
  const match = scenarios.find((scenario) =>
    scenario.levels.every(
      ({ variable, value }) =>
        !trucks.some((truck) => variable.startsWith(`${truck}_`)) || levels[variable] === value,
    ),
  );
  return match?.id ?? null;
}

/** Which estimates stand behind each control with a possible "Weak evidence" tag
 *  (SPEC §6). `truck` is set when the tag belongs to one truck only. */
export const EVIDENCE_CHECKS = {
  ocost: { truck: null, parameters: ['b_ocost_small_fleet', 'b_ocost_large_fleet'] },
  offsite: { truck: null, parameters: ['b_offsite_small_org', 'b_offsite_large_org'] },
  onsiteHfcet: { truck: 'hfcet', parameters: ['b_onsite_hfcet'] },
} as const satisfies Record<string, { truck: TruckId | null; parameters: readonly string[] }>;

export type EvidenceId = keyof typeof EVIDENCE_CHECKS;

/** Robust p-values behind a control, in the order of EVIDENCE_CHECKS. */
export function robustPValues(parameters: readonly Parameter[], id: EvidenceId): number[] {
  return EVIDENCE_CHECKS[id].parameters.map((name) => {
    const p = parameters.find((x) => x.name === name)?.robust_p;
    if (p === undefined || p === null) throw new Error(`No robust p-value for ${name}`);
    return p;
  });
}

/** Weak when none of the control's estimates is significant (robust p > 0.05). */
export function isWeakEvidence(parameters: readonly Parameter[], id: EvidenceId): boolean {
  return robustPValues(parameters, id).every((p) => p > 0.05);
}
