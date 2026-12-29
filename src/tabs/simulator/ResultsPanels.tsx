import { Link } from 'react-router';
import { tabPath } from '../../app/tabs.ts';
import { ChartFrame } from '../../components/ChartFrame.tsx';
import { InfoTip } from '../../components/InfoTip.tsx';
import { ShareBar } from '../../components/ShareBar.tsx';
import { simulatorContent } from '../../content/simulator.ts';
import { downloadResultPng } from './resultPng.ts';
import type { ResultView } from './results.ts';
import styles from './ResultsPanels.module.css';

interface ResultsPanelsProps {
  free: ResultView;
  required: ResultView;
  /** Fleets behind the model. */
  n: number;
  /** Fleet and scenario in one line, printed on the downloaded image. */
  setup: string;
}

export function ResultsPanels({ free, required, n, setup }: ResultsPanelsProps) {
  const text = simulatorContent.results;
  const panel = (view: ResultView, id: string, extra: object) => (
    <ChartFrame
      id={`simulator_${id}`}
      title={view.title}
      table={{
        columns: [text.truckColumn, text.shareColumn],
        rows: view.items.map((i) => [i.label, i.percent]),
      }}
      onDownload={() =>
        downloadResultPng(view, n, setup, `truck-choice-${id.replace('_', '-')}.png`)
      }
      {...extra}
    >
      <ShareBar items={view.items} size="large" />
    </ChartFrame>
  );
  return (
    <div>
      <div className={styles.panels}>
        {panel(free, 'free_choice', {})}
        {panel(required, 'required_choice', {
          footnote: (
            <>
              {text.requiredNote}
              <Link to={tabPath('policy')}>{text.requiredNoteLink}</Link>
              {text.requiredNoteEnd}
            </>
          ),
        })}
      </div>
      <div className={styles.caption}>
        <p>{text.caption}</p>
        <LimitationsTip n={n} />
      </div>
      <p className={styles.compare}>{simulatorContent.compareNote}</p>
    </div>
  );
}

function LimitationsTip({ n }: { n: number }) {
  const { title, items, more } = simulatorContent.limitations;
  const { paper } = simulatorContent;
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
        <a href={paper.url}>{paper.name}</a>.
      </p>
    </InfoTip>
  );
}
