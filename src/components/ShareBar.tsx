import type { CSSProperties } from 'react';
import styles from './ShareBar.module.css';
import type { ShareBarItem } from './shareBarItem.ts';

interface ShareBarProps {
  items: readonly ShareBarItem[];
  size: 'large' | 'medium' | 'compact';
}

// One 100% bar with its labels. Every value is written out next to the bar, so
// small shares stay readable and nothing depends on color or on hovering.
export function ShareBar({ items, size }: ShareBarProps) {
  const swatch = (color: string): CSSProperties => ({ backgroundColor: color });
  return (
    <div className={styles[size]}>
      <div className={styles.bar} aria-hidden="true">
        {items.map((item) => (
          <span
            key={item.id}
            className={styles.segment}
            style={{ ...swatch(item.color), flexGrow: item.share }}
          />
        ))}
      </div>
      <ul className={styles.labels}>
        {items.map((item) => (
          <li key={item.id}>
            <span className={styles.swatch} style={swatch(item.color)} aria-hidden="true" />
            <span className={styles.name}>{item.label}</span>{' '}
            <span className={styles.percent}>{item.percent}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
