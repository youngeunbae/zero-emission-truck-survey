import * as Slider from '@radix-ui/react-slider';
import { useRef } from 'react';
import { chartContent } from '../content/charts.ts';
import { nearestStep, stepPositions } from './sliderScale.ts';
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

/** The slider itself runs from 0 to this; the steps sit at their own places in it. */
const SCALE = 1000;

/** Shaded stretches of the track in percent, from halfway to the neighboring step. */
function shadedZones(steps: readonly SliderStep[], positions: readonly number[]) {
  const at = (i: number) => positions[Math.min(Math.max(i, 0), positions.length - 1)] ?? 0;
  return steps.flatMap((step, i) => {
    if (step.inTestedRange) return [];
    const from = (at(i - 1) + at(i)) / 2;
    const to = (at(i) + at(i + 1)) / 2;
    return [{ left: from * 100, width: (to - from) * 100 }];
  });
}

/** The step a key leads to, or null for keys that don't move a slider. */
function stepForKey(key: string, index: number, last: number): number | null {
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  if (['ArrowRight', 'ArrowUp', 'PageUp'].includes(key)) return Math.min(index + 1, last);
  if (['ArrowLeft', 'ArrowDown', 'PageDown'].includes(key)) return Math.max(index - 1, 0);
  return null;
}

// A slider that stops only at the levels in the data, spaced by their size. It works by dragging, by
// tapping a step, with the arrow keys, and with the − and + buttons.
export function SteppedSlider(props: SteppedSliderProps) {
  const { label, outsideText, steps, value, onChange, onSettled } = props;
  const valueAtTouch = useRef(value);
  const cancelled = useRef(false);
  const pressedAt = useRef(0);
  const index = steps.findIndex((s) => s.value === value);
  const current = steps[index];
  if (!current) throw new Error(`${label}: ${value} is not one of the slider's levels`);

  const positions = stepPositions(steps.map((s) => s.value));

  const moveTo = (i: number) => {
    const step = steps[i];
    if (step && step.value !== value) onChange(step.value);
  };
  const pressTo = (i: number) => {
    if (!steps[i] || i === index) return;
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
        max={SCALE}
        step={1}
        thumbAlignment="center"
        value={[(positions[index] ?? 0) * SCALE]}
        onValueChange={([at]) => at !== undefined && moveTo(nearestStep(positions, at / SCALE))}
        // A press on the handle does nothing by itself, but where steps are close
        // together the handle covers the next one. So a tap there moves to the step
        // under the finger, as it does anywhere else on the slider.
        onClick={(event) => {
          if (Math.abs(event.clientX - pressedAt.current) > 3) return; // End of a drag.
          const { left, width } = event.currentTarget.getBoundingClientRect();
          pressTo(nearestStep(positions, (event.clientX - left) / width));
        }}
        // The built-in keys would move one thousandth at a time.
        onKeyDown={(event) => {
          const next = stepForKey(event.key, index, steps.length - 1);
          if (next === null) return;
          event.preventDefault();
          pressTo(next);
        }}
        // A finger that lands on the slider but then scrolls the page makes the
        // browser cancel the touch. Undo the change, so scrolling never moves a slider.
        onPointerDownCapture={(event) => {
          pressedAt.current = event.clientX;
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
      >
        <Slider.Track className={styles.track}>
          <span className={styles.marks} aria-hidden="true">
            {shadedZones(steps, positions).map((zone) => (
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
                style={{ left: `${(positions[i] ?? 0) * 100}%` }}
              />
            ))}
          </span>
        </Slider.Track>
        <Slider.Thumb
          className={styles.thumb}
          aria-label={label}
          aria-valuemin={steps[0]?.value}
          aria-valuemax={steps.at(-1)?.value}
          aria-valuenow={value}
          aria-valuetext={current.spoken}
        />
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
