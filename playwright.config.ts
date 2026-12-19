import { defineConfig } from '@playwright/test';

// End-to-end tests run against the production build (npm run build + preview), in
// three browser engines (Chromium = Chrome/Edge, Firefox, WebKit = Safari) at
// phone, tablet and desktop widths (SPEC §10, §11).
const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
} as const;

const engines = ['chromium', 'firefox', 'webkit'] as const;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173/zero-emission-truck-survey/',
    trace: 'retain-on-failure',
  },
  projects: engines.flatMap((browserName) =>
    Object.entries(sizes).map(([size, viewport]) => ({
      name: `${browserName}-${size}`,
      use: { browserName, viewport },
    })),
  ),
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/zero-emission-truck-survey/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
