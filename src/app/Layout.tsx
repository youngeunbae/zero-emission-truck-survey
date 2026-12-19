import { Outlet, useLocation } from 'react-router';
import { site } from '../content/site.ts';
import { AtAGlance } from '../glance/AtAGlance.tsx';
import { Footer } from './Footer.tsx';
import { Header } from './Header.tsx';
import styles from './Layout.module.css';

export function Layout() {
  const { pathname } = useLocation();
  const onAbout = pathname === '/about';

  return (
    <div className={styles.page}>
      <a href="#main" className={styles.skipLink}>
        {site.skipLink}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className={styles.main}>
        {!onAbout && <AtAGlance />}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
