import { useId } from 'react';
import styles from './Placeholder.module.css';

interface PlaceholderProps {
  heading: string;
  text: string;
}

// Temporary panel used until a section's real content is built.
export function Placeholder({ heading, text }: PlaceholderProps) {
  const headingId = useId();
  return (
    <section className={styles.placeholder} aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      <p>{text}</p>
    </section>
  );
}
