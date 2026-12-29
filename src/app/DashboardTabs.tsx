import * as Tabs from '@radix-ui/react-tabs';
import { lazy, Suspense } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { site, tabLabels } from '../content/site.ts';
import styles from './DashboardTabs.module.css';
import { TabErrorBoundary } from './TabErrorBoundary.tsx';
import { DEFAULT_TAB, isTabId, TAB_IDS, tabPath, type TabId } from './tabs.ts';

// Each tab's code loads only when the tab is opened (SPEC §10: smaller first load).
const panels: Record<TabId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  fleet: lazy(() => import('../tabs/fleet/FleetTab.tsx').then((m) => ({ default: m.FleetTab }))),
  simulator: lazy(() =>
    import('../tabs/simulator/SimulatorTab.tsx').then((m) => ({ default: m.SimulatorTab })),
  ),
  policy: lazy(() =>
    import('../tabs/policy/PolicyTab.tsx').then((m) => ({ default: m.PolicyTab })),
  ),
  charging: lazy(() =>
    import('../tabs/charging/ChargingTab.tsx').then((m) => ({ default: m.ChargingTab })),
  ),
};

// The tab strip is driven by the URL: the route decides which tab is open, and
// choosing a tab changes the route, so tabs can be linked and the Back button works.
export function DashboardTabs() {
  const { tabId } = useParams();
  const navigate = useNavigate();

  if (tabId !== undefined && !isTabId(tabId)) {
    return <Navigate to={tabPath(DEFAULT_TAB)} replace />;
  }
  const active: TabId = tabId ?? DEFAULT_TAB;

  return (
    <Tabs.Root
      value={active}
      onValueChange={(value) => {
        // Radix can report the same choice twice (on press and on focus). Checking the
        // current address first keeps one history entry per tab, so Back works.
        if (isTabId(value) && window.location.hash !== `#${tabPath(value)}`) {
          navigate(tabPath(value));
        }
      }}
    >
      <div className={styles.stripWrapper}>
        <Tabs.List className={styles.list} aria-label={site.tabListLabel}>
          {TAB_IDS.map((id) => (
            <Tabs.Trigger key={id} value={id} className={styles.trigger}>
              {tabLabels[id]}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
      {TAB_IDS.map((id) => {
        const Panel = panels[id];
        return (
          <Tabs.Content key={id} value={id} className={styles.panel}>
            <TabErrorBoundary>
              <Suspense fallback={<p className={styles.loading}>{site.loading}</p>}>
                <Panel />
              </Suspense>
            </TabErrorBoundary>
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}
