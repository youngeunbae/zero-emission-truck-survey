// Privacy rules for the public repo (SPEC §5.2, AGENTS.md hard rules 1-3).
// Pure functions, so they can be unit tested; check-privacy.ts applies them to files.

/** File types that could hold respondent-level data. Never allowed in this repo or the site. */
export const FORBIDDEN_EXTENSIONS = [
  '.csv',
  '.tsv',
  '.xlsx',
  '.xls',
  '.rds',
  '.rdata',
  '.rda',
  '.sav',
  '.dta',
  '.parquet',
  '.feather',
  '.arrow',
  '.qs',
  '.xlsm',
  '.ods',
  '.sas7bdat',
  '.zsav',
  '.por',
  // Archives could hide any of the above.
  '.zip',
  '.gz',
  '.7z',
  '.tar',
] as const;

/** Respondent IDs look like the letters en, sp or pilot followed by digits. The
 *  pattern also catches them inside names such as resp_<id>, <id>_wave or camelCase,
 *  but not inside ordinary words (a letter right before "en" means it's a word). */
export const RESPONDENT_ID_PATTERN = new RegExp(
  [
    // Not right after a letter, any letter case (also after _ or -, or before _wave)
    '(?:(?<![A-Za-z])(?:[eE][nN]|[sS][pP]|[pP][iI][lL][oO][tT])',
    // ...or a capitalized ID inside a camelCase name ("id" + "En" + digits)
    '|(?<=[a-z])(?:E[nN]|S[pP]|P(?:ilot|ILOT)))',
    // then an optional - or _, and 2-4 digits not followed by another digit
    '[-_]?\\d{2,4}(?!\\d)',
  ].join(''),
  'g',
);

/** JSON keys that would reveal individual respondents. */
export const FORBIDDEN_JSON_KEYS = ['respondent_id', 'original_id', 'wave', 'id_respondent'];

/** Files that are not scanned for ID patterns: lock files hold random hashes,
 *  and images/fonts are binary. */
const SKIP_CONTENT_SCAN = [/(^|\/)package-lock\.json$/, /\.(png|jpe?g|gif|webp|ico|woff2?)$/i];

export function hasForbiddenExtension(path: string): boolean {
  const lower = path.toLowerCase();
  return FORBIDDEN_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function shouldScanContent(path: string): boolean {
  return !SKIP_CONTENT_SCAN.some((re) => re.test(path));
}

/** Returns each respondent-ID-like string found in the text, with its line number. */
export function findRespondentIds(text: string): { line: number; match: string }[] {
  const found: { line: number; match: string }[] = [];
  text.split('\n').forEach((lineText, index) => {
    for (const m of lineText.matchAll(RESPONDENT_ID_PATTERN)) {
      found.push({ line: index + 1, match: m[0] });
    }
  });
  return found;
}

/** Collects every object key in a parsed JSON value (at any depth). */
export function collectJsonKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectJsonKeys(item, keys);
  } else if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      collectJsonKeys(child, keys);
    }
  }
  return keys;
}

/** Forbidden keys in any JSON file (test fixtures, configs, data). */
export function findForbiddenJsonKeys(keys: Set<string>): string[] {
  return [...keys].filter((key) => FORBIDDEN_JSON_KEYS.includes(key.toLowerCase()));
}

/** Problems with the keys of one data JSON file: forbidden keys, and keys that are
 *  not on the approved list (new fields need Yune's approval, AGENTS.md rule 3). */
export function checkDataJsonKeys(keys: Set<string>, allowed: readonly string[]): string[] {
  const problems: string[] = [];
  for (const key of keys) {
    if (FORBIDDEN_JSON_KEYS.includes(key.toLowerCase())) {
      problems.push(`forbidden field "${key}"`);
    } else if (!allowed.includes(key)) {
      problems.push(`field "${key}" is not on the approved list (scripts/privacy-allowlist.json)`);
    }
  }
  return problems;
}
