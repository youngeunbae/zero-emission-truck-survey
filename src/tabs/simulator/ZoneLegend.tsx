import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import styles from './ZoneLegend.module.css';

/** What the clear and shaded parts of the sliders mean. */
export function ZoneLegend() {
  const text = simulatorContent.grid;
  return (
    <div className={styles.legend}>
      <span className={styles.item}>
        <span className={styles.clear} aria-hidden="true" />
        {text.testedZone}
      </span>
      <span className={styles.item}>
        <span className={styles.shaded} aria-hidden="true" />
        {text.shadedZone}
      </span>
      <InfoTip label={text.shadedZone}>
        <p>{text.zoneInfo}</p>
      </InfoTip>
    </div>
  );
}
