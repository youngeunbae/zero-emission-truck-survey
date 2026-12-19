// The four dashboard tabs (SPEC §7). Each tab has its own URL, e.g. /#/simulator,
// so a link can open a specific tab. Labels come from src/content/site.ts.
export const TAB_IDS = ['fleet', 'simulator', 'policy', 'charging'] as const;

export type TabId = (typeof TAB_IDS)[number];

export const DEFAULT_TAB: TabId = 'fleet';

export function isTabId(value: string | undefined): value is TabId {
  return (TAB_IDS as readonly string[]).includes(value ?? '');
}

export function tabPath(id: TabId): string {
  return `/${id}`;
}
