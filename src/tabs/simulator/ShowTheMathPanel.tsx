import * as Dialog from '@radix-ui/react-dialog';
import { Fragment, type RefObject } from 'react';
import { simulatorContent } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import { DERIVED_TERMS, MARKERS, parameterRows, utilityGroups } from './modelMath.ts';
import { PaperLink } from './PaperLink.tsx';
import buttonStyles from './ShowTheMath.module.css';
import styles from './ShowTheMathPanel.module.css';

const text = simulatorContent.math;

interface ShowTheMathPanelProps {
  simulator: Simulator;
  onClose: () => void;
  /** Where the keyboard goes when the panel closes. */
  button: RefObject<HTMLButtonElement | null>;
}

// Slides over the page from the right (the whole screen on phones). Esc, "Close" or a
// click beside it closes it.
export function ShowTheMathPanel({ simulator, onClose, button }: ShowTheMathPanelProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content
          className={styles.drawer}
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            button.current?.focus();
          }}
        >
          <div className={styles.header}>
            <Dialog.Title className={styles.title}>{text.title}</Dialog.Title>
            <Dialog.Close className={buttonStyles.button}>{text.close}</Dialog.Close>
          </div>
          <Utilities simulator={simulator} />
          <Parameters simulator={simulator} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Formula({ name, formula }: { name: string; formula: string }) {
  return (
    <p className={styles.formula}>
      <b>{name}</b> = {formula.replaceAll('*', '×')}
    </p>
  );
}

function Utilities({ simulator }: { simulator: Simulator }) {
  return (
    <section>
      <h3>{text.utilityHeading}</h3>
      {utilityGroups(simulator.utilities).map(({ id, functions }) => (
        <div key={id}>
          <h4>{text.groups[id] ?? id}</h4>
          {functions.map(([name, formula]) => (
            <Formula key={name} name={name} formula={formula} />
          ))}
        </div>
      ))}
      <h4>{text.derivedHeading}</h4>
      {DERIVED_TERMS.map(([name, formula]) => (
        <Formula key={name} name={name} formula={formula} />
      ))}
      <h4>{text.variablesHeading}</h4>
      <dl className={styles.variables}>
        {text.variables.map(([name, meaning]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <h3>{text.probabilityHeading}</h3>
      <p className={styles.formula}>
        <b>
          P<sub>i</sub>
        </b>{' '}
        = exp(V<sub>i</sub>) / Σ<sub>j</sub> exp(V<sub>j</sub>)
      </p>
    </section>
  );
}

/** Lets a long name wrap after an underscore, so the table fits on phones. */
function breakable(name: string) {
  return name.split(/(?<=_)/).map((part, i) => (
    <Fragment key={i}>
      {part}
      <wbr />
    </Fragment>
  ));
}

function Parameters({ simulator }: { simulator: Simulator }) {
  return (
    <section>
      <h3 id="math-parameters">{text.tableHeading}</h3>
      {/* Focusable, so the keyboard can scroll it sideways on narrow screens. */}
      <div className={styles.scroll} role="region" aria-labelledby="math-parameters" tabIndex={0}>
        <table className={styles.table}>
          <thead>
            <tr>
              {text.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parameterRows(simulator.parameters).map((row) => (
              <tr key={row.name}>
                <th scope="row">{breakable(row.name)}</th>
                <td>{row.fixed ? `${row.estimate} ${text.fixed}` : row.estimate}</td>
                <td>{row.t}</td>
                <td className={styles.withMarker}>
                  {row.robustT}
                  <span className={styles.marker}>{row.marker}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{MARKERS.map(([mark, limit]) => `${mark} p < ${limit.toFixed(2)}`).join(', ')}</p>
      <p>{text.robust}</p>
      <p>
        {text.otherModels.before}
        <PaperLink />
        {text.otherModels.after}
      </p>
    </section>
  );
}
