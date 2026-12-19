import { useEffect, useState } from 'react';
import { site } from '../content/site.ts';
import styles from './ThemeToggle.module.css';

type Theme = 'light' | 'dark';

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Follows the device's light/dark setting by default. The button overrides it for
// this visit only; nothing is stored in the browser (no cookies or local storage).
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(systemTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className={styles.toggle} onClick={() => setTheme(next)}>
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
      <span className={styles.label}>{next === 'dark' ? site.themeToDark : site.themeToLight}</span>
    </button>
  );
}
