import { InfoTip } from '../../components/InfoTip.tsx';
import { simulatorContent, truckLabels } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import { PaperLink } from './PaperLink.tsx';
import styles from './ScenarioSources.module.css';
import { scenarioSourceTable } from './scenarioSources.ts';

export function ScenarioSources({ simulator }: { simulator: Simulator }) {
  const { title } = simulatorContent.sources;
  return (
    <InfoTip label={title} tag={title} wide>
      <SourceTable simulator={simulator} />
    </InfoTip>
  );
}

function SourceTable({ simulator }: { simulator: Simulator }) {
  const text = simulatorContent.sources;
  const { labels } = simulatorContent.scenarios;
  const { trucks, sources } = scenarioSourceTable(simulator);
  return (
    <>
      <h4>{text.heading}</h4>
      <p>{text.note}</p>
      {/* Focusable, so the keyboard can scroll it sideways on narrow screens. */}
      <div className={styles.scroll} role="region" aria-label={text.title} tabIndex={0}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{simulatorContent.grid.attributeColumn}</th>
              {simulator.scenarios.map((s) => (
                <th key={s.id} scope="col">
                  {labels[s.id]}
                </th>
              ))}
            </tr>
          </thead>
          {trucks.map(({ truck, rows }) => (
            <tbody key={truck}>
              <tr>
                <th scope="rowgroup" colSpan={simulator.scenarios.length + 1}>
                  {truckLabels[truck]}
                </th>
              </tr>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.label}</th>
                  {row.values.map((v) => (
                    <td key={v.scenario}>
                      <b>{v.display}</b>{' '}
                      {v.sources.length > 0 ? `[${v.sources.join(', ')}]` : `(${text.assumption})`}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <h4>{text.listHeading}</h4>
      <ol className={styles.list}>
        {sources.map((s) => (
          <li key={s.id}>
            {s.text} {s.url && <a href={s.url}>{s.url}</a>}
            {s.id === 'PAPER' && <PaperLink />}
          </li>
        ))}
      </ol>
    </>
  );
}
