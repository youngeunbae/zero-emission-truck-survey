// On-screen text shared across the site (title, tabs, footer).
// Wording follows docs/design.md; edit text here, not in components.
import type { TabId } from '../app/tabs.ts';

export const site = {
  title: "Who's Ready for Zero-Emission Trucks?",
  subtitle:
    'Interactive truck-choice simulator and survey results from California heavy-duty fleet operators',
  skipLink: 'Skip to main content',
  aboutLink: 'About',
  backToDashboard: 'Back to the dashboard',
  tabListLabel: 'Dashboard sections',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  loading: 'Loading…',
  tabLoadError: 'This section could not be loaded. The site may have just been updated.',
  reload: 'Reload the page',
  footer: {
    copyright: '© 2026 Youngeun Bae',
    contentLicense: 'Visualizations and text: CC BY 4.0',
    codeLicense: 'Code: MIT',
    sourceCode: 'Source code',
  },
} as const;

export const tabLabels: Record<TabId, string> = {
  fleet: 'Fleet overview',
  simulator: 'Choice simulator',
  policy: 'Policy & technologies',
  charging: 'Charging behavior',
};

export const repoUrl = 'https://github.com/youngeunbae/zero-emission-truck-survey';
