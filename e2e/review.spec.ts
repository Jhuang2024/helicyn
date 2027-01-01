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
  const scenario = page.getByRole('combobox', { name: 'Operating scenario' });
  await scenario.focus();
  await scenario.press('ArrowDown');
  await scenario.press('Enter');
  await expect(scenario).toBeFocused();
  await expect(scenario).toHaveValue('surge');
  await expect(page.locator('.ops-regions')).toContainText('High load');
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
  await expect(page.locator('.ops')).toBeVisible();
  await page.getByRole('link', { name: 'Helicyn home' }).first().click();
  await expect(page.locator('.site-motion-tunnel')).toBeAttached();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.site-motion')).toBeHidden();
  await expect(page.locator('main > .page')).toHaveCSS('animation-name', 'none');
});

test('supporting pages reveal imagery and the chart follows the selected metric', async ({ page }) => {
  await authenticate(page);
  await page.goto('/partners');
  await expect(page.getByRole('heading', { name: 'How a pilot would work' })).toBeVisible();
  await page.goto('/report');
  const figure = page.locator('.report-static img[src^="data:image/"]').first();
  await figure.scrollIntoViewIfNeeded();
  await expect.poll(() => figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.goto('/control-plane');
  const metric = page.getByRole('button', { name: /Compute load/ });
  await metric.click();
  await expect(metric).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Compute load history' })).toBeVisible();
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


test('the dashboard ignores old paused clocks and has no playback controls', async ({ page }) => {
  await authenticate(page);
  const sim = createInitialSimulationState();
  sim.clock.seconds = 90000;
  sim.clock.running = false;
  await page.addInitScript((snapshot) => {
    localStorage.setItem('helicyn.control-plane', JSON.stringify({ state: { sim: snapshot }, version: 3 }));
  }, sim);
  await page.goto('/control-plane');
  const clock = page.locator('.ops-source time');
  await expect(clock).toBeVisible();
  const initial = await clock.innerText();
  await expect(clock).not.toHaveText(initial);
  await expect(page.locator('.ops').getByRole('slider')).toHaveCount(0);
});

test('invalid saved decisions fall back to a clean run', async ({ page }) => {
  await authenticate(page);
  await page.addInitScript(() => sessionStorage.setItem('helicyn.routing.session.axiom15.v2', '{"scenario":"bad"}'));
  await page.goto('/control-plane');
  await expect(page.getByRole('combobox', { name: 'Operating scenario' })).toHaveValue('normal');
  await expect(page.getByRole('button', { name: 'Reset', exact: true })).toBeDisabled();
});
