import { useId, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router';
import { tabPath } from '../../app/tabs.ts';
import { ChartFrame } from '../../components/ChartFrame.tsx';
import { InfoTip } from '../../components/InfoTip.tsx';
import { ShareBar } from '../../components/ShareBar.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import { PaperLink } from './PaperLink.tsx';
import { downloadResultPng } from './resultPng.ts';
import type { ResultView } from './results.ts';
import styles from './ResultsPanels.module.css';
import { ScenarioSources } from './ScenarioSources.tsx';

interface ResultsPanelsProps {
  simulator: Simulator;
  /** "View full results" jumps here. */
  headingRef: RefObject<HTMLHeadingElement | null>;
  /** Tells Quick Results when the first bar is on screen. */
  barRef: RefObject<HTMLDivElement | null>;
  free: ResultView;
  required: ResultView;
  /** Fleets behind the model. */
  n: number;
  /** Fleet and scenario in one line, printed on the downloaded image. */
  setup: string;
}

export function ResultsPanels(props: ResultsPanelsProps) {
  const { simulator, headingRef, barRef, free, required, n, setup } = props;
  const headingId = useId();
  const text = simulatorContent.results;
  const panel = (view: ResultView, id: 'free' | 'required', footnote?: ReactNode) => (
    <ChartFrame
      id={`simulator_${id}_choice`}
      headingLevel={4}
      footnote={footnote}
      title={view.title}
      table={{
        columns: [text.truckColumn, text.shareColumn],
        rows: view.items.map((i) => [i.label, i.percent]),
      }}
      onDownload={() => downloadResultPng(view, n, setup, `${text.fileNames[id]}.png`)}
    >
      <div ref={id === 'free' ? barRef : undefined}>
        <ShareBar items={view.items} size="large" />
      </div>
    </ChartFrame>
  );
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h3 ref={headingRef} id={headingId} className={styles.heading} tabIndex={-1}>
        {text.heading}
      </h3>
      <div className={styles.panels}>
        {panel(free, 'free')}
        {panel(
          required,
          'required',
          <>
            {text.requiredNote}
            <Link to={tabPath('policy')}>{text.requiredNoteLink}</Link>
            {text.requiredNoteEnd}
          </>,
        )}
      </div>
      <p className={styles.caption}>{text.caption}</p>
      <div>
        <LimitationsTip n={n} />
      </div>
      <div>
        <ScenarioSources simulator={simulator} />
      </div>
    </section>
  );
}

function LimitationsTip({ n }: { n: number }) {
  const { title, items, more } = simulatorContent.limitations;
  return (
    <InfoTip label={title} tag={title}>
      <h4>{title}</h4>
      <ol>
        {items.map((item, i) => (
          <li key={i}>{typeof item === 'function' ? item(n) : item}</li>
        ))}
      </ol>
      <p>
        {more}
        <PaperLink />.
      </p>
    </InfoTip>
  );
}
