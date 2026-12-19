// Privacy guard (SPEC §11, CI step 3). Run with: npm run check:privacy
// Fails if the repo or the built site contains a data file type, a respondent ID,
// or a generated JSON field that hasn't been approved.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  checkDataJsonKeys,
  collectJsonKeys,
  findRespondentIds,
  hasForbiddenExtension,
  shouldScanContent,
} from './privacy-rules.ts';

interface Allowlist {
  files: Record<string, string[]>;
}

const root = process.cwd();
const problems: string[] = [];

// Files Git tracks, plus new files not yet committed (but not ignored ones).
function repoFiles(): string[] {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .filter(Boolean)
    .filter((f) => existsSync(join(root, f)));
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [relative(root, full)];
  });
}

function scan(files: string[], label: string) {
  for (const file of files) {
    const path = file.replaceAll('\\', '/');
    if (hasForbiddenExtension(path)) {
      problems.push(`${label}: ${path}: data file type is not allowed`);
      continue;
    }
    if (!shouldScanContent(path)) continue;
    const text = readFileSync(join(root, file), 'utf8');
    for (const { line, match } of findRespondentIds(text)) {
      // Print only where it is, not the match itself, so logs don't repeat an ID.
      problems.push(
        `${label}: ${path}:${line}: looks like a respondent ID (${match.length} characters)`,
      );
    }
  }
}

function checkDataJson(files: string[]) {
  const allowlist = JSON.parse(
    readFileSync(join(root, 'scripts/privacy-allowlist.json'), 'utf8'),
  ) as Allowlist;
  const dataFiles = files.filter((f) => /^(public\/data|tests\/golden)\/.+\.json$/.test(f));
  for (const file of dataFiles) {
    const keys = collectJsonKeys(JSON.parse(readFileSync(join(root, file), 'utf8')));
    const allowed = allowlist.files[file] ?? [];
    for (const p of checkDataJsonKeys(keys, allowed)) problems.push(`repo: ${file}: ${p}`);
  }
}

const files = repoFiles().map((f) => f.replaceAll('\\', '/'));
scan(files, 'repo');
checkDataJson(files);
if (existsSync(join(root, 'dist'))) scan(walk(join(root, 'dist')), 'built site');

if (problems.length > 0) {
  console.error('Privacy check FAILED:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  console.error('\nSee AGENTS.md §3. Remove the data, or ask Yune if this is a false alarm.');
  process.exit(1);
}
console.log(
  `Privacy check passed (${files.length} repo files${existsSync('dist') ? ' + built site' : ''}).`,
);
