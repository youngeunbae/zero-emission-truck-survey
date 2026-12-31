import * as Slider from '@radix-ui/react-slider';
import { useRef } from 'react';
import { chartContent } from '../content/charts.ts';
import styles from './SteppedSlider.module.css';

export interface SliderStep {
  value: number;
  /** Shown above the slider, e.g. "150%". */
  display: string;
  /** Read out by screen readers, e.g. "150% of diesel, included in survey". */
  spoken: string;
  inTestedRange: boolean;
}

interface SteppedSliderProps {
  label: string;
  /** Shown under the slider while the value wasn't one of the survey's. */
  outsideText: string;
  steps: readonly SliderStep[];
  value: number;
  onChange: (value: number) => void;
  /** Called once per finished change, not while dragging. */
  onSettled?: () => void;
}

/** Where a step sits on the track, 0 to 100. Steps are evenly spaced. */
function position(index: number, count: number): number {
  return count > 1 ? (index / (count - 1)) * 100 : 0;
}

/** Shaded stretches of the track, from halfway to the neighboring step. */
function shadedZones(steps: readonly SliderStep[]): { left: number; width: number }[] {
  const half = 50 / Math.max(steps.length - 1, 1);
  return steps.flatMap((step, i) => {
    if (step.inTestedRange) return [];
    const from = Math.max(0, position(i, steps.length) - half);
    const to = Math.min(100, position(i, steps.length) + half);
    return [{ left: from, width: to - from }];
  });
}

// A slider that stops only at the levels in the data. It works by dragging, by
// tapping a step, with the arrow keys, and with the − and + buttons.
export function SteppedSlider(props: SteppedSliderProps) {
  const { label, outsideText, steps, value, onChange, onSettled } = props;
  const valueAtTouch = useRef(value);
  const cancelled = useRef(false);
  const index = steps.findIndex((s) => s.value === value);
  const current = steps[index];
  if (!current) throw new Error(`${label}: ${value} is not one of the slider's levels`);

  const moveTo = (i: number) => {
    const step = steps[i];
    if (step && step.value !== value) onChange(step.value);
  };
  const pressTo = (i: number) => {
    if (!steps[i]) return;
    moveTo(i);
    onSettled?.();
  };

  return (
    <div className={styles.slider}>
      <div className={styles.readout}>
        <span className={styles.end} aria-hidden="true">
          {steps[0]?.display}
        </span>
        <span className={styles.value}>{current.display}</span>
        <span className={styles.end} aria-hidden="true">
          {steps.at(-1)?.display}
        </span>
      </div>
      <Slider.Root
        className={styles.root}
        min={0}
        max={steps.length - 1}
        step={1}
        thumbAlignment="center"
        value={[index]}
        onValueChange={([i]) => i !== undefined && moveTo(i)}
        // A finger that lands on the slider but then scrolls the page makes the
        // browser cancel the touch. Undo the change, so scrolling never moves a slider.
        onPointerDownCapture={() => {
          valueAtTouch.current = value;
          cancelled.current = false;
        }}
        onPointerCancel={() => {
          cancelled.current = true;
          onChange(valueAtTouch.current);
        }}
        onValueCommit={() => {
          if (!cancelled.current) onSettled?.();
        }}
        onKeyDownCapture={() => {
          cancelled.current = false;
        }}
      >
        <Slider.Track className={styles.track}>
          <span className={styles.marks} aria-hidden="true">
            {shadedZones(steps).map((zone) => (
              <span
                key={zone.left}
                className={styles.shaded}
                style={{ left: `${zone.left}%`, width: `${zone.width}%` }}
              />
            ))}
            {steps.map((step, i) => (
              <span
                key={step.value}
                className={styles.tick}
                style={{ left: `${position(i, steps.length)}%` }}
              />
            ))}
          </span>
        </Slider.Track>
        <Slider.Thumb className={styles.thumb} aria-label={label} aria-valuetext={current.spoken} />
      </Slider.Root>
      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.step}
          aria-label={chartContent.lower(label)}
          aria-disabled={index === 0}
          onClick={() => pressTo(index - 1)}
        >
          <span>−</span>
        </button>
        <span className={styles.outside} aria-hidden="true">
          {current.inTestedRange ? '' : outsideText}
        </span>
        <button
          type="button"
          className={styles.step}
          aria-label={chartContent.raise(label)}
          aria-disabled={index === steps.length - 1}
          onClick={() => pressTo(index + 1)}
        >
          <span>+</span>
        </button>
      </div>
    </div>
  );
}
