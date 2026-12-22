// One parse function per JSON file: takes the raw parsed JSON, checks its shape
// and a few invariants (counts line up with answer codes and add up to n), and
// returns a typed value. A bad file fails loudly here instead of drawing a
// wrong chart.
import {
  arr,
  bool,
  count,
  dict,
  exactKeys,
  fail,
  field,
  type Json,
  nullable,
  num,
  obj,
  oneOf,
  record,
  str,
} from './validate.ts';
import {
  DIMENSION_IDS,
  FLEET_GROUPS,
  FUEL_IDS,
  SECTION_IDS,
  TRUCK_IDS,
  type AttributeLevel,
  type Charging,
  type DataVersion,
  type Distribution,
  type FleetOverview,
  type GroupCounts,
  type GroupMean,
  type Parameter,
  type PerceptionDimension,
  type Policy,
  type SampleSizes,
  type Simulator,
  type TechPerceptions,
  type TidyTree,
  type TimeOfDay,
  type ZevPerceptions,
} from './types.ts';

function groupCounts(value: Json, path: string, length: number, sumsToN: boolean): GroupCounts {
  const o = obj(value, path);
  exactKeys(o, ['n', 'counts', 'suppressed'], path);
  const n = count(field(o, 'n', path), `${path} > n`);
  if ('suppressed' in o && o.suppressed !== true) fail(`${path} > suppressed`, 'expected true');
  const counts = nullable(field(o, 'counts', path), `${path} > counts`, (v, p) => arr(v, p, count));
  if (counts === null) {
    if (o.suppressed !== true) fail(path, 'counts are null but the group is not marked suppressed');
    return { n, counts: null, suppressed: true };
  }
  // A hidden group must never carry its numbers (SPEC §5.3).
  if ('suppressed' in o) fail(path, 'group is marked suppressed but still has counts');
  if (counts.length !== length) fail(`${path} > counts`, `expected ${length} counts`);
  const total = counts.reduce((a, b) => a + b, 0);
  if (sumsToN && total !== n) fail(`${path} > counts`, `add up to ${total}, but n is ${n}`);
  if (!sumsToN && counts.some((c) => c > n)) fail(`${path} > counts`, 'a count is larger than n');
  return { n, counts };
}

function distribution(value: Json, path: string): Distribution {
  const o = obj(value, path);
  exactKeys(o, ['values', 'groups'], path);
  const values = arr(field(o, 'values', path), `${path} > values`, num);
  const groups = record(field(o, 'groups', path), `${path} > groups`, FLEET_GROUPS, (v, p) =>
    groupCounts(v, p, values.length, true),
  );
  checkGroupsAddUp(groups, path);
  return { values, groups };
}

/** A "Break down by" split: groups keyed by answer code instead of fleet size. */
function splitDistribution(value: Json, path: string): Distribution<string> {
  const o = obj(value, path);
  exactKeys(o, ['values', 'groups'], path);
  const values = arr(field(o, 'values', path), `${path} > values`, num);
  const groups = dict(field(o, 'groups', path), `${path} > groups`, (v, p) =>
    groupCounts(v, p, values.length, true),
  );
  return { values, groups };
}

function noDuplicates(ids: readonly string[], path: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) fail(path, `duplicate id ${id}`);
    seen.add(id);
  }
}

/** Small + large fleets make up all fleets. */
function checkGroupsAddUp(groups: Record<'all' | 'small' | 'large', { n: number }>, path: string) {
  if (groups.small.n + groups.large.n !== groups.all.n) {
    fail(
      path,
      `small (${groups.small.n}) + large (${groups.large.n}) is not all (${groups.all.n})`,
    );
  }
}

export function parseSampleSizes(value: Json, path = 'sample_sizes.json'): SampleSizes {
  const o = obj(value, path);
  exactKeys(o, ['sections', 'recruitment'], path);
  const sections = arr(field(o, 'sections', path), `${path} > sections`, (v, p) => {
    const s = obj(v, p);
    exactKeys(s, ['id', 'n', 'n_small', 'n_large'], p);
    const n = count(field(s, 'n', p), `${p} > n`);
    const nSmall = count(field(s, 'n_small', p), `${p} > n_small`);
    const nLarge = count(field(s, 'n_large', p), `${p} > n_large`);
    if (nSmall + nLarge !== n) fail(p, 'n_small + n_large is not n');
    return {
      id: oneOf(field(s, 'id', p), `${p} > id`, SECTION_IDS),
      n,
      n_small: nSmall,
      n_large: nLarge,
    };
  });
  noDuplicates(
    sections.map((x) => x.id),
    `${path} > sections`,
  );
  const missing = SECTION_IDS.filter((id) => !sections.some((s) => s.id === id));
  if (missing.length > 0) fail(`${path} > sections`, `missing ${missing.join(', ')}`);
  const recruitment = arr(field(o, 'recruitment', path), `${path} > recruitment`, (v, p) => {
    const r = obj(v, p);
    exactKeys(r, ['id', 'n'], p);
    return { id: str(field(r, 'id', p), `${p} > id`), n: count(field(r, 'n', p), `${p} > n`) };
  });
  return { sections, recruitment };
}

export function parseFleetOverview(value: Json, path = 'fleet_overview.json'): FleetOverview {
  const o = obj(value, path);
  exactKeys(o, ['fleet_size_bin', 'fuels', 'operation_type', 'annual_revenue_bin'], path);
  const fuels = record(field(o, 'fuels', path), `${path} > fuels`, FLEET_GROUPS, (v, p) => {
    const g = obj(v, p);
    exactKeys(g, ['n', 'counts'], p);
    const n = count(field(g, 'n', p), `${p} > n`);
    const counts = record(field(g, 'counts', p), `${p} > counts`, FUEL_IDS, count);
    if (FUEL_IDS.some((id) => counts[id] > n)) fail(`${p} > counts`, 'a count is larger than n');
    return { n, counts };
  });
  checkGroupsAddUp(fuels, `${path} > fuels`);
  return {
    fleet_size_bin: distribution(field(o, 'fleet_size_bin', path), `${path} > fleet_size_bin`),
    fuels,
    operation_type: distribution(field(o, 'operation_type', path), `${path} > operation_type`),
    annual_revenue_bin: distribution(
      field(o, 'annual_revenue_bin', path),
      `${path} > annual_revenue_bin`,
    ),
  };
}

export function parsePolicy(value: Json, path = 'policy.json'): Policy {
  const o = obj(value, path);
  exactKeys(o, ['policy_awareness', 'policy_response'], path);
  return {
    policy_awareness: distribution(
      field(o, 'policy_awareness', path),
      `${path} > policy_awareness`,
    ),
    policy_response: distribution(field(o, 'policy_response', path), `${path} > policy_response`),
  };
}

function groupMean(value: Json, path: string): GroupMean {
  const o = obj(value, path);
  exactKeys(o, ['n', 'mean'], path);
  const mean = nullable(field(o, 'mean', path), `${path} > mean`, num);
  // Scores are on the 1-7 agreement scale.
  if (mean !== null && (mean < 1 || mean > 7))
    fail(`${path} > mean`, 'expected a score from 1 to 7');
  return { n: count(field(o, 'n', path), `${path} > n`), mean };
}

function techPerceptions(value: Json, path: string, scale: readonly number[]): TechPerceptions {
  const o = obj(value, path);
  exactKeys(o, ['knowledge', 'dimensions'], path);
  const dimensions = arr(
    field(o, 'dimensions', path),
    `${path} > dimensions`,
    (v, p): PerceptionDimension => {
      const d = obj(v, p);
      exactKeys(d, ['id', 'mean', 'items'], p);
      return {
        id: oneOf(field(d, 'id', p), `${p} > id`, DIMENSION_IDS),
        mean: record(field(d, 'mean', p), `${p} > mean`, FLEET_GROUPS, groupMean),
        items: arr(field(d, 'items', p), `${p} > items`, (iv, ip) => {
          const item = obj(iv, ip);
          exactKeys(item, ['id', 'statement', 'reversed', 'distribution'], ip);
          const dist = distribution(field(item, 'distribution', ip), `${ip} > distribution`);
          if (dist.values.join() !== scale.join()) {
            fail(`${ip} > distribution > values`, 'expected the 1-7 answer scale');
          }
          return {
            id: str(field(item, 'id', ip), `${ip} > id`),
            statement: str(field(item, 'statement', ip), `${ip} > statement`),
            reversed: bool(field(item, 'reversed', ip), `${ip} > reversed`),
            distribution: dist,
          };
        }),
      };
    },
  );
  if (dimensions.map((d) => d.id).join() !== DIMENSION_IDS.join()) {
    fail(
      `${path} > dimensions`,
      `expected the six dimensions in order: ${DIMENSION_IDS.join(', ')}`,
    );
  }
  return {
    knowledge: distribution(field(o, 'knowledge', path), `${path} > knowledge`),
    dimensions,
  };
}

export function parseZevPerceptions(value: Json, path = 'zev_perceptions.json'): ZevPerceptions {
  const o = obj(value, path);
  exactKeys(o, ['scale', 'bet', 'hfcet'], path);
  const scale = arr(field(o, 'scale', path), `${path} > scale`, count);
  return {
    scale,
    bet: techPerceptions(field(o, 'bet', path), `${path} > bet`, scale),
    hfcet: techPerceptions(field(o, 'hfcet', path), `${path} > hfcet`, scale),
  };
}

export function parseTidyTree(value: Json, path: string): TidyTree {
  const o = obj(value, path);
  exactKeys(o, ['n', 'nodes'], path);
  const n = record(field(o, 'n', path), `${path} > n`, FLEET_GROUPS, count);
  const nodes = arr(field(o, 'nodes', path), `${path} > nodes`, (v, p) => {
    const node = obj(v, p);
    exactKeys(node, ['parent_id', 'parent', 'child_id', 'child', 'counts'], p);
    const counts = record(field(node, 'counts', p), `${p} > counts`, FLEET_GROUPS, count);
    if (counts.small + counts.large !== counts.all)
      fail(`${p} > counts`, 'small + large is not all');
    if (FLEET_GROUPS.some((g) => counts[g] > n[g]))
      fail(`${p} > counts`, 'a count is larger than n');
    return {
      parent_id: count(field(node, 'parent_id', p), `${p} > parent_id`),
      parent: str(field(node, 'parent', p), `${p} > parent`),
      child_id: count(field(node, 'child_id', p), `${p} > child_id`),
      child: str(field(node, 'child', p), `${p} > child`),
      counts,
    };
  });
  noDuplicates(
    nodes.map((x) => `${x.parent_id}.${x.child_id}`),
    `${path} > nodes`,
  );
  return { n, nodes };
}

function timeOfDay(value: Json, path: string): TimeOfDay {
  const o = obj(value, path);
  exactKeys(o, ['slots', 'groups'], path);
  const slots = arr(field(o, 'slots', path), `${path} > slots`, str);
  const groups = record(field(o, 'groups', path), `${path} > groups`, FLEET_GROUPS, (v, p) =>
    groupCounts(v, p, slots.length, false),
  );
  checkGroupsAddUp(groups, path);
  return { slots, groups };
}

const CHARGING_KEYS = [
  'location',
  'location_by_revenue',
  'location_by_operation_type',
  'access_onsite',
  'access_offsite',
  'duration_onsite',
  'duration_offsite',
  'time_of_day_onsite',
  'time_of_day_offsite',
] as const;

export function parseCharging(value: Json, path = 'charging.json'): Charging {
  const o = obj(value, path);
  exactKeys(o, CHARGING_KEYS, path);
  const d = (key: string) => distribution(field(o, key, path), `${path} > ${key}`);
  const location = d('location');
  const split = (key: string) => {
    const s = splitDistribution(field(o, key, path), `${path} > ${key}`);
    // Every fleet in the charging section falls in exactly one break-down group.
    const total = Object.values(s.groups).reduce((a, g) => a + g.n, 0);
    if (total !== location.groups.all.n) {
      fail(`${path} > ${key}`, `groups add up to ${total}, not ${location.groups.all.n}`);
    }
    return s;
  };
  return {
    location,
    location_by_revenue: split('location_by_revenue'),
    location_by_operation_type: split('location_by_operation_type'),
    access_onsite: d('access_onsite'),
    access_offsite: d('access_offsite'),
    duration_onsite: d('duration_onsite'),
    duration_offsite: d('duration_offsite'),
    time_of_day_onsite: timeOfDay(
      field(o, 'time_of_day_onsite', path),
      `${path} > time_of_day_onsite`,
    ),
    time_of_day_offsite: timeOfDay(
      field(o, 'time_of_day_offsite', path),
      `${path} > time_of_day_offsite`,
    ),
  };
}

export function parseSimulator(value: Json, path = 'simulator.json'): Simulator {
  const o = obj(value, path);
  exactKeys(o, ['parameters', 'utilities', 'levels', 'chargers_kw', 'scenarios', 'sources'], path);
  const parameters = arr(
    field(o, 'parameters', path),
    `${path} > parameters`,
    (v, p): Parameter => {
      const x = obj(v, p);
      exactKeys(x, ['name', 'estimate', 't', 'robust_t', 'robust_p', 'stars', 'type', 'fixed'], p);
      return {
        name: str(field(x, 'name', p), `${p} > name`),
        estimate: num(field(x, 'estimate', p), `${p} > estimate`),
        t: nullable(field(x, 't', p), `${p} > t`, num),
        robust_t: nullable(field(x, 'robust_t', p), `${p} > robust_t`, num),
        robust_p: nullable(field(x, 'robust_p', p), `${p} > robust_p`, num),
        stars: nullable(field(x, 'stars', p), `${p} > stars`, str),
        type: str(field(x, 'type', p), `${p} > type`),
        fixed: bool(field(x, 'fixed', p), `${p} > fixed`),
      };
    },
  );
  const utilities = arr(field(o, 'utilities', path), `${path} > utilities`, (v, p) => {
    const x = obj(v, p);
    exactKeys(x, ['id', 'choice_type', 'segment', 'alternative', 'scale', 'formula'], p);
    return {
      id: str(field(x, 'id', p), `${p} > id`),
      choice_type: oneOf(field(x, 'choice_type', p), `${p} > choice_type`, ['forced', 'unforced']),
      segment: oneOf(field(x, 'segment', p), `${p} > segment`, ['all', 'non_ngv', 'ngv']),
      alternative: oneOf(field(x, 'alternative', p), `${p} > alternative`, TRUCK_IDS),
      scale: nullable(field(x, 'scale', p), `${p} > scale`, str),
      formula: str(field(x, 'formula', p), `${p} > formula`),
    };
  });
  const levels = arr(field(o, 'levels', path), `${path} > levels`, (v, p): AttributeLevel => {
    const x = obj(v, p);
    exactKeys(
      x,
      [
        'attribute',
        'alternative',
        'variable',
        'control',
        'order',
        'value',
        'display',
        'in_tested_range',
        'enters_utility',
      ],
      p,
    );
    return {
      attribute: str(field(x, 'attribute', p), `${p} > attribute`),
      alternative: oneOf(field(x, 'alternative', p), `${p} > alternative`, TRUCK_IDS),
      variable: nullable(field(x, 'variable', p), `${p} > variable`, str),
      control: oneOf(field(x, 'control', p), `${p} > control`, [
        'stepped_slider',
        'radio',
        'fixed',
      ]),
      order: count(field(x, 'order', p), `${p} > order`),
      value: num(field(x, 'value', p), `${p} > value`),
      display: str(field(x, 'display', p), `${p} > display`),
      in_tested_range: nullable(field(x, 'in_tested_range', p), `${p} > in_tested_range`, bool),
      enters_utility: bool(field(x, 'enters_utility', p), `${p} > enters_utility`),
    };
  });
  const scenarios = arr(field(o, 'scenarios', path), `${path} > scenarios`, (v, p) => {
    const x = obj(v, p);
    exactKeys(x, ['id', 'levels'], p);
    return {
      id: str(field(x, 'id', p), `${p} > id`),
      levels: arr(field(x, 'levels', p), `${p} > levels`, (lv, lp) => {
        const l = obj(lv, lp);
        exactKeys(l, ['variable', 'value', 'uses_judgment', 'sources', 'rationale'], lp);
        return {
          variable: str(field(l, 'variable', lp), `${lp} > variable`),
          value: num(field(l, 'value', lp), `${lp} > value`),
          uses_judgment: str(field(l, 'uses_judgment', lp), `${lp} > uses_judgment`),
          sources: arr(field(l, 'sources', lp), `${lp} > sources`, str),
          rationale: nullable(field(l, 'rationale', lp), `${lp} > rationale`, str),
        };
      }),
    };
  });
  const sources = arr(field(o, 'sources', path), `${path} > sources`, (v, p) => {
    const x = obj(v, p);
    exactKeys(x, ['id', 'citation'], p);
    return {
      id: str(field(x, 'id', p), `${p} > id`),
      citation: str(field(x, 'citation', p), `${p} > citation`),
    };
  });
  noDuplicates(
    parameters.map((x) => x.name),
    `${path} > parameters`,
  );
  noDuplicates(
    utilities.map((x) => x.id),
    `${path} > utilities`,
  );
  noDuplicates(
    scenarios.map((x) => x.id),
    `${path} > scenarios`,
  );
  noDuplicates(
    sources.map((x) => x.id),
    `${path} > sources`,
  );
  // Cross-checks the R script also makes: every preset value is a slider level,
  // and every source a preset cites is listed.
  const sourceIds = new Set(sources.map((s) => s.id));
  for (const scenario of scenarios) {
    for (const level of scenario.levels) {
      const exists = levels.some((l) => l.variable === level.variable && l.value === level.value);
      if (!exists)
        fail(
          `${path} > scenarios > ${scenario.id}`,
          `${level.variable} = ${level.value} is not a level`,
        );
      for (const id of level.sources) {
        if (!sourceIds.has(id))
          fail(`${path} > scenarios > ${scenario.id}`, `unknown source ${id}`);
      }
    }
  }
  return {
    parameters,
    utilities,
    levels,
    chargers_kw: arr(field(o, 'chargers_kw', path), `${path} > chargers_kw`, num),
    scenarios,
    sources,
  };
}

export function parseDataVersion(value: Json, path = 'data_version.json'): DataVersion {
  const o = obj(value, path);
  exactKeys(o, ['inputs_md5'], path);
  return { inputs_md5: dict(field(o, 'inputs_md5', path), `${path} > inputs_md5`, str) };
}
