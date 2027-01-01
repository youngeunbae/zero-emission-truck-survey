import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Scenario } from '../../data/types.ts';
import { PaperLink } from './PaperLink.tsx';
import styles from './ScenarioButtons.module.css';

interface ScenarioButtonsProps {
  scenarios: readonly Scenario[];
  /** The preset in place, or null for "Custom". */
  active: string | null;
  onSelect: (scenario: Scenario) => void;
  /** Keeps every level as it is. */
  onCustom: () => void;
}

export function ScenarioButtons({ scenarios, active, onSelect, onCustom }: ScenarioButtonsProps) {
  const text = simulatorContent.scenarios;
  const button = (label: string, pressed: boolean, onClick: () => void) => (
    <button
      key={label}
      type="button"
      className={styles.button}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {label}
    </button>
  );
  return (
    <div className={styles.buttons} role="group" aria-label={text.buttonsLabel}>
      {scenarios.map((s) => button(text.labels[s.id] ?? s.id, s.id === active, () => onSelect(s)))}
      <div>
        <div className={styles.custom}>
          {button(text.custom, active === null, onCustom)}
          <InfoTip label={text.buttonsLabel}>
            <p>{text.infoLead}</p>
            <ul>
              {scenarios.map((s) => (
                <li key={s.id}>
                  <b>{text.labels[s.id]}:</b> {text.info[s.id]}
                </li>
              ))}
            </ul>
            <p>
              {text.infoEnd}
              <PaperLink />.
            </p>
          </InfoTip>
        </div>
        {/* The line keeps its height when empty, so the table doesn't move under the
            visitor's finger when a slider turns the scenario into a custom one. */}
        <p className={styles.hint} role="status">
          {active === null && text.customHint}
        </p>
      </div>
    </div>
  );
}
