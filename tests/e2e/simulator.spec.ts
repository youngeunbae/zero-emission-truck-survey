import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The Choice simulator, used the way a visitor would. Expected percentages come from
// the R golden file (cases for each fleet and scenario), rounded to whole percents.

const free = (page: Page) => page.getByRole('region', { name: /^Free choice/ });
const required = (page: Page) =>
  page.getByRole('region', { name: 'If a zero-emission truck were required' });

async function open(page: Page) {
  await page.goto('./#/simulator');
  await expect(page.getByRole('heading', { name: 'Truck Choice Simulator' })).toBeVisible();
}

const custom = (page: Page) => page.getByRole('button', { name: 'Custom', exact: true });

async function runsNaturalGas(page: Page) {
  await page
    .getByRole('radiogroup', { name: 'Currently operating natural gas trucks?' })
    .getByRole('radio', { name: 'Yes' })
    .check();
}

/** On phones each truck is a section that may be closed. */
async function openTruck(page: Page, name: string) {
  const toggle = page.getByRole('button', { name, exact: true });
  if ((await toggle.count()) > 0 && (await toggle.getAttribute('aria-expanded')) === 'false') {
    await toggle.click();
  }
}

async function expectShares(page: Page, freeShares: string[], requiredShares: string[]) {
  await expect(free(page).getByRole('listitem')).toHaveText(freeShares);
  await expect(required(page).getByRole('listitem')).toHaveText(requiredShares);
}

const cases = [
  ['small diesel', "Today's Market", [3, 1, 96], [67, 33]],
  ['small diesel', 'Enhanced Policy Support', [9, 3, 88], [67, 33]],
  ['small diesel', 'Next-Generation ZEVs', [18, 13, 69], [55, 45]],
  ['large diesel', "Today's Market", [5, 1, 94], [74, 26]],
  ['small natural gas', "Today's Market", [13, 8, 25, 54], [67, 33]],
] as const;
const names = ['Battery-electric', 'Hydrogen', 'Diesel'];
const namesWithCng = ['Battery-electric', 'Hydrogen', 'CNG', 'Diesel'];

for (const [fleet, scenario, freeShares, requiredShares] of cases) {
  test(`${fleet} fleet, ${scenario}`, async ({ page }) => {
    await open(page);
    if (fleet.startsWith('large')) await page.getByRole('radio', { name: /^Large/ }).check();
    if (fleet.endsWith('natural gas')) {
      await runsNaturalGas(page);
    }
    await page.getByRole('button', { name: scenario }).click();
    await expect(page.getByRole('button', { name: scenario })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const trucks = fleet.endsWith('natural gas') ? namesWithCng : names;
    const label = (shares: readonly number[]) => shares.map((s, i) => `${trucks[i]} ${s}%`);
    await expectShares(page, label(freeShares), label(requiredShares));
  });
}

test('sliders work with the keyboard, show Custom, and a scenario restores them', async ({
  page,
}) => {
  await open(page);
  const range = page.getByRole('slider', { name: 'Battery-electric: Driving range' });
  await range.focus();
  await page.keyboard.press('End');
  await expect(range).toHaveAttribute('aria-valuetext', '500 miles, included in survey');
  await expect(custom(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('about 5 hr 20 min')).toBeVisible();
  await expectShares(
    page,
    ['Battery-electric 9%', 'Hydrogen 1%', 'Diesel 90%'],
    ['Battery-electric 81%', 'Hydrogen 19%'],
  );
  // Announced once, politely, after the slider rests.
  await expect(page.getByTestId('spoken-results')).toContainText('Battery-electric 81%');

  await page.getByRole('button', { name: "Today's Market" }).click();
  await expect(custom(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(range).toHaveAttribute('aria-valuetext', '200 miles, included in survey');
});

test('sliders work without dragging: − and + buttons, and a tap on the track', async ({ page }) => {
  await open(page);
  const name = 'Battery-electric: Purchase price';
  const slider = page.getByRole('slider', { name });
  await page.getByRole('button', { name: `Raise: ${name}` }).click();
  await expect(slider).toHaveAttribute('aria-valuetext', /^200% of diesel/);
  // Already at the top: pressing again changes nothing. (force: Playwright would wait
  // for the button to be enabled.)
  await page.getByRole('button', { name: `Raise: ${name}` }).click({ force: true });
  await expect(slider).toHaveAttribute('aria-valuetext', /^200% of diesel/);
  await page.getByRole('button', { name: `Lower: ${name}` }).click();
  await expect(slider).toHaveAttribute('aria-valuetext', /^150% of diesel/);

  // The slider's grandparent element runs from the first step to the last.
  const track = slider.locator('xpath=../..');
  await track.click({ position: { x: 2, y: 22 } });
  await expect(slider).toHaveAttribute('aria-valuetext', '50% of diesel, not included in survey');
});

test('scrolling the page with a finger on a slider does not change it', async ({ page }) => {
  await open(page);
  const slider = page.getByRole('slider', { name: 'Battery-electric: Purchase price' });
  // When a touch turns into scrolling, browsers send "pointercancel". Sent by hand
  // here, because real touches can't be made the same way in all three engines.
  const send = (type: string) =>
    slider.evaluate((thumb, eventType) => {
      const root = thumb.parentElement?.parentElement;
      const track = root?.firstElementChild;
      if (!root || !track) throw new Error('Slider parts not found');
      track.setPointerCapture = () => undefined;
      const { left, top } = root.getBoundingClientRect();
      track.dispatchEvent(
        new PointerEvent(eventType, { bubbles: true, clientX: left + 1, clientY: top + 20 }),
      );
    }, type);
  await send('pointerdown');
  await expect(slider).toHaveAttribute('aria-valuetext', /^50% of diesel/);
  await send('pointercancel');
  await expect(slider).toHaveAttribute('aria-valuetext', /^150% of diesel/);
});

test('every step of a slider can be reached with the arrow keys, by tapping and by dragging', async ({
  page,
}) => {
  await open(page);
  await openTruck(page, 'Hydrogen');
  // The slider with the most uneven steps: 80% to 400%.
  const slider = page.getByRole('slider', { name: 'Hydrogen: Fuel and maintenance costs' });
  const values = ['80%', '90%', '100%', '110%', '120%', '130%', '150%', '200%', '300%', '400%'];
  await slider.focus();
  await page.keyboard.press('Home');
  const places: number[] = [];
  for (const value of values) {
    await expect(slider).toHaveAttribute('aria-valuetext', new RegExp(`^${value} of diesel`));
    const box = await slider.boundingBox();
    places.push((box?.x ?? 0) + (box?.width ?? 0) / 2);
    await page.keyboard.press('ArrowRight');
  }
  // Each step has its own place, and 300% to 400% takes the same room as 200% to 300%.
  const gaps = places.slice(1).map((x, i) => x - (places[i] ?? 0));
  expect(Math.min(...gaps)).toBeGreaterThan(4);
  expect(Math.abs((gaps[8] ?? 0) - (gaps[7] ?? 0))).toBeLessThan(2);

  const box = await slider.boundingBox();
  const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
  // Taps: each step in turn, also when the handle on the step before covers it.
  for (const [i, x] of places.entries()) {
    await page.mouse.click(x, y);
    await expect(slider).toHaveAttribute('aria-valuetext', new RegExp(`^${values[i]} of diesel`));
  }
  await page.mouse.move(places[9] ?? 0, y);
  await page.mouse.down();
  for (const i of [8, 7, 6, 2]) {
    await page.mouse.move(places[i] ?? 0, y, { steps: 3 });
    await expect(slider).toHaveAttribute('aria-valuetext', new RegExp(`^${values[i]} of diesel`));
  }
  await page.mouse.up();
  await expect(slider).toHaveAttribute('aria-valuenow', '1');
});

test('a data file that fails to load shows a message, and is asked for once', async ({ page }) => {
  let requests = 0;
  await page.route('**/data/simulator.json', (route) => {
    requests += 1;
    return route.fulfill({ status: 500 });
  });
  await page.goto('./#/simulator');
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible();
  expect(requests).toBe(1);
});

test('hydrogen on-site cost carries a Weak evidence note', async ({ page }) => {
  await open(page);
  await openTruck(page, 'Hydrogen');
  const slider = page.getByRole('slider', { name: 'Hydrogen: Share of on-site station cost' });
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(required(page).getByRole('listitem').last()).toHaveText('Hydrogen 30%');
  await page.keyboard.press('End');
  await expect(required(page).getByRole('listitem').last()).toHaveText('Hydrogen 35%');

  await page.getByRole('button', { name: /^Weak evidence ?: Share of on-site/ }).click();
  const note = page.getByRole('dialog');
  await expect(note).toHaveText(
    'The survey results do not provide clear statistical evidence that this attribute influences the choice of hydrogen trucks.',
  );
  await page.keyboard.press('Escape');
  await expect(note).toBeHidden();
});

test('fuel cost note shows the robust p-values', async ({ page }) => {
  await open(page);
  await page
    .getByRole('button', { name: /^Weak evidence ?: Fuel and maintenance/ })
    .first()
    .click();
  await expect(page.getByRole('dialog')).toContainText('(p = 0.26 and 0.14, respectively)');
});

test('annual revenue is asked only for small fleets, and CNG only for natural gas fleets', async ({
  page,
}) => {
  await open(page);
  const revenue = page.getByRole('radiogroup', { name: 'Annual revenue' });
  await expect(revenue).toBeVisible();
  await page.getByRole('radio', { name: /^Large/ }).check();
  await expect(revenue).toBeHidden();

  const cng = page.getByRole('slider', { name: /^CNG: Purchase price/ });
  await expect(cng).toHaveCount(0);
  await runsNaturalGas(page);
  await openTruck(page, 'CNG');
  await expect(cng).toBeVisible();
});

test('settings are kept when the visitor looks at another tab', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Next-Generation ZEVs' }).click();
  await required(page).getByRole('link', { name: 'Policy & technologies tab' }).click();
  await expect(page).toHaveURL(/#\/policy$/);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Next-Generation ZEVs' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('data table and image download', async ({ page }) => {
  await open(page);
  await free(page).getByText('View data table').click();
  await expect(free(page).getByRole('row', { name: 'Diesel 96%', exact: true })).toBeVisible();
  const download = page.waitForEvent('download');
  await free(page)
    .getByRole('button', { name: /^Download PNG/ })
    .click();
  const image = await download;
  expect(image.suggestedFilename()).toBe('truck-choice-probability-free.png');
  // A PNG stores its width and height in bytes 16 to 23. Twice 1,100 px wide, and tall
  // enough for the bar and both settings boxes.
  const bytes = await readFile(await image.path());
  expect(bytes.readUInt32BE(16)).toBe(2200);
  expect(bytes.readUInt32BE(20)).toBeGreaterThan(2000);
});

test('scenario comparison follows the fleet profile, not the sliders', async ({ page }) => {
  await open(page);
  const chart = page.getByRole('region', { name: 'Scenario comparison' });
  const freeBars = chart.getByRole('group', { name: 'Free choice' }).getByRole('listitem');
  const small = [
    ...['Battery-electric 3%', 'Hydrogen 1%', 'Diesel 96%'],
    ...['Battery-electric 9%', 'Hydrogen 3%', 'Diesel 88%'],
    ...['Battery-electric 18%', 'Hydrogen 13%', 'Diesel 69%'],
  ];
  await expect(freeBars).toHaveText(small);
  const range = page.getByRole('slider', { name: 'Battery-electric: Driving range' });
  await range.focus();
  await page.keyboard.press('End');
  await expect(free(page).getByRole('listitem').first()).toHaveText('Battery-electric 9%');
  await expect(freeBars).toHaveText(small);

  await page.getByRole('radio', { name: /^Large/ }).check();
  await expect(freeBars.first()).toHaveText('Battery-electric 5%');

  const download = page.waitForEvent('download');
  await chart.getByRole('button', { name: /^Download PNG/ }).click();
  const image = await download;
  expect(image.suggestedFilename()).toBe('truck-choice-probability-scenarios.png');
  const bytes = await readFile(await image.path());
  expect(bytes.readUInt32BE(16)).toBe(2200);
  expect(bytes.readUInt32BE(20)).toBeGreaterThan(1500);
});

test('Show the math opens over the page and gives focus back', async ({ page }) => {
  await open(page);
  const button = page.getByRole('button', { name: 'Show the math' });
  await button.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByRole('dialog', { name: 'Show the Math' });
  await expect(drawer.getByText(/^V_bet = asc_bet_value \+ b_pcost × bet_pcost/)).toBeVisible();
  // Weak with robust t, although the paper's classical t gives it two stars.
  await expect(drawer.getByRole('row', { name: /^mu_unforced_ng/ })).toHaveText(
    'mu_unforced_ng0.5942.4811.312',
  );
  await expect(drawer.getByRole('row', { name: /^b_pcost/ })).toHaveText(
    'b_pcost−0.358−2.290−2.334**',
  );
  await expect(drawer.getByRole('link', { name: 'Choice Experiment paper' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(button).toBeFocused();
});

test('Custom keeps every level and shows what to do next', async ({ page }) => {
  await open(page);
  const hint = page.getByText('Adjust the attribute levels below.');
  await expect(hint).toBeHidden();
  await page.getByRole('button', { name: 'Next-Generation ZEVs' }).click();
  await custom(page).click();
  await expect(custom(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(hint).toBeVisible();
  await expectShares(
    page,
    ['Battery-electric 18%', 'Hydrogen 13%', 'Diesel 69%'],
    ['Battery-electric 55%', 'Hydrogen 45%'],
  );
});

test('scenario sources: every preset value with its references', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^Scenario settings and sources/ }).click();
  const note = page.getByRole('dialog');
  await expect(note.getByRole('heading').first()).toHaveText('Scenario Settings and Sources');
  await expect(note.getByRole('columnheader').nth(1)).toHaveText("Today's Market");
  await expect(note.getByRole('row', { name: /^Purchase price 150%/ })).toBeVisible();
  await expect(note.getByText('(Scenario assumption)')).toHaveCount(3);
  await expect(note.getByRole('link', { name: 'Choice Experiment paper' })).toBeVisible();
});

test('Quick Results shows over the settings and gives way to the full results', async ({
  page,
}) => {
  await open(page);
  const quick = page.getByTestId('quick-results');
  await custom(page).scrollIntoViewIfNeeded();
  await custom(page).click();
  await expect(quick).toBeVisible();
  await expect(quick).toBeInViewport({ ratio: 1 });
  await quick.getByRole('button', { name: 'View full results' }).click();
  const heading = page.getByRole('heading', { name: 'Estimated Choice Probabilities' });
  await expect(heading).toBeInViewport();
  await expect(heading).toBeFocused();
  await expect(quick).toBeHidden();
});

test('there is always a result on screen while settings are', async ({ page }) => {
  await open(page);
  const quick = page.getByTestId('quick-results');
  const fullBar = free(page).getByRole('list');
  await page.getByRole('radiogroup', { name: 'Fleet size' }).scrollIntoViewIfNeeded();
  await page.mouse.move(150, 300);
  for (let i = 0; i < 60; i++) {
    await expect
      .poll(async () => {
        const height = page.viewportSize()?.height ?? 0;
        const box = await fullBar.boundingBox();
        const full = box !== null && box.y + box.height <= height + 1;
        return (await quick.isVisible()) !== full;
      })
      .toBe(true);
    if (!(await quick.isVisible())) return; // Reached the full results.
    await page.evaluate(() => window.scrollBy(0, 150));
  }
  throw new Error('Never reached the full results');
});

test('Quick Results never covers the control in use, in either direction', async ({ page }) => {
  await open(page);
  // Focused one by one, as the Tab key does. (Not with the key itself: Safari's Tab
  // skips buttons and links unless the visitor changes a setting.)
  const { covered, clear } = await page.getByRole('tabpanel').evaluate(async (tab) => {
    const panel = tab.querySelector<HTMLElement>('[data-testid=quick-results]');
    if (!panel) throw new Error('No Quick Results panel');
    const controls = [
      ...tab.querySelectorAll<HTMLElement>('a, button, input, select, summary, [role=slider]'),
    ].filter((c) => c.offsetParent !== null && !panel.contains(c));
    const covered: string[] = [];
    let clear = 0;
    for (const control of [...controls, ...controls.toReversed()]) {
      control.focus();
      // Two frames: the panel comes and goes just after the page scrolls.
      for (let f = 0; f < 2; f++) await new Promise(requestAnimationFrame);
      if (panel.dataset.shown !== 'true') continue;
      const [a, b] = [panel.getBoundingClientRect(), control.getBoundingClientRect()];
      if (b.bottom > a.top + 1 && b.top < a.bottom) covered.push(control.outerHTML.slice(0, 150));
      else clear += 1;
    }
    return { covered, clear };
  });
  expect(covered).toEqual([]);
  expect(clear).toBeGreaterThan(10);
});

test('Quick Results stays away on very short screens', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await open(page);
  await custom(page).scrollIntoViewIfNeeded();
  await expect(page.getByTestId('quick-results')).toBeHidden();
});

test('no sideways scrolling at 320 px, with every section open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await runsNaturalGas(page);
  for (const truck of ['Hydrogen', 'CNG', 'Diesel']) await openTruck(page, truck);
  for (const link of await page.getByText('View data table').all()) await link.click();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  // A cut-off table would hide significance markers.
  await page.getByRole('button', { name: 'Show the math' }).click();
  const hidden = await page
    .getByRole('region', { name: 'Joint Model Parameters' })
    .evaluate((table) =>
      Math.max(
        ...[table, ...table.querySelectorAll('th, td')].map((e) => e.scrollWidth - e.clientWidth),
      ),
    );
  expect(hidden).toBeLessThanOrEqual(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no serious accessibility issues with everything open (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await open(page);
    await runsNaturalGas(page);
    for (const truck of ['Hydrogen', 'CNG', 'Diesel']) await openTruck(page, truck);
    await free(page).getByText('View data table').click();
    const comparison = page.getByRole('region', { name: 'Scenario comparison' });
    await comparison.getByText('View data table').click();
    const scan = async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      return results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`);
    };
    expect(await scan()).toEqual([]);
    for (const name of [/^Limitations/, /^Scenario settings and sources/, 'Show the math']) {
      await page.getByRole('button', { name }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      expect(await scan()).toEqual([]);
      await page.keyboard.press('Escape');
    }
  });
}
