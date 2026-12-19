import { repoUrl, site } from '../content/site.ts';
import styles from './Footer.module.css';

// SPEC §7: copyright, licenses. "How to cite" and the version switcher come later.
export function Footer() {
  const { footer } = site;
  return (
    <footer className={styles.footer}>
      <ul className={styles.list}>
        <li>{footer.copyright}</li>
        <li>
          <a href={`${repoUrl}/blob/main/LICENSE-content.md`}>{footer.contentLicense}</a>
        </li>
        <li>
          <a href={`${repoUrl}/blob/main/LICENSE`}>{footer.codeLicense}</a>
        </li>
        <li>
          <a href={repoUrl}>{footer.sourceCode}</a>
        </li>
      </ul>
    </footer>
  );
}
