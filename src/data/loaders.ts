/// <reference types="vite/client" />
// (The reference above lets the Node-side type check, used for tests, see
// import.meta.env too; the app's own check gets it from src/vite-env.d.ts.)
// Typed loaders: fetch a JSON file from public/data/, check it, and return a typed
// value. Each file is fetched once per page visit and shared by every chart
// that asks for it (like reading a file once at the top of an R script).
//
// Components call these (through hooks, added with the first charts) and never
// parse raw JSON themselves (AGENTS.md §4).
import {
  parseCharging,
  parseDataVersion,
  parseFleetOverview,
  parsePolicy,
  parseSampleSizes,
  parseSimulator,
  parseTidyTree,
  parseZevPerceptions,
} from './parse.ts';
import type { Json } from './validate.ts';

/** Every data file the site loads, mapped to its parser. */
export const DATA_FILES = {
  sample_sizes: parseSampleSizes,
  fleet_overview: parseFleetOverview,
  policy: parsePolicy,
  zev_perceptions: parseZevPerceptions,
  tidy_policy: (v: Json) => parseTidyTree(v, 'tidy_policy.json'),
  tidy_zev: (v: Json) => parseTidyTree(v, 'tidy_zev.json'),
  charging: parseCharging,
  simulator: parseSimulator,
  data_version: parseDataVersion,
} as const;

export type DataFileName = keyof typeof DATA_FILES;
export type DataFile<N extends DataFileName> = ReturnType<(typeof DATA_FILES)[N]>;

/** URL of a data file, under the site's base path (/zero-emission-truck-survey/). */
export function dataUrl(name: DataFileName, base: string = import.meta.env.BASE_URL): string {
  return `${base.endsWith('/') ? base : `${base}/`}data/${name}.json`;
}

const cache = new Map<DataFileName, Promise<unknown>>();

export function loadData<N extends DataFileName>(name: N): Promise<DataFile<N>> {
  let pending = cache.get(name);
  if (!pending) {
    pending = fetch(dataUrl(name))
      .then((response) => {
        if (!response.ok) throw new Error(`Couldn't load ${name}.json (HTTP ${response.status})`);
        return response.json() as Promise<Json>;
      })
      .then((raw) => DATA_FILES[name](raw));
    // A failed load isn't cached, so a retry (e.g. after a network blip) can work.
    // Only forget this attempt, not a newer one started after clearDataCache().
    const attempt = pending;
    attempt.catch(() => {
      if (cache.get(name) === attempt) cache.delete(name);
    });
    cache.set(name, pending);
  }
  return pending as Promise<DataFile<N>>;
}

/** For tests: forget loaded files. */
export function clearDataCache(): void {
  cache.clear();
}
