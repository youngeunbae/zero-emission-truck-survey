import { useEffect, useRef, useState, type RefObject } from 'react';
import { ShareBar } from '../../components/ShareBar.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import styles from './QuickResults.module.css';
import type { ResultView } from './results.ts';

interface QuickResultsProps {
  views: readonly ResultView[];
  /** The fleet profile and scenario settings. */
  inputs: RefObject<HTMLElement | null>;
  /** The first of the full result bars. */
  fullBar: RefObject<HTMLElement | null>;
  /** Heading of the full results. */
  resultsHeading: RefObject<HTMLElement | null>;
}

/** Small copy of both result bars at the bottom of the screen while the visitor
 *  changes settings. It goes away when the full results come into view. */
export function QuickResults({ views, inputs, fullBar, resultsHeading }: QuickResultsProps) {
  const panel = useRef<HTMLElement>(null);
  const shown = useIsNeeded(inputs, fullBar, panel);
  const text = simulatorContent.quickResults;

  const goToResults = () => {
    const heading = resultsHeading.current;
    if (!heading) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    // Keyboard and screen reader users continue from the results, too.
    heading.focus({ preventScroll: true });
  };

  return (
    <div className={styles.dock}>
      <section
        ref={panel}
        className={styles.panel}
        aria-label={text.title}
        data-testid="quick-results"
        data-shown={shown}
      >
        <div className={styles.header}>
          <span className={styles.heading}>{text.title}</span>
          <button type="button" className={styles.link} onClick={goToResults}>
            {text.link} <span aria-hidden="true">↓</span>
          </button>
        </div>
        {/* Screen readers get the full results and the spoken summary instead. */}
        <div className={styles.results} aria-hidden="true">
          {views.map((view) => (
            <div key={view.shortTitle}>
              <div className={styles.title}>{view.shortTitle}</div>
              <ShareBar items={view.items} size="compact" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/** True from the moment the inputs reach the panel's place until the first full
 *  result bar, with its percentages, is on screen. */
function useIsNeeded(
  inputs: RefObject<HTMLElement | null>,
  fullBar: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      if (!inputs.current || !fullBar.current || !panel.current) return;
      const { top } = inputs.current.getBoundingClientRect();
      const { bottom } = fullBar.current.getBoundingClientRect();
      const height = panel.current.offsetHeight;
      const screen = document.documentElement.clientHeight;
      setShown(bottom > screen && top < screen - height);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };
    check();
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [inputs, fullBar, panel]);
  return shown;
}
