import { useId, type ReactNode } from 'react';
import { track } from '../analytics/track.ts';
import { chartContent } from '../content/charts.ts';
import styles from './ChartFrame.module.css';
import { DataTable, type TableData } from './DataTable.tsx';

interface ChartFrameProps {
  /** Short name for analytics, e.g. "simulator_free_choice". */
  id: string;
  title: string;
  /** 4 when the chart sits in a section with its own heading. */
  headingLevel?: 3 | 4;
  /** One plain line under the title. */
  subtitle?: string;
  /** ⓘ next to the title. */
  info?: ReactNode;
  table: TableData;
  onDownload: () => void;
  /** Notes under the chart. */
  footnote?: ReactNode;
  children: ReactNode;
}

// Every chart sits in this frame (SPEC §7): title, notes, "View data table" and
// "Download PNG".
export function ChartFrame(props: ChartFrameProps) {
  const {
    id,
    title,
    headingLevel = 3,
    subtitle,
    info,
    table,
    onDownload,
    footnote,
    children,
  } = props;
  const Heading = `h${headingLevel}` as const;
  const headingId = useId();
  return (
    <section className={styles.frame} aria-labelledby={headingId}>
      <div className={styles.header}>
        <Heading id={headingId} className={styles.title}>
          {title}
        </Heading>
        {info}
      </div>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {children}
      {footnote && <p className={styles.footnote}>{footnote}</p>}
      <div className={styles.actions}>
        <details
          className={styles.details}
          onToggle={(event) => {
            if (event.currentTarget.open) track('data_table_open', { chart: id });
          }}
        >
          <summary>{chartContent.viewTable}</summary>
          <DataTable caption={title} {...table} />
        </details>
        <button
          type="button"
          className={styles.download}
          aria-label={`${chartContent.downloadPng}: ${title}`}
          onClick={() => {
            track('png_download', { chart: id });
            onDownload();
          }}
        >
          {chartContent.downloadPng}
        </button>
      </div>
    </section>
  );
}
