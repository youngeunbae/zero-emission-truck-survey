import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DATA_FILES, type DataFileName } from '../../src/data/loaders.ts';
import {
  overallPerceptionMean,
  sectionSize,
  shareOf,
  shareRows,
  tidyShares,
} from '../../src/data/selectors.ts';
import { formatCountOf, formatPercent, formatScore } from '../../src/format/numbers.ts';

// Reads the real generated files and checks them against numbers published in
// SPEC §5.1 and the design file (KPI cards §1, section n's §6), which come from
// the papers, not from this code.
function load<N extends DataFileName>(name: N) {
  const raw: unknown = JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
  return DATA_FILES[name](raw) as ReturnType<(typeof DATA_FILES)[N]>;
}

describe('every data file matches its expected shape', () => {
  for (const name of Object.keys(DATA_FILES) as DataFileName[]) {
    it(`${name}.json`, () => {
      expect(() => load(name)).not.toThrow();
    });
  }
});

describe('sample sizes (SPEC §5.1, design §6)', () => {
  const sizes = load('sample_sizes');
  it.each([
    ['overview', 71, 50, 21],
    ['choice_model', 54, 36, 18],
    ['charging', 53, 35, 18],
    ['charging_onsite', 50, 33, 17],
    ['charging_offsite', 17, 13, 4],
    ['perceptions', 70, 49, 21],
  ] as const)('%s: %i (%i small / %i large)', (id, n, small, large) => {
    expect(sectionSize(sizes, id)).toEqual({ id, n, n_small: small, n_large: large });
  });

  it('has the recruitment funnel: about 3,200 contacts, 108 agreed', () => {
    expect(sizes.recruitment.map((r) => r.n)).toEqual([3200, 108]);
  });
});

describe('fleet overview (design §1 cards 2-3, §2)', () => {
  const fleet = load('fleet_overview');
  it('counts 71 fleets: 50 small and 21 large', () => {
    expect([fleet.fuels.all.n, fleet.fuels.small.n, fleet.fuels.large.n]).toEqual([71, 50, 21]);
  });

  it('has 11 ZEV adopters (15%): 11 run BETs, 4 run hydrogen trucks', () => {
    const { counts, n } = fleet.fuels.all;
    expect([counts.zev, counts.bet, counts.hfcet]).toEqual([11, 11, 4]);
    expect(formatPercent(counts.zev / n)).toBe('15%');
  });

  it('has 10 biodiesel or renewable diesel fleets (ⓘ text)', () => {
    expect(fleet.fuels.all.counts.biodiesel_or_renewable_diesel).toBe(10);
  });
});

describe('policy (design §1 card 6, §4)', () => {
  const policy = load('policy');
  it('43% (30 of 70) planned to delay buying ZEVs as long as possible', () => {
    const delay = shareOf(policy.policy_response, 'all', 3);
    expect(delay && formatCountOf(delay.count, delay.n)).toBe('43% (30 of 70)');
  });

  it('17 fleets planned to stay non-ZEV, move or leave (the bracket)', () => {
    const rows = shareRows(policy.policy_response, 'all') ?? [];
    const bracket = rows.filter((r) => r.value >= 4 && r.value <= 6);
    expect(bracket.reduce((a, r) => a + r.count, 0)).toBe(17);
  });
});

describe('ZEV perceptions (design §1 card 4, §4)', () => {
  const zev = load('zev_perceptions');
  it('overall views match the design notes: BET 3.37, HFCET 3.25 (mean of six dimensions)', () => {
    expect(overallPerceptionMean(zev.bet, 'all')).toBeCloseTo(3.37, 2);
    expect(overallPerceptionMean(zev.hfcet, 'all')).toBeCloseTo(3.25, 2);
    // One decimal on screen (design §7). HFCET is 3.246..., which shows as 3.2;
    // the design's card 4 text says 3.3 (flagged for Yune in the PR).
    expect(formatScore(overallPerceptionMean(zev.bet, 'all'))).toBe('3.4');
    expect(formatScore(overallPerceptionMean(zev.hfcet, 'all'))).toBe('3.2');
  });

  it('self-assessed knowledge has n = 69 (one early pilot respondent not asked)', () => {
    expect(zev.bet.knowledge.groups.all.n).toBe(69);
    expect(zev.hfcet.knowledge.groups.all.n).toBe(69);
  });

  it('tags the reversed statements', () => {
    const reversed = zev.bet.dimensions.flatMap((d) =>
      d.items.filter((i) => i.reversed).map((i) => i.id),
    );
    expect(reversed).toEqual(['monetary_adv_2', 'charging_accessibility_2', 'fuel_supply_2']);
  });
});

describe('tidy trees (design §1 card 5)', () => {
  it('top three ZEV themes are 31%, 21% and 14% of 70', () => {
    const top = tidyShares(load('tidy_zev'), 'all').slice(0, 3);
    expect(top.map((t) => t.count)).toEqual([22, 15, 10]);
    expect(top[0]?.child).toMatch(/infrastructure/i);
    expect(top[1]?.child).toMatch(/procurement/i);
    // Two themes tie at 10; card 5 uses limited driving range (Yune, 2026-12-10).
    const tiedAtTen = tidyShares(load('tidy_zev'), 'all').filter((t) => t.count === 10);
    expect(tiedAtTen.some((t) => /driving range/i.test(t.child))).toBe(true);
    expect(top.map((t) => formatPercent(t.share))).toEqual(['31%', '21%', '14%']);
  });

  it('use the 70 / 49 / 21 denominators', () => {
    for (const name of ['tidy_policy', 'tidy_zev'] as const) {
      expect(load(name).n).toEqual({ all: 70, small: 49, large: 21 });
    }
  });
});

describe('charging (design §1 card 7, §5)', () => {
  const charging = load('charging');
  it('68% would charge mostly at their own site', () => {
    const onsite = shareOf(charging.location, 'all', 1);
    expect(onsite && formatCountOf(onsite.count, onsite.n)).toBe('68% (36 of 53)');
  });

  it('off-site charts publish all fleets only (Yune, 2026-12-22)', () => {
    for (const key of ['access_offsite', 'duration_offsite'] as const) {
      expect(charging[key].groups.all.n).toBe(17);
      expect(shareRows(charging[key], 'small')).toBeNull();
      expect(shareRows(charging[key], 'large')).toBeNull();
    }
    expect(charging.time_of_day_offsite.groups.large.counts).toBeNull();
    expect(charging.time_of_day_offsite.groups.small.counts).toBeNull();
  });

  it('never publishes a break-down group under 5 fleets', () => {
    for (const split of [charging.location_by_revenue, charging.location_by_operation_type]) {
      for (const group of Object.values(split.groups)) {
        if (group.n < 5) expect(group.counts).toBeNull();
      }
    }
  });

  it('never leaves exactly one hidden group in a break-down (it could be subtracted out)', () => {
    for (const split of [charging.location_by_revenue, charging.location_by_operation_type]) {
      const hidden = Object.values(split.groups).filter((g) => g.counts === null);
      expect(hidden.length).not.toBe(1);
    }
  });
});
