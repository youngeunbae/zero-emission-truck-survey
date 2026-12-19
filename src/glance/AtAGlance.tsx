import { glanceContent } from '../content/glance.ts';
import styles from './AtAGlance.module.css';

// "At a glance" summary above the tabs (SPEC §7). Placeholder until Milestone 5,
// which adds the context paragraph, KPI cards and the fold behavior.
export function AtAGlance() {
  return (
    <section className={styles.glance} aria-labelledby="glance-heading">
      <h2 id="glance-heading" className={styles.heading}>
        {glanceContent.heading}
      </h2>
      <p className={styles.text}>{glanceContent.placeholder}</p>
    </section>
  );
}
