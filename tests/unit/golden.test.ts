import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSimulator } from '../../src/data/parse.ts';
import { choiceProbabilities, scenarioLevels } from '../../src/model/probabilities.ts';
import type { FleetProfile } from '../../src/model/fleetProfile.ts';

// The simulator must match R (SPEC §6, AGENTS.md rule 9). The answer key is
// written by r/golden_probabilities.R in the private repo; never edit it by
// hand, loosen TOLERANCE or drop a case to make this pass.
const TOLERANCE = 1e-6;

interface Golden {
  parameters: { name: string; estimate: number }[];
  scenarios: {
    id: string;
    group: 'preset' | 'one_change' | 'all_changed';
    description: string;
    levels: { variable: string; value: number }[];
  }[];
  profiles: {
    id: string;
    description: string;
    small_fleet: 0 | 1;
    small_org: 0 | 1;
    segment: 'non_ngv' | 'ngv';
    bet_adopter: 0 | 1;
    hfcet_adopter: 0 | 1;
  }[];
  cases: {
    id: string;
    scenario: string;
    profile: string;
    forced: Record<string, number>;
    unforced: Record<string, number>;
  }[];
}

const golden = JSON.parse(readFileSync('tests/golden/simulator_cases.json', 'utf8')) as Golden;
const simulator = parseSimulator(JSON.parse(readFileSync('public/data/simulator.json', 'utf8')));

/** The answers a visitor would give to describe a golden profile. */
function toFleetProfile(p: Golden['profiles'][number]): FleetProfile {
  return {
    fleetSize: p.small_fleet === 1 ? 'small' : 'large',
    revenue: p.small_org === 1 ? 'under_15m' : '15m_plus',
    segment: p.segment,
    betAdopter: p.bet_adopter === 1,
    hfcetAdopter: p.hfcet_adopter === 1,
  };
}

describe('the answer key and the site use the same model', () => {
  it('has the same 16 parameter values', () => {
    expect(golden.parameters).toHaveLength(16);
    expect(simulator.parameters.map(({ name, estimate }) => ({ name, estimate }))).toEqual(
      golden.parameters,
    );
  });

  it('has the same presets', () => {
    const presets = golden.scenarios.filter((s) => s.group === 'preset');
    expect(simulator.scenarios.map((s) => [s.id, scenarioLevels(s)])).toEqual(
      presets.map((s) => [s.id, scenarioLevels({ id: s.id, levels: withSources(s.levels) })]),
    );
  });

  it('has the agreed 77 scenarios, 24 different profiles and 1,848 cases (SPEC §6)', () => {
    const count = (group: string) => golden.scenarios.filter((s) => s.group === group).length;
    expect([count('preset'), count('one_change'), count('all_changed')]).toEqual([3, 71, 3]);
    expect(golden.scenarios).toHaveLength(77);
    const fleets = golden.profiles.map((p) => JSON.stringify(toFleetProfile(p)));
    expect(new Set(fleets).size).toBe(24);
    expect(golden.cases).toHaveLength(1848);
  });

  it('covers every level of every control, for every fleet profile', () => {
    const today = golden.scenarios.find((s) => s.id === 'today');
    const seen = new Set(
      golden.scenarios
        .filter((s) => s.group === 'one_change' || s === today)
        .flatMap((s) => s.levels.map((l) => `${l.variable}=${l.value}`)),
    );
    const controls = simulator.levels.filter((l) => l.enters_utility && l.control !== 'fixed');
    expect(controls.length).toBeGreaterThan(0);
    expect(controls.filter((l) => !seen.has(`${l.variable}=${l.value}`))).toEqual([]);

    expect(golden.profiles).toHaveLength(24);
    const ids = golden.scenarios.flatMap((s) => golden.profiles.map((p) => `${s.id}--${p.id}`));
    expect(golden.cases.map((c) => c.id)).toEqual(ids);
  });
});

function withSources(levels: Golden['scenarios'][number]['levels']) {
  return levels.map((l) => ({ ...l, sources: [] }));
}

describe('every probability matches R to within 1e-6', () => {
  const profiles = new Map(golden.profiles.map((p) => [p.id, p]));

  it.each(golden.scenarios.map((s) => [s.description, s] as const))('%s', (_, scenario) => {
    const levels = scenarioLevels({ id: scenario.id, levels: withSources(scenario.levels) });
    const cases = golden.cases.filter((c) => c.scenario === scenario.id);
    expect(cases).toHaveLength(24);
    for (const c of cases) {
      const profile = profiles.get(c.profile);
      if (!profile) throw new Error(`Unknown profile ${c.profile}`);
      const result = choiceProbabilities(simulator, levels, toFleetProfile(profile));
      for (const choice of ['forced', 'unforced'] as const) {
        const shares = result[choice];
        expect(shares.map((s) => s.truck).sort(), `${c.id} ${choice}`).toEqual(
          Object.keys(c[choice]).sort(),
        );
        for (const { truck, probability } of shares) {
          const difference = Math.abs(probability - (c[choice][truck] ?? NaN));
          expect(difference, `${c.id} ${choice} ${truck}`).toBeLessThan(TOLERANCE);
        }
      }
    }
  });
});
