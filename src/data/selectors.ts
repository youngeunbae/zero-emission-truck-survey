// Selectors: small functions that pull one chart's numbers out of a loaded file,
// e.g. "policy response shares for small fleets". Charts use these, so the
// same question is always answered the same way.
import type {
  AttributeLevel,
  Distribution,
  FleetGroup,
  SampleSizes,
  SectionId,
  SectionSize,
  Simulator,
  TechPerceptions,
  TidyTree,
  TruckId,
} from './types.ts';

export function sectionSize(sizes: SampleSizes, id: SectionId): SectionSize {
  const section = sizes.sections.find((s) => s.id === id);
  if (!section) throw new Error(`No sample size for section ${id}`);
  return section;
}

/** One bar of a chart: an answer code, its count, the group n, and the share (0-1). */
export interface ShareRow {
  value: number;
  count: number;
  n: number;
  share: number;
}

/** Rows for one group, or null when the group is suppressed ("Too few to show"). */
export function shareRows<G extends string>(dist: Distribution<G>, group: G): ShareRow[] | null {
  const g = dist.groups[group];
  if (g.counts === null) return null;
  const { n, counts } = g;
  return dist.values.map((value, i) => {
    const c = counts[i] ?? 0;
    return { value, count: c, n, share: n > 0 ? c / n : 0 };
  });
}

/** The row for one answer code (e.g. policy_response 3, "delay as long as possible"). */
export function shareOf<G extends string>(
  dist: Distribution<G>,
  group: G,
  value: number,
): ShareRow | null {
  return shareRows(dist, group)?.find((r) => r.value === value) ?? null;
}

/** Mean of the six dimension means, for one technology (At a glance card 4). */
export function overallPerceptionMean(tech: TechPerceptions, group: FleetGroup): number {
  const means = tech.dimensions.map((d) => d.mean[group].mean);
  if (means.some((m) => m === null)) throw new Error(`Missing dimension mean for ${group}`);
  return (means as number[]).reduce((a, b) => a + b, 0) / means.length;
}

/** Child themes of a tidy tree with their share of the group (multi-coded, so
 *  shares don't add up to 1), largest first. */
export function tidyShares(tree: TidyTree, group: FleetGroup) {
  const n = tree.n[group];
  return tree.nodes
    .map((node) => ({
      ...node,
      count: node.counts[group],
      n,
      share: n > 0 ? node.counts[group] / n : 0,
    }))
    .sort((a, b) => b.count - a.count || a.parent_id - b.parent_id || a.child_id - b.child_id);
}

/** One truck's levels of one simulator attribute, lowest first. Empty when the
 *  truck doesn't have that attribute (e.g. diesel has no on-site station cost). */
export function attributeLevels(
  simulator: Pick<Simulator, 'levels'>,
  attribute: string,
  truck: TruckId,
): AttributeLevel[] {
  return simulator.levels
    .filter((l) => l.attribute === attribute && l.alternative === truck)
    .sort((a, b) => a.order - b.order);
}
