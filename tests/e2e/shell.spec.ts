import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Labels and paths from SPEC §7.
const tabs = [
  { path: 'fleet', label: 'Fleet overview' },
  { path: 'simulator', label: 'Choice simulator', heading: 'Truck Choice Simulator' },
  { path: 'policy', label: 'Policy & technologies' },
  { path: 'charging', label: 'Charging behavior' },
] as const;

const title = "Who's Ready for Zero-Emission Trucks?";

// The root keeps its own address (SPEC §7: "At a glance" opens expanded only there).
test('site root shows the Fleet overview tab', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Fleet overview' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

for (const tab of tabs) {
  test(`deep link /#/${tab.path} opens "${tab.label}"`, async ({ page }) => {
    await page.goto(`./#/${tab.path}`);
    await expect(page.getByRole('tab', { name: tab.label })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // Tabs that aren't built yet show the tab name as their heading.
    const heading = 'heading' in tab ? tab.heading : tab.label;
    await expect(page.getByRole('tabpanel').getByRole('heading', { level: 2 })).toHaveText(heading);
  });
}

test('clicking tabs changes the URL and Back returns to the previous tab', async ({ page }) => {
  await page.goto('./#/fleet');
  await page.getByRole('tab', { name: 'Choice simulator' }).click();
  await expect(page).toHaveURL(/#\/simulator$/);
  await page.getByRole('tab', { name: 'Charging behavior' }).click();
  await expect(page).toHaveURL(/#\/charging$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/simulator$/);
  await expect(page.getByRole('tab', { name: 'Choice simulator' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('tabs work with the keyboard (arrow keys)', async ({ page }) => {
  await page.goto('./#/fleet');
  await page.getByRole('tab', { name: 'Fleet overview' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/simulator$/);
  await expect(page.getByRole('tab', { name: 'Choice simulator' })).toBeFocused();
});

test('unknown routes fall back to Fleet overview', async ({ page }) => {
  await page.goto('./#/not-a-tab');
  await expect(page).toHaveURL(/#\/fleet$/);
});

test('About page opens from the header and links back', async ({ page }) => {
  await page.goto('./#/fleet');
  await page.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/#\/about$/);
  await expect(page.getByRole('heading', { level: 2, name: 'About' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByRole('link', { name: /Back to the dashboard/ }).click();
  await expect(page.getByRole('tab', { name: 'Fleet overview' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('theme button switches between light and dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./#/fleet');
  const html = page.locator('html');
  // Before any click the page follows the device setting, with no override.
  await expect(html).not.toHaveAttribute('data-theme');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('no horizontal scrolling at 320 px wide (WCAG reflow)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./#/policy');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('no console errors on load', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./#/fleet');
  await expect(page.getByRole('tabpanel')).toBeVisible();
  expect(errors).toEqual([]);
});

// Accessibility scan (axe) on every page in both themes; fails on serious or
// critical issues (SPEC §9, §11).
for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of [...tabs.map((t) => t.path), 'about']) {
    test(`no serious accessibility issues: /#/${path} (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(`./#/${path}`);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}

test('skip link moves focus to the main content without changing the tab', async ({ page }) => {
  await page.goto('./#/simulator');
  // Focused directly: Safari's engine skips links on Tab unless a setting is on.
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await skip.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/simulator$/);
  await expect(page.locator('#main')).toBeFocused();
});

test('a tab whose code fails to load shows a message, not a blank page', async ({ page }) => {
  await page.route('**/assets/PolicyTab-*.js', (route) => route.abort());
  await page.goto('./#/fleet');
  await page.getByRole('tab', { name: 'Policy & technologies' }).click();
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
