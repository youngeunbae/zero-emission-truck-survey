import { describe, expect, it } from 'vitest';
import { DEFAULT_TAB, isTabId, TAB_IDS, tabPath } from '../../src/app/tabs.ts';

// Expected values come from SPEC §7 (tab URLs), not from the code.
describe('tab routes', () => {
  it('has the four tabs from SPEC §7, in order', () => {
    expect([...TAB_IDS]).toEqual(['fleet', 'simulator', 'policy', 'charging']);
  });

  it('builds the URL path for each tab', () => {
    expect(TAB_IDS.map(tabPath)).toEqual(['/fleet', '/simulator', '/policy', '/charging']);
  });

  it('opens Fleet overview by default', () => {
    expect(DEFAULT_TAB).toBe('fleet');
  });

  it('recognizes only real tab ids', () => {
    expect(isTabId('simulator')).toBe(true);
    expect(isTabId('about')).toBe(false);
    expect(isTabId('')).toBe(false);
    expect(isTabId(undefined)).toBe(false);
  });
});
