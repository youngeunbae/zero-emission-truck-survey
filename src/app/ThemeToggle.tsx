import { useEffect, useState, useSyncExternalStore } from 'react';
import { site } from '../content/site.ts';
import styles from './ThemeToggle.module.css';

type Theme = 'light' | 'dark';

const darkQuery = '(prefers-color-scheme: dark)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(darkQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function systemTheme(): Theme {
  return window.matchMedia(darkQuery).matches ? 'dark' : 'light';
}

// Follows the device's light/dark setting, including changes while the page is open.
// Pressing the button overrides it for this visit only; nothing is stored in the
// browser (no cookies or local storage).
export function ThemeToggle() {
  const system = useSyncExternalStore(subscribe, systemTheme);
  const [chosen, setChosen] = useState<Theme | null>(null);
  const theme = chosen ?? system;

  useEffect(() => {
    const root = document.documentElement;
    if (chosen) root.dataset.theme = chosen;
    else delete root.dataset.theme;
  }, [chosen]);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className={styles.toggle} onClick={() => setChosen(next)}>
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
      <span className={styles.label}>{next === 'dark' ? site.themeToDark : site.themeToLight}</span>
    </button>
  );
}
