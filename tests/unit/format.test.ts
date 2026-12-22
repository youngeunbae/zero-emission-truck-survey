import { describe, expect, it } from 'vitest';
import {
  formatCountOf,
  formatPercent,
  formatScore,
  largestRemainder,
} from '../../src/format/numbers.ts';

// Expected values come from SPEC §6 and design §1 / §7, not from the code.
describe('largestRemainder', () => {
  it('rounds the simulator anchor to bars that add to 100 (design §1, card 8)', () => {
    // Today's market, small diesel fleet: BET 3.2%, HFCET 1.3%, diesel 95.5%
    expect(largestRemainder([3.2, 1.3, 95.5])).toEqual([3, 1, 96]);
  });

  it('always adds up to the total', () => {
    const cases = [
      [1, 1, 1],
      [10, 11, 30, 5, 4, 8, 2],
      [0.1, 0.2, 99.7],
      [66.7, 33.3],
    ];
    for (const values of cases) {
      expect(largestRemainder(values).reduce((a, b) => a + b, 0)).toBe(100);
    }
  });

  it('gives thirds to the earlier items on a tie, every time', () => {
    expect(largestRemainder([1, 1, 1])).toEqual([34, 33, 33]);
  });

  it('returns zeros when there is nothing to share', () => {
    expect(largestRemainder([0, 0])).toEqual([0, 0]);
    expect(largestRemainder([])).toEqual([]);
  });
});

describe('formatPercent', () => {
  it('shows whole percentages (design §7)', () => {
    expect(formatPercent(30 / 70)).toBe('43%');
    expect(formatPercent(1)).toBe('100%');
    expect(formatPercent(0)).toBe('0%');
  });

  it('shows shares under 1% as "<1%" (SPEC §6)', () => {
    expect(formatPercent(0.004)).toBe('<1%');
    expect(formatPercent(0.009)).toBe('<1%');
    expect(formatPercent(0.01)).toBe('1%');
  });
});

describe('formatCountOf', () => {
  it('uses the tooltip form "43% (30 of 70)" (design §6)', () => {
    expect(formatCountOf(30, 70)).toBe('43% (30 of 70)');
  });

  it('handles an empty group without dividing by zero', () => {
    expect(formatCountOf(0, 0)).toBe('0% (0 of 0)');
  });
});

describe('formatScore', () => {
  it('shows scores out of 7 with one decimal (design §7)', () => {
    expect(formatScore(3.37)).toBe('3.4');
    expect(formatScore(4)).toBe('4.0');
  });
});
