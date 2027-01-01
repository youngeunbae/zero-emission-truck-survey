import { lazy, Suspense, useRef, useState } from 'react';
import { track } from '../../analytics/track.ts';
import { simulatorContent } from '../../content/simulator.ts';
import type { Simulator } from '../../data/types.ts';
import styles from './ShowTheMath.module.css';

// Few visitors open the panel, so its code is downloaded on the first click. That keeps
// the simulator itself quick to load (SPEC §10).
const Panel = lazy(() =>
  import('./ShowTheMathPanel.tsx').then((m) => ({ default: m.ShowTheMathPanel })),
);

export function ShowTheMath({ simulator }: { simulator: Simulator }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          track('show_math_open');
          setOpen(true);
        }}
      >
        {simulatorContent.math.button}
      </button>
      {open && (
        <Suspense fallback={null}>
          <Panel simulator={simulator} button={button} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
