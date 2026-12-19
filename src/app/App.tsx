import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AboutPage } from '../pages/about/AboutPage.tsx';
import { DashboardTabs } from './DashboardTabs.tsx';
import { Layout } from './Layout.tsx';
import { DEFAULT_TAB, tabPath } from './tabs.ts';

// Hash routing (/#/simulator) works on GitHub Pages without server setup (SPEC §3).
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardTabs />} />
          <Route path="about" element={<AboutPage />} />
          <Route path=":tabId" element={<DashboardTabs />} />
          <Route path="*" element={<Navigate to={tabPath(DEFAULT_TAB)} replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
