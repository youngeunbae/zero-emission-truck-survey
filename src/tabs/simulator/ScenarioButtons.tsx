import { simulatorContent } from '../../content/simulator.ts';
import type { Scenario } from '../../data/types.ts';
import styles from './ScenarioButtons.module.css';

interface ScenarioButtonsProps {
  scenarios: readonly Scenario[];
  /** The scenario in place, or null after a manual change ("Custom"). */
  active: string | null;
  onSelect: (scenario: Scenario) => void;
  labelledBy: string;
}

export function ScenarioButtons(props: ScenarioButtonsProps) {
  const { scenarios, active, onSelect, labelledBy } = props;
  const { labels, custom } = simulatorContent.scenarios;
  return (
    <div className={styles.buttons} role="group" aria-labelledby={labelledBy}>
      {scenarios.map((scenario) => (
        <button
          key={scenario.id}
          type="button"
          className={styles.button}
          aria-pressed={scenario.id === active}
          onClick={() => onSelect(scenario)}
        >
          {labels[scenario.id] ?? scenario.id}
        </button>
      ))}
      <span role="status" className={styles.status}>
        {active === null && <span className={styles.custom}>{custom}</span>}
      </span>
    </div>
  );
}
