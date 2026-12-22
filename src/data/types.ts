// Shapes of the JSON files in public/data/, written by r/export_data.R in the
// private data repo (SPEC §5). Think of each interface as the column spec of a
// data frame: the loaders check every file against these before a chart sees it.

/** The three compare-by groups: all fleets, 20 trucks or fewer, more than 20. */
export type FleetGroup = 'all' | 'small' | 'large';
export const FLEET_GROUPS: readonly FleetGroup[] = ['all', 'small', 'large'];

/** Answer counts for one group. `counts` lines up with the distribution's `values`.
 *  A group with too few fleets is `suppressed`: n is kept, counts are null. */
export interface GroupCounts {
  n: number;
  counts: number[] | null;
  suppressed?: true;
}

/** Counts of each answer code, per group. Groups are usually all / small / large;
 *  "Break down by" splits use answer codes as group keys (e.g. revenue bin "1"). */
export interface Distribution<G extends string = FleetGroup> {
  values: number[];
  groups: Record<G, GroupCounts>;
}

// --- sample_sizes.json ---
export type SectionId =
  'overview' | 'choice_model' | 'charging' | 'charging_onsite' | 'charging_offsite' | 'perceptions';
export const SECTION_IDS: readonly SectionId[] = [
  'overview',
  'choice_model',
  'charging',
  'charging_onsite',
  'charging_offsite',
  'perceptions',
];

export interface SectionSize {
  id: SectionId;
  n: number;
  n_small: number;
  n_large: number;
}
export interface RecruitmentStep {
  id: string;
  n: number;
}
export interface SampleSizes {
  sections: SectionSize[];
  recruitment: RecruitmentStep[];
}

// --- fleet_overview.json ---
export type FuelId =
  'bet' | 'hfcet' | 'zev' | 'cng' | 'lng' | 'diesel_only' | 'biodiesel_or_renewable_diesel';
export const FUEL_IDS: readonly FuelId[] = [
  'bet',
  'hfcet',
  'zev',
  'cng',
  'lng',
  'diesel_only',
  'biodiesel_or_renewable_diesel',
];
/** Fleets can use several fuels, so these counts don't add up to n. */
export interface FuelCounts {
  n: number;
  counts: Record<FuelId, number>;
}
export interface FleetOverview {
  fleet_size_bin: Distribution;
  fuels: Record<FleetGroup, FuelCounts>;
  operation_type: Distribution;
  annual_revenue_bin: Distribution;
}

// --- policy.json ---
export interface Policy {
  policy_awareness: Distribution;
  policy_response: Distribution;
}

// --- zev_perceptions.json ---
export type DimensionId =
  | 'monetary_adv'
  | 'environmental_benefit'
  | 'compatibility'
  | 'charging_accessibility'
  | 'truck_reliability'
  | 'fuel_supply';
export const DIMENSION_IDS: readonly DimensionId[] = [
  'monetary_adv',
  'environmental_benefit',
  'compatibility',
  'charging_accessibility',
  'truck_reliability',
  'fuel_supply',
];
export interface GroupMean {
  n: number;
  mean: number | null;
}
export interface PerceptionItem {
  id: string;
  /** Original survey wording. */
  statement: string;
  /** Score reversed so higher always means more favorable. */
  reversed: boolean;
  distribution: Distribution;
}
export interface PerceptionDimension {
  id: DimensionId;
  mean: Record<FleetGroup, GroupMean>;
  items: PerceptionItem[];
}
export interface TechPerceptions {
  knowledge: Distribution;
  dimensions: PerceptionDimension[];
}
export interface ZevPerceptions {
  /** Likert answer codes, 1 (completely disagree) to 7 (completely agree). */
  scale: number[];
  bet: TechPerceptions;
  hfcet: TechPerceptions;
}

// --- tidy_policy.json, tidy_zev.json ---
export interface TidyNode {
  parent_id: number;
  parent: string;
  child_id: number;
  child: string;
  counts: Record<FleetGroup, number>;
}
export interface TidyTree {
  /** Denominators: 70 / 49 / 21. Fleets could give several answers, so shares don't add to 100%. */
  n: Record<FleetGroup, number>;
  nodes: TidyNode[];
}

// --- charging.json ---
/** Fleets that selected each time-of-day slot (multi-select). */
export interface TimeOfDay {
  slots: string[];
  groups: Record<FleetGroup, GroupCounts>;
}
export interface Charging {
  location: Distribution;
  location_by_revenue: Distribution<string>;
  location_by_operation_type: Distribution<string>;
  access_onsite: Distribution;
  access_offsite: Distribution;
  duration_onsite: Distribution;
  duration_offsite: Distribution;
  time_of_day_onsite: TimeOfDay;
  time_of_day_offsite: TimeOfDay;
}

// --- simulator.json ---
export type TruckId = 'bet' | 'hfcet' | 'cngt' | 'dt';
export const TRUCK_IDS: readonly TruckId[] = ['bet', 'hfcet', 'cngt', 'dt'];

export interface Parameter {
  name: string;
  estimate: number;
  t: number | null;
  robust_t: number | null;
  robust_p: number | null;
  stars: string | null;
  type: string;
  fixed: boolean;
}
export interface UtilitySet {
  id: string;
  choice_type: 'forced' | 'unforced';
  segment: 'all' | 'non_ngv' | 'ngv';
  alternative: TruckId;
  scale: string | null;
  formula: string;
}
export interface AttributeLevel {
  attribute: string;
  alternative: TruckId;
  variable: string | null;
  control: 'stepped_slider' | 'radio' | 'fixed';
  order: number;
  value: number;
  display: string;
  in_tested_range: boolean | null;
  enters_utility: boolean;
}
export interface PresetLevel {
  variable: string;
  value: number;
  uses_judgment: string;
  sources: string[];
  rationale: string | null;
}
export interface Scenario {
  id: string;
  levels: PresetLevel[];
}
export interface Source {
  id: string;
  citation: string;
}
export interface Simulator {
  parameters: Parameter[];
  utilities: UtilitySet[];
  levels: AttributeLevel[];
  chargers_kw: number[];
  scenarios: Scenario[];
  sources: Source[];
}

// --- data_version.json ---
export interface DataVersion {
  /** MD5 of each input CSV (files 02-06), keyed by file number. */
  inputs_md5: Record<string, string>;
}
