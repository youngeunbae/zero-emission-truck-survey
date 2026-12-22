import { describe, expect, it } from 'vitest';
import { parsePolicy, parseSampleSizes, parseTidyTree } from '../../src/data/parse.ts';

// The parsers must reject malformed files with a message that says where.
const dist = (groups: object) => ({ values: [1, 2], groups });
const ok = {
  all: { n: 3, counts: [1, 2] },
  small: { n: 2, counts: [1, 1] },
  large: { n: 1, counts: [0, 1] },
};

describe('parsers reject bad data', () => {
  it('accepts a well-formed file', () => {
    expect(() =>
      parsePolicy({ policy_awareness: dist(ok), policy_response: dist(ok) }),
    ).not.toThrow();
  });

  it('rejects counts that do not add up to n', () => {
    const bad = { ...ok, all: { n: 4, counts: [1, 2] } };
    expect(() => parsePolicy({ policy_awareness: dist(bad), policy_response: dist(ok) })).toThrow(
      /policy_awareness > groups > all > counts: add up to 3, but n is 4/,
    );
  });

  it('rejects counts that do not line up with the answer codes', () => {
    const bad = { ...ok, small: { n: 2, counts: [2] } };
    expect(() => parsePolicy({ policy_awareness: dist(bad), policy_response: dist(ok) })).toThrow(
      /expected 2 counts/,
    );
  });

  it('rejects null counts unless the group is marked suppressed', () => {
    const bad = { ...ok, large: { n: 1, counts: null } };
    expect(() => parsePolicy({ policy_awareness: dist(bad), policy_response: dist(ok) })).toThrow(
      /not marked suppressed/,
    );
    const hidden = { ...ok, large: { n: 1, counts: null, suppressed: true } };
    expect(() =>
      parsePolicy({ policy_awareness: dist(hidden), policy_response: dist(ok) }),
    ).not.toThrow();
  });

  it('rejects small + large that is not all', () => {
    const bad = { ...ok, all: { n: 4, counts: [2, 2] } };
    expect(() => parsePolicy({ policy_awareness: dist(bad), policy_response: dist(ok) })).toThrow(
      /small \(2\) \+ large \(1\) is not all \(4\)/,
    );
  });

  it('rejects a hidden group that still carries its counts (privacy)', () => {
    const leaky = { ...ok, large: { n: 1, counts: [0, 1], suppressed: true } };
    expect(() => parsePolicy({ policy_awareness: dist(leaky), policy_response: dist(ok) })).toThrow(
      /suppressed but still has counts/,
    );
  });

  it('rejects a field nobody approved, even under an approved name', () => {
    const extra = { ...ok, all: { n: 3, counts: [1, 2], ids: ['x'] } };
    expect(() => parsePolicy({ policy_awareness: dist(extra), policy_response: dist(ok) })).toThrow(
      /unexpected keys: ids/,
    );
  });

  it('rejects an unexpected group', () => {
    const bad = { ...ok, medium: { n: 0, counts: [0, 0] } };
    expect(() => parsePolicy({ policy_awareness: dist(bad), policy_response: dist(ok) })).toThrow(
      /unexpected keys: medium/,
    );
  });

  it('rejects a missing section', () => {
    expect(() =>
      parseSampleSizes({
        sections: [{ id: 'overview', n: 71, n_small: 50, n_large: 21 }],
        recruitment: [],
      }),
    ).toThrow(/missing choice_model/);
  });

  it('rejects a tidy-tree count larger than its denominator', () => {
    const tree = {
      n: { all: 70, small: 49, large: 21 },
      nodes: [
        {
          parent_id: 1,
          parent: 'A',
          child_id: 1,
          child: 'B',
          counts: { all: 72, small: 50, large: 22 },
        },
      ],
    };
    expect(() => parseTidyTree(tree, 'tidy_zev.json')).toThrow(/larger than n/);
  });
});
