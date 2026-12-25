import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseSimulator } from '../../src/data/parse.ts';
import { chargingMinutes } from '../../src/model/chargingTime.ts';
import { fleetVariables, type FleetProfile } from '../../src/model/fleetProfile.ts';
import {
  choiceProbabilities,
  estimatesByName,
  scenarioLevels,
  softmax,
} from '../../src/model/probabilities.ts';
import { unscaledUtilities, valueOf } from '../../src/model/utilities.ts';
import { formatDuration } from '../../src/format/numbers.ts';

// Expected numbers come from SPEC §6, not from this code. The full check
// against R is in golden.test.ts.
const simulator = parseSimulator(JSON.parse(readFileSync('public/data/simulator.json', 'utf8')));
const today = simulator.scenarios.find((s) => s.id === 'today');
if (!today) throw new Error('No "today" preset');
const todayLevels = scenarioLevels(today);

const smallDiesel: FleetProfile = {
  fleetSize: 'small',
  revenue: 'under_15m',
  segment: 'non_ngv',
  betAdopter: false,
  hfcetAdopter: false,
};
const percents = (shares: { truck: string; probability: number }[]) =>
  Object.fromEntries(shares.map((s) => [s.truck, Number((100 * s.probability).toFixed(1))]));

describe('company size is derived from fleet size and revenue (SPEC §6)', () => {
  it.each([
    ['small', 'under_15m', 1, 1],
    ['small', '15m_plus', 1, 0],
    ['large', '15m_plus', 0, 0],
    // A large fleet is always a large company, whatever its revenue.
    ['large', 'under_15m', 0, 0],
  ] as const)('%s fleet, %s: small_fleet %i, small_org %i', (fleetSize, revenue, fleet, org) => {
    const v = fleetVariables({ ...smallDiesel, fleetSize, revenue });
    expect([v.small_fleet, v.small_org]).toEqual([fleet, org]);
    expect([v.large_fleet, v.large_org]).toEqual([1 - fleet, 1 - org]);
  });
});

describe("known results for Today's market (SPEC §6)", () => {
  it('small diesel-only fleet', () => {
    const { forced, unforced } = choiceProbabilities(simulator, todayLevels, smallDiesel);
    expect(percents(unforced)).toEqual({ bet: 3.2, hfcet: 1.3, dt: 95.5 });
    expect(percents(forced)).toEqual({ bet: 66.7, hfcet: 33.3 });
  });

  it('large diesel-only fleet', () => {
    const { forced, unforced } = choiceProbabilities(simulator, todayLevels, {
      ...smallDiesel,
      fleetSize: 'large',
      revenue: '15m_plus',
    });
    const zev = unforced.filter((s) => s.truck !== 'dt').reduce((a, s) => a + s.probability, 0);
    expect(Math.round(100 * zev)).toBe(6);
    expect(forced.map((s) => Math.round(100 * s.probability))).toEqual([74, 26]);
  });
});

describe('choice sets', () => {
  it('only fleets that run natural gas can choose a natural gas truck', () => {
    const trucks = (segment: FleetProfile['segment']) =>
      choiceProbabilities(simulator, todayLevels, { ...smallDiesel, segment }).unforced.map(
        (s) => s.truck,
      );
    expect(trucks('non_ngv').sort()).toEqual(['bet', 'dt', 'hfcet']);
    expect(trucks('ngv').sort()).toEqual(['bet', 'cngt', 'dt', 'hfcet']);
  });
});

describe('softmax', () => {
  it('gives equal shares to equal utilities', () => {
    expect(softmax([2, 2])).toEqual([0.5, 0.5]);
  });
  it('handles very large utilities without overflowing', () => {
    expect(softmax([1000, 1000 + Math.log(3)]).map((p) => Number(p.toFixed(6)))).toEqual([
      0.25, 0.75,
    ]);
  });
});

describe('missing inputs stop with an error instead of giving NaN', () => {
  it('missing level', () => {
    const levels = { ...todayLevels };
    delete (levels as Record<string, number>).bet_range;
    const estimates = estimatesByName(simulator.parameters);
    expect(() => unscaledUtilities(estimates, levels, fleetVariables(smallDiesel))).toThrow(
      'bet_range',
    );
  });
  it('NaN and inherited object names', () => {
    expect(() => valueOf({ a: NaN }, 'a')).toThrow('"a"');
    expect(() => valueOf({}, 'constructor')).toThrow('"constructor"');
  });
});

describe('charging time (SPEC §6)', () => {
  it('150 miles: about 18 min at 1,000 kW, about 6 hr at 50 kW', () => {
    expect(formatDuration(chargingMinutes(1.5, 1000))).toBe('about 18 min');
    expect(formatDuration(chargingMinutes(1.5, 50))).toBe('about 6 hr');
  });
  it('200 miles at 150 kW reads "about 2 hr 30 min" (design §3)', () => {
    expect(formatDuration(chargingMinutes(2, 150))).toBe('about 2 hr 30 min');
  });
  it('rounds to the minute under 1 hour and to 10 minutes above', () => {
    expect(chargingMinutes(1.5, 350)).toBe(51);
    expect(chargingMinutes(2, 350)).toBe(60);
    expect(chargingMinutes(3, 50)).toBe(620);
  });
  it('rejects a zero range or charger', () => {
    expect(() => chargingMinutes(0, 150)).toThrow(RangeError);
    expect(() => chargingMinutes(2, 0)).toThrow(RangeError);
  });
});

describe('formatDuration', () => {
  it.each([
    [18, 'about 18 min'],
    [60, 'about 1 hr'],
    [150, 'about 2 hr 30 min'],
  ])('%i minutes: %s', (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text);
  });
});
