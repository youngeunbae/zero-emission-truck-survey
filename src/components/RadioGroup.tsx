import { useId, type ReactNode } from 'react';
import styles from './RadioGroup.module.css';

interface RadioGroupProps<T extends string> {
  label: string;
  /** For groups inside a table cell, where the row and column already show the label. */
  hideLabel?: boolean;
  info?: ReactNode;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

// A row of choices where one is always picked. These are the browser's own radio
// buttons with a different look, so arrow keys and screen readers just work.
export function RadioGroup<T extends string>(props: RadioGroupProps<T>) {
  const { label, hideLabel = false, info, options, value, onChange } = props;
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id}>
      <div className={hideLabel ? undefined : styles.header}>
        <span id={id} className={hideLabel ? 'visually-hidden' : styles.label}>
          {label}
        </span>
        {info}
      </div>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
