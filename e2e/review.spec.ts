import { test, expect } from '@playwright/test';
import { authenticate } from './auth-fixture';
import { createInitialSimulationState } from '../src/simulation';
import { VERSION_LABEL } from '../src/app/version';

test.use({ reducedMotion: 'reduce' });
for (const route of ['/', '/research', '/report', '/partners', '/careers', '/patch-notes', '/terms', '/login', '/onboarding', '/profile', '/partner-portal', '/auth-callback', '/control-plane']) {
  test(`audit direct route ${route}`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(route);
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
    await expect(page).toHaveTitle(/Helicyn/);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    expect(errors).toEqual([]);
    if (['/', '/control-plane', '/patch-notes', '/report'].includes(route)) {
      await expect.poll(() => page.evaluate(() => document.querySelectorAll('.static-content [data-reveal]:not(.is-revealed)').length)).toBe(0);
      await page.screenshot({ path: testInfo.outputPath(`audit-${route.replaceAll('/', '') || 'home'}.png`), fullPage: route === '/control-plane', animations: 'disabled' });
    }
  });
}

test('authenticated report retains all figures', async ({ page }) => {
  await authenticate(page);
  await page.goto('/report');
  const images = page.locator('.report-static img[src^="data:image/"]');
  await expect(images).toHaveCount(17);
  await expect(page.locator('.report-static img')).toHaveCount(17);
  const first = images.first();
  await first.scrollIntoViewIfNeeded();
  await expect.poll(() => first.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('search handles empty results and traps keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => performance.getEntriesByName('helicyn:nav-ready').length > 0);
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox');
  await expect(input).toBeFocused();
  await input.fill('no-matching-route-123');
  await input.press('ArrowDown');
  await input.fill('research');
  await expect(page.getByText('No matches')).toBeVisible();
  await input.fill('pilot');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/partners$/);
  await page.keyboard.press('Control+k');
  await expect(input).toBeFocused();
  await input.press('Shift+Tab');
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
  expect(await page.getByRole('dialog').evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('scenario selector supports arrow keys and Enter', async ({ page }) => {
  await authenticate(page);
  await page.goto('/control-plane');
  const button = page.getByRole('button', { name: 'Operating scenario' });
  await button.focus();
  await button.press('ArrowDown');
  await expect(page.getByRole('listbox', { name: 'Operating scenario' })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(button).toBeFocused();
  await expect(button).toContainText('Training Surge');
});

test('patch notes show the release in each applicable category', async ({ page }) => {
  await authenticate(page);
  await page.goto('/patch-notes');
  for (const category of ['Design', 'Product']) {
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(page.locator('.patchcard').filter({ hasText: VERSION_LABEL }).first()).toBeVisible();
  }
  for (const category of ['Fixes', 'Security', 'Performance']) {
    await page.getByRole('button', { name: category, exact: true }).click();
    await expect(page.getByRole('heading', { name: /Website reliability and safer account flows/ })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Growth', exact: true }).click();
  const recap = page.locator('.patchcard').filter({ hasText: 'AI Infra Innovation Night in Palo Alto' });
  await expect(recap).toBeVisible();
  await expect(recap.getByRole('link', { name: /Brett Liu/ })).toBeVisible();
});

test('research findings rotate, wrap, and stay readable with reduced motion', async ({ page }) => {
  await authenticate(page);
  await page.goto('/research');
  const deck = page.locator('.findings-deck');
  const next = deck.getByRole('button', { name: 'Next finding' });
  await expect(next).toBeVisible();
  await expect(deck.getByRole('heading')).toHaveText('Coordinate across layers');
  await next.click();
  await expect(deck.getByRole('heading')).toHaveText('Reclaim idle capacity');
  await expect(deck.locator('.findings-deck__position')).toHaveText('2 / 4');
  const previous = deck.getByRole('button', { name: 'Previous finding' });
  await previous.press('Enter');
  await previous.press('Enter');
  await expect(deck.getByRole('heading')).toHaveText('Results are simulation-only');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(next).toBeHidden();
  await expect(deck.getByRole('heading')).toHaveCount(4);
});

test('shared motion runs across routes and inside the workspace', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/login');
  await expect(page.locator('main > .page')).toHaveCSS('animation-name', 'site-depth-entry');
  await expect(page.locator('.authform')).toHaveAttribute('data-scene-entrance', '');
  await authenticate(page);
  await page.goto('/partners');
  await expect(page.getByRole('heading', { name: 'How a pilot would work' })).toBeVisible();
  await page.goto('/control-plane');
  const nav = page.getByRole('navigation', { name: 'Control Plane views' });
  await nav.getByRole('button', { name: 'Workloads', exact: true }).click();
  await expect(page.locator('.cps-view--workloads')).toHaveAttribute('data-scene-entrance', '');
  await page.getByRole('link', { name: 'Helicyn home' }).first().click();
  await expect(page.locator('.site-motion-tunnel')).toBeAttached();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.site-motion')).toBeHidden();
  await expect(page.locator('main > .page')).toHaveCSS('animation-name', 'none');
});

test('supporting pages reveal imagery and the demo acknowledges view clicks', async ({ page }) => {
  await authenticate(page);
  await page.goto('/partners');
  await expect(page.getByRole('heading', { name: 'How a pilot would work' })).toBeVisible();
  await page.goto('/report');
  const figure = page.locator('.report-static img[src^="data:image/"]').first();
  await figure.scrollIntoViewIfNeeded();
  await expect.poll(() => figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.goto('/control-plane');
  const nav = page.getByRole('navigation', { name: 'Control Plane views' });
  const workloads = nav.getByRole('button', { name: 'Workloads', exact: true });
  await workloads.click();
  await expect(workloads).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(/view=workloads/);
});

test('server preserves legacy redirects and rejects missing assets', async ({ request }) => {
  expect((await request.get('/definitely-missing.png')).status()).toBe(404);
  const legacy = await request.get('/research.html?ref=audit', { maxRedirects: 0 });
  expect(legacy.status()).toBe(301);
  expect(legacy.headers().location).toBe('/research?ref=audit');
});

test.describe('public prerender', () => {
  test.use({ javaScriptEnabled: false });
  for (const route of ['/', '/partners', '/terms']) {
    test(`has route metadata and content without JavaScript: ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://helicyn.com${route}`);
    });
  }
});


test('timeline seeks forward after midnight and pause preserves activity', async ({ page }) => {
  await authenticate(page);
  const sim = createInitialSimulationState();
  sim.clock.seconds = 90000;
  sim.clock.running = false;
  await page.addInitScript((snapshot) => {
    localStorage.setItem('helicyn.control-plane', JSON.stringify({ state: { sim: snapshot }, version: 3 }));
  }, sim);
  await page.goto('/control-plane');
  await page.locator('.cps-stream__toggle').click();
  const count = await page.locator('.cps-event__title').count();
  await page.waitForTimeout(8500);
  await expect(page.locator('.cps-event__title')).toHaveCount(count);
  await page.getByRole('slider', { name: 'Timeline position (forward seek only)' }).press('End');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('helicyn.control-plane')!).state.sim.clock.seconds)).toBe(172800);
});

test('invalid snapshot is rejected without replacing the active scenario', async ({ page }) => {
  await authenticate(page);
  await page.goto('/control-plane');
  await page.getByRole('button', { name: 'More controls' }).click();
  await page.getByLabel('Import simulation snapshot').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"schemaVersion":3,"controls":{},"clock":{"seconds":"invalid"}}') });
  await expect(page.getByRole('status').filter({ hasText: 'Invalid snapshot file' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Operating scenario' })).toContainText('Normal Operations');
});
