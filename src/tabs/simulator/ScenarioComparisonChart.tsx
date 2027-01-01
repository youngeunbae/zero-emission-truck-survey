import { useId } from 'react';
import { ChartFrame } from '../../components/ChartFrame.tsx';
import { ShareBar } from '../../components/ShareBar.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import type { FleetProfile } from '../../model/fleetProfile.ts';
import { downloadComparisonPng } from './resultPng.ts';
import { profileAnswers } from './resultSetup.ts';
import { scenarioComparison } from './scenarioComparison.ts';
import styles from './ScenarioComparisonChart.module.css';

interface ScenarioComparisonChartProps {
  simulator: Simulator;
  profile: FleetProfile;
  /** Fleets behind the model. */
  n: number;
}

// Small multiples: the same bar for each preset, stacked so the shares line up. It
// follows the fleet profile, not the sliders.
export function ScenarioComparisonChart({ simulator, profile, n }: ScenarioComparisonChartProps) {
  const id = useId();
  const text = simulatorContent.comparison;
  const comparison = scenarioComparison(simulator, profile);
  return (
    <div className={styles.comparison}>
      <ChartFrame
        id="simulator_scenario_comparison"
        headingLevel={4}
        title={text.title}
        subtitle={text.subtitle}
        table={comparison.table}
        onDownload={() =>
          downloadComparisonPng(comparison, profileAnswers(profile), n, `${text.fileName}.png`)
        }
      >
        <div className={styles.choices}>
          {comparison.choices.map((choice) => (
            <div key={choice.id} role="group" aria-labelledby={`${id}-${choice.id}`}>
              <h5 id={`${id}-${choice.id}`} className={styles.choice}>
                {choice.title}
              </h5>
              {choice.rows.map((row) => (
                <div key={row.scenario} className={styles.row}>
                  <p className={styles.scenario}>{row.label}</p>
                  <ShareBar items={row.items} size="medium" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </ChartFrame>
    </div>
  );
}
