import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSimulator } from '../../src/data/parse.ts';
import { attributeLevels } from '../../src/data/selectors.ts';
import { formatKw, formatPValue } from '../../src/format/numbers.ts';
import { choiceProbabilities, scenarioLevels } from '../../src/model/probabilities.ts';
import {
  ATTRIBUTE_ROWS,
  fixedText,
  spokenLevel,
  type AttributeId,
} from '../../src/tabs/simulator/attributeRows.ts';
import { wrapText } from '../../src/tabs/simulator/resultPng.ts';
import { resultViews, spokenResult } from '../../src/tabs/simulator/results.ts';
import { scenarioSourceTable } from '../../src/tabs/simulator/scenarioSources.ts';
import {
  activeScenario,
  defaultSettings,
  isWeakEvidence,
  robustPValues,
  visibleTrucks,
} from '../../src/tabs/simulator/simulatorState.ts';

// Expected values come from docs/design.md §3 and SPEC §6.
const simulator = parseSimulator(JSON.parse(readFileSync('public/data/simulator.json', 'utf8')));
const start = defaultSettings(simulator);
const row = (id: AttributeId) => {
  const found = ATTRIBUTE_ROWS.find((r) => r.id === id);
  if (!found) throw new Error(`No row ${id}`);
  return found;
};

describe('default view and scenarios', () => {
  it("opens on Today's market for a small diesel-only fleet", () => {
    expect(activeScenario(simulator.scenarios, start)).toBe('today');
    expect(start.profile).toEqual({
      fleetSize: 'small',
      revenue: 'under_15m',
      segment: 'non_ngv',
      betAdopter: false,
      hfcetAdopter: false,
    });
  });

  it.each(simulator.scenarios.map((s) => [s.id, s] as const))('recognizes %s', (id, scenario) => {
    expect(
      activeScenario(simulator.scenarios, { ...start, levels: scenarioLevels(scenario) }),
    ).toBe(id);
  });

  it('is Custom after a change', () => {
    const levels = { ...start.levels, bet_range: 5 };
    expect(activeScenario(simulator.scenarios, { ...start, levels })).toBeNull();
  });

  it('is Custom when the visitor picks it, whatever the levels', () => {
    expect(activeScenario(simulator.scenarios, { ...start, custom: true })).toBeNull();
  });

  it('ignores a CNG change while the CNG column is hidden', () => {
    const levels = { ...start.levels, cngt_pcost: 1 };
    const ngv = { ...start.profile, segment: 'ngv' } as const;
    expect(activeScenario(simulator.scenarios, { ...start, levels })).toBe('today');
    expect(activeScenario(simulator.scenarios, { ...start, levels, profile: ngv })).toBeNull();
  });

  it('shows CNG only for fleets that run natural gas', () => {
    expect(visibleTrucks(start.profile)).toEqual(['bet', 'hfcet', 'dt']);
    expect(visibleTrucks({ ...start.profile, segment: 'ngv' })).toContain('cngt');
  });

  it('has a level for every scenario value, so every slider can show it', () => {
    for (const scenario of simulator.scenarios) {
      for (const { variable, value } of scenario.levels) {
        const levels = simulator.levels.filter((l) => l.variable === variable);
        expect(
          levels.map((l) => l.value),
          `${scenario.id} ${variable}`,
        ).toContain(value);
      }
    }
  });
});

describe('weak evidence tags (robust p > 0.05, SPEC §6)', () => {
  it('marks the three controls', () => {
    expect(isWeakEvidence(simulator.parameters, 'ocost')).toBe(true);
    expect(isWeakEvidence(simulator.parameters, 'offsite')).toBe(true);
    expect(isWeakEvidence(simulator.parameters, 'onsiteHfcet')).toBe(true);
  });

  it('shows the p-values in the approved text', () => {
    expect(robustPValues(simulator.parameters, 'ocost').map(formatPValue)).toEqual([
      '0.26',
      '0.14',
    ]);
  });

  it('drops the tag if an estimate becomes significant', () => {
    const parameters = simulator.parameters.map((p) =>
      p.name === 'b_onsite_hfcet' ? { ...p, robust_p: 0.01 } : p,
    );
    expect(isWeakEvidence(parameters, 'onsiteHfcet')).toBe(false);
  });
});

describe('text for attribute values', () => {
  const level = (id: AttributeId, truck: 'bet' | 'hfcet' | 'cngt' | 'dt', value?: number) => {
    const levels = attributeLevels(simulator, id, truck);
    const found = value === undefined ? levels[0] : levels.find((l) => l.value === value);
    if (!found) throw new Error(`No level ${id} ${truck}`);
    return found;
  };

  it('fixed values read as in the design', () => {
    expect(fixedText('refuel_time', level('refuel_time', 'cngt'))).toBe(
      '10 min fast-fill, 5–9 hr slow-fill',
    );
    expect(fixedText('refuel_time', level('refuel_time', 'dt'))).toBe('5 min');
    expect(fixedText('emission', level('emission', 'cngt'))).toBe('25%');
    expect(fixedText('range', level('range', 'dt'))).toBe('700 miles');
  });

  it('screen readers hear the value and its zone', () => {
    expect(spokenLevel(row('pcost'), level('pcost', 'bet', 1.5))).toBe(
      '150% of diesel, included in survey',
    );
    expect(spokenLevel(row('pcost'), level('pcost', 'bet', 0.5))).toBe(
      '50% of diesel, not included in survey',
    );
  });

  it('formats p-values and charger power', () => {
    expect(formatPValue(0.004)).toBe('<0.01');
    expect(() => formatPValue(1.2)).toThrow(RangeError);
    expect(formatKw(1000)).toBe('1,000 kW');
    expect(() => formatKw(0)).toThrow(RangeError);
  });
});

describe('result bars', () => {
  it('diesel-only fleet: title without CNG, percentages add up', () => {
    const { free, required } = resultViews(
      choiceProbabilities(simulator, start.levels, start.profile),
    );
    expect(free.title).toBe('Free choice: zero-emission or diesel');
    expect(spokenResult(free)).toBe(
      'Free choice: zero-emission or diesel: Battery-electric 3%, Hydrogen 1%, Diesel 96%.',
    );
    expect(required.items.map((i) => i.percent)).toEqual(['67%', '33%']);
  });

  it('natural gas fleet: CNG in the title and before diesel in the bar', () => {
    const { free } = resultViews(
      choiceProbabilities(simulator, start.levels, { ...start.profile, segment: 'ngv' }),
    );
    expect(free.title).toBe('Free choice: zero-emission, diesel or CNG');
    expect(free.items.map((i) => i.label)).toEqual([
      'Battery-electric',
      'Hydrogen',
      'CNG',
      'Diesel',
    ]);
  });
});

describe('scenario sources table', () => {
  const { trucks, sources } = scenarioSourceTable(simulator);
  const values = trucks.flatMap((t) => t.rows.flatMap((r) => r.values));

  it('covers every preset value', () => {
    expect(values).toHaveLength(simulator.scenarios.flatMap((s) => s.levels).length);
  });

  it('has three values without a source, all in Enhanced Policy Support', () => {
    const assumed = values.filter((v) => v.sources.length === 0);
    expect(assumed.map((v) => v.scenario)).toEqual(Array(3).fill('enhanced_policy'));
  });

  it('numbers only the sources in use, and separates their web address', () => {
    const cited = new Set(values.flatMap((v) => v.sources));
    expect(sources.map((s) => s.number)).toEqual([...cited].sort((a, b) => a - b));
    expect(sources.filter((s) => s.url === null).map((s) => s.id)).toEqual(['PAPER']);
    for (const s of sources) expect(s.text).not.toContain('http');
  });
});

it('wraps image text into lines that fit', () => {
  expect(wrapText('one two three four', 9, (s) => s.length)).toEqual(['one two', 'three', 'four']);
  expect(wrapText('', 9, (s) => s.length)).toEqual([]);
});
