import { Link } from 'react-router';
import { Placeholder } from '../../components/Placeholder.tsx';
import { aboutContent } from '../../content/about.ts';
import { site } from '../../content/site.ts';
import styles from './AboutPage.module.css';

export function AboutPage() {
  return (
    <div className={styles.about}>
      <p>
        <Link to="/" className={styles.back}>
          ← {site.backToDashboard}
        </Link>
      </p>
      <h1 className={styles.heading}>{aboutContent.heading}</h1>
      <Placeholder heading={aboutContent.heading} text={aboutContent.placeholder} />
    </div>
  );
}
