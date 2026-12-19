import { describe, expect, it } from 'vitest';
import {
  checkDataJsonKeys,
  collectJsonKeys,
  findRespondentIds,
  hasForbiddenExtension,
  shouldScanContent,
} from '../../scripts/privacy-rules.ts';

// Test IDs are built from parts so this file doesn't itself contain an ID-like string.
const id = (prefix: string, digits: string) => prefix + digits;

describe('privacy rules', () => {
  it('blocks data file types, in any letter case', () => {
    for (const f of ['a.csv', 'b/C.XLSX', 'm.rds', 'x.RData', 's.sav', 'd.dta', 'p.parquet']) {
      expect(hasForbiddenExtension(f)).toBe(true);
    }
    for (const f of ['src/App.tsx', 'public/data/kpi.json', 'README.md']) {
      expect(hasForbiddenExtension(f)).toBe(false);
    }
  });

  it('finds respondent-ID patterns with their line numbers', () => {
    const text = `ok line\nnote: ${id('en', '12')} and ${id('pilot', '07')}\n${id('SP', '03')}`;
    expect(findRespondentIds(text)).toEqual([
      { line: 2, match: id('en', '12') },
      { line: 2, match: id('pilot', '07') },
      { line: 3, match: id('SP', '03') },
    ]);
    expect(findRespondentIds(`${id('en', '_99')}`)).toHaveLength(1);
  });

  it('ignores ordinary words and numbers', () => {
    const text = 'open 2023, spend 12, tokens, sp, en dash, pilot survey, lengthen12x, en1';
    expect(findRespondentIds(text)).toEqual([]);
  });

  it('skips the lock file and binary files', () => {
    expect(shouldScanContent('package-lock.json')).toBe(false);
    expect(shouldScanContent('public/og-image.png')).toBe(false);
    expect(shouldScanContent('src/app/App.tsx')).toBe(true);
  });

  it('collects JSON keys at every depth', () => {
    const keys = collectJsonKeys({ a: 1, b: [{ c: 2 }, { d: { e: 3 } }] });
    expect([...keys].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('rejects forbidden and unapproved JSON fields', () => {
    const keys = new Set(['group', 'n', 'respondent_id', 'extra']);
    expect(checkDataJsonKeys(keys, ['group', 'n'])).toEqual([
      'forbidden field "respondent_id"',
      'field "extra" is not on the approved list (scripts/privacy-allowlist.json)',
    ]);
    expect(checkDataJsonKeys(new Set(['group', 'n']), ['group', 'n'])).toEqual([]);
  });
});
