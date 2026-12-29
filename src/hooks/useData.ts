import { use } from 'react';
import { loadData, type DataFile, type DataFileName } from '../data/loaders.ts';

const requested = new Map<DataFileName, Promise<unknown>>();

/** A data file for a component. The tab shows "Loading…" until it arrives, or the
 *  error message with a Reload button if it can't be loaded.
 *
 *  React asks again on every try, so it must get the same promise each time, also
 *  after a failure. (loadData forgets failed loads; on its own that would start a
 *  new download on every try, endlessly.) */
export function useData<N extends DataFileName>(name: N): DataFile<N> {
  let pending = requested.get(name);
  if (!pending) {
    pending = loadData(name);
    requested.set(name, pending);
  }
  return use(pending as Promise<DataFile<N>>);
}
