// The three preset scenarios for one fleet profile, with the same model functions as
// the result bars.
import { simulatorContent } from '../../content/simulator.ts';
import type { ShareBarItem } from '../../components/shareBarItem.ts';
import type { Simulator } from '../../data/types.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { choiceProbabilities, scenarioLevels } from '../../model/probabilities.ts';
import { resultViews } from './results.ts';

export interface ScenarioComparison {
  /** Free choice, then the required choice. */
  choices: {
    id: 'free' | 'required';
    title: string;
    rows: { scenario: string; label: string; items: ShareBarItem[] }[];
  }[];
  table: { columns: string[]; rows: string[][] };
}

export function scenarioComparison(
  simulator: Simulator,
  profile: FleetProfile,
): ScenarioComparison {
  const { comparison, scenarios, results } = simulatorContent;
  const byScenario = simulator.scenarios.map((s) => ({
    scenario: s.id,
    label: scenarios.labels[s.id] ?? s.id,
    views: resultViews(choiceProbabilities(simulator, scenarioLevels(s), profile)),
  }));
  const choices = (['free', 'required'] as const).map((id) => ({
    id,
    title: id === 'free' ? results.freeShort : results.requiredShort,
    rows: byScenario.map(({ scenario, label, views }) => ({
      scenario,
      label,
      items: views[id].items,
    })),
  }));
  return {
    choices,
    table: {
      columns: [results.truckColumn, ...byScenario.map((s) => s.label)],
      // One line per truck and choice, one column per scenario.
      rows: choices.flatMap(({ title, rows }) =>
        (rows[0]?.items ?? []).map((item, i) => [
          comparison.tableRow(title, item.label),
          ...rows.map((row) => row.items[i]?.percent ?? ''),
        ]),
      ),
    },
  };
}
