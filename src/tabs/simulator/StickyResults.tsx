import { ShareBar } from '../../components/ShareBar.tsx';
import type { ResultView } from './results.ts';
import styles from './StickyResults.module.css';

/** Small copy of both result bars that stays in view while the sliders move.
 *  Hidden from screen readers: the full panels and the spoken summary cover it. */
export function StickyResults({ views }: { views: readonly ResultView[] }) {
  return (
    <div className={styles.sticky} aria-hidden="true" data-testid="sticky-results">
      {views.map((view) => (
        <div key={view.shortTitle} className={styles.result}>
          <div className={styles.title}>{view.shortTitle}</div>
          <ShareBar items={view.items} size="compact" />
        </div>
      ))}
    </div>
  );
}
