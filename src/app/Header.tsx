import { Link } from 'react-router';
import { site } from '../content/site.ts';
import styles from './Header.module.css';
import { ThemeToggle } from './ThemeToggle.tsx';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.titles}>
          <h1 className={styles.title}>
            <Link to="/" className={styles.titleLink}>
              {site.title}
            </Link>
          </h1>
          <p className={styles.subtitle}>{site.subtitle}</p>
        </div>
        <nav className={styles.actions} aria-label="Site">
          <Link to="/about" className={styles.navLink}>
            {site.aboutLink}
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
