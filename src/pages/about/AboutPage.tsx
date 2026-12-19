import { Link } from 'react-router';
import { aboutContent } from '../../content/about.ts';
import { site } from '../../content/site.ts';
import styles from './AboutPage.module.css';

// The site title in the header is the page's only <h1>; "About" is a section heading.
export function AboutPage() {
  return (
    <section className={styles.about} aria-labelledby="about-heading">
      <p>
        <Link to="/" className={styles.back}>
          ← {site.backToDashboard}
        </Link>
      </p>
      <h2 id="about-heading" className={styles.heading}>
        {aboutContent.heading}
      </h2>
      <p className={styles.placeholder}>{aboutContent.placeholder}</p>
    </section>
  );
}
