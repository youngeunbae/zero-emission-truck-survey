// Small helpers that check a parsed JSON value has the expected shape, and say
// exactly where it doesn't ("fleet_overview.json > fuels > small > n: expected
// a number"). Like stopifnot() with a useful message. No library needed.

export class DataShapeError extends Error {
  constructor(path: string, problem: string) {
    super(`${path}: ${problem}`);
    this.name = 'DataShapeError';
  }
}

export type Json = unknown;

export function fail(path: string, problem: string): never {
  throw new DataShapeError(path, problem);
}

export function obj(value: Json, path: string): Record<string, Json> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    fail(path, 'expected an object');
  }
  return value as Record<string, Json>;
}

/** Fails on any key not in `allowed`, so an unapproved field can't slip
 *  through under an approved name (a second guard after the privacy check). */
export function exactKeys(o: Record<string, Json>, allowed: readonly string[], path: string): void {
  const extra = Object.keys(o).filter((k) => !allowed.includes(k));
  if (extra.length > 0) fail(path, `unexpected keys: ${extra.join(', ')}`);
}

export function field(o: Record<string, Json>, key: string, path: string): Json {
  if (!(key in o)) fail(`${path} > ${key}`, 'missing');
  return o[key];
}

export function num(value: Json, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(path, 'expected a number');
  return value;
}

/** A whole number of fleets, 0 or more. */
export function count(value: Json, path: string): number {
  const n = num(value, path);
  if (!Number.isInteger(n) || n < 0) fail(path, 'expected a whole number, 0 or more');
  return n;
}

export function str(value: Json, path: string): string {
  if (typeof value !== 'string') fail(path, 'expected text');
  return value;
}

export function bool(value: Json, path: string): boolean {
  if (typeof value !== 'boolean') fail(path, 'expected true or false');
  return value;
}

export function nullable<T>(value: Json, path: string, read: (v: Json, p: string) => T): T | null {
  return value === null ? null : read(value, path);
}

export function arr<T>(value: Json, path: string, read: (v: Json, p: string) => T): T[] {
  if (!Array.isArray(value)) fail(path, 'expected a list');
  return value.map((item, i) => read(item, `${path} > ${i}`));
}

export function oneOf<T extends string>(value: Json, path: string, allowed: readonly T[]): T {
  const s = str(value, path);
  if (!(allowed as readonly string[]).includes(s)) {
    fail(path, `expected one of ${allowed.join(', ')}`);
  }
  return s as T;
}

/** An object with exactly these keys, each read the same way. */
export function record<K extends string, T>(
  value: Json,
  path: string,
  keys: readonly K[],
  read: (v: Json, p: string) => T,
): Record<K, T> {
  const o = obj(value, path);
  const extra = Object.keys(o).filter((k) => !(keys as readonly string[]).includes(k));
  if (extra.length > 0) fail(path, `unexpected keys: ${extra.join(', ')}`);
  const out = {} as Record<K, T>;
  for (const key of keys) out[key] = read(field(o, key, path), `${path} > ${key}`);
  return out;
}

/** An object with any keys, each read the same way (e.g. groups keyed by answer code). */
export function dict<T>(
  value: Json,
  path: string,
  read: (v: Json, p: string) => T,
): Record<string, T> {
  const o = obj(value, path);
  const out: Record<string, T> = {};
  for (const [key, v] of Object.entries(o)) out[key] = read(v, `${path} > ${key}`);
  return out;
}
