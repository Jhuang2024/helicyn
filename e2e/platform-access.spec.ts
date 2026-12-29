import { test, expect } from '@playwright/test';
import { authenticate } from './auth-fixture';

for (const path of ['/platform', '/technical-overview', '/partner-details', '/research', '/report', '/patch-notes', '/control-plane?view=workloads']) {
  test('guest cannot mount protected route ' + path, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', req => requests.push(req.url()));
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Sign in to continue.' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('.static-content, .cp-root')).toHaveCount(0);
    expect(requests.some(url => /\/assets\/(?:ControlPlanePage|TechnicalOverviewPage|PartnerDetailsPage|ReportPage|ResearchPage|PatchNotesPage)-/.test(url))).toBe(false);
    await page.getByRole('link', { name: /Sign in or create an account/ }).click();
    await expect(page).toHaveURL(new RegExp('/login\\?next='));
    expect(new URL(page.url()).searchParams.get('next')).toBe(path);
  });
}

test('guests cannot fetch technical report and old PDF redirects to gate', async ({ request }) => {
  for (const file of ['body', 'pdf']) {
    const response = await request.get('/.netlify/functions/technical-report?file=' + file);
    expect(response.status()).toBe(401);
    expect(response.headers()['cache-control']).toContain('no-store');
  }
  expect((await request.get('/helicyn-report.pdf', { maxRedirects: 0 })).headers().location).toBe('/report');
  expect((await request.get('/report-body.html', { maxRedirects: 0 })).headers().location).toBe('/report');
});

test('verified account can enter technical workspace and report', async ({ page }) => {
  await authenticate(page);
  await page.goto('/platform');
  await expect(page.getByRole('heading', { name: 'Product & research' })).toBeVisible();
  await page.getByRole('link', { name: /Founding partner details/ }).click();
  await expect(page.locator('.static-content')).toBeVisible();
  await page.goto('/platform');
  await page.getByRole('link', { name: /Technical report/ }).click();
  await expect(page.locator('.report-static')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeVisible();
});

test('invalid cached session cannot open technical routes', async ({ page }) => {
  await authenticate(page);
  await page.route('**/auth/v1/user', route => route.fulfill({ status: 401, json: { message: 'Invalid token' }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }));
  await page.goto('/control-plane');
  await expect(page.getByRole('heading', { name: /Unable to verify|Sign in to continue/ })).toBeVisible();
  await expect(page.locator('.cp-root')).toHaveCount(0);
});
