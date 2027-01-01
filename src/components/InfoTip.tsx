import * as Popover from '@radix-ui/react-popover';
import type { ReactNode } from 'react';
import { chartContent } from '../content/charts.ts';
import styles from './InfoTip.module.css';

interface InfoTipProps {
  /** What the note is about; read out by screen readers. */
  label: string;
  /** Shown on the button instead of the plain ⓘ, e.g. "Weak evidence". */
  tag?: string;
  /** For notes with a table. */
  wide?: boolean;
  children: ReactNode;
}

// The ⓘ button. A click, tap, Enter or Space opens the note; Esc or a click
// elsewhere closes it. It never depends on hovering, so it works on phones.
export function InfoTip({ label, tag, wide = false, children }: InfoTipProps) {
  return (
    <Popover.Root>
      <Popover.Trigger className={tag ? styles.tag : styles.icon}>
        {tag && <span className={styles.tagText}>{tag}</span>}
        <span className="visually-hidden">
          {tag ? tag !== label && `: ${label}` : chartContent.moreInfo(label)}
        </span>
        <span aria-hidden="true" className={styles.mark} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={wide ? `${styles.content} ${styles.wide}` : styles.content}
          aria-label={label}
          collisionPadding={12}
          sideOffset={4}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
