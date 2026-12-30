import { test, expect } from '@playwright/test';

test('public homepage explains the product and offers clear paths for pilots and investors', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => performance.getEntriesByName('helicyn:nav-ready').length > 0);
  await expect(page.getByRole('heading', { name: 'More AI. Less wasted energy.' })).toBeVisible();
  await expect(page.locator('.marketing-hero .marketing-button.primary')).toHaveAttribute('href', /^mailto:jerry@helicyn\.com/);
  await page.getByRole('link', { name: 'Discover Helicyn' }).click();
  await expect(page).toHaveURL(/#solution$/);
  await expect(page.getByRole('heading', { name: 'Get more from compute' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact the founders' })).toHaveAttribute('href', /investor/);
  const question = page.getByText('Is Helicyn deployed in production today?', { exact: true });
  await question.click();
  await expect(page.getByText(/We trained and tested our Axiom 1.5 model offline using synthetic data/)).toBeVisible();
  await page.getByRole('link', { name: 'Explore the pilot program' }).click();
  await expect(page.getByRole('heading', { name: 'How a pilot would work' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Apply as a founding partner' })).toHaveAttribute('href', '/onboarding');
});

test('public marketing fits mobile and respects existing theme and access controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForFunction(() => performance.getEntriesByName('helicyn:nav-ready').length > 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect(await page.evaluate(() => document.querySelector('.marketing-hero .marketing-kicker')!.getBoundingClientRect().top >= document.querySelector('.nav')!.getBoundingClientRect().bottom)).toBe(true);
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Toggle menu' }).click();
  await expect(page.locator('.marketing-public')).toHaveCSS('color', 'rgb(16, 38, 43)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('link', { name: 'Sign in or create an account' }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fplatform/);
});


test('Axiom 1.5 validation is public while the Control Plane remains gated', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => performance.getEntriesByName('helicyn:nav-ready').length > 0);
  await page.getByRole('link', { name: 'Detailed validation' }).click();
  await expect(page).toHaveURL(/\/model-validation\/?$/);
  await expect(page.getByRole('heading', { name: 'What Axiom 1.5 can do' })).toBeVisible();
  await expect(page.locator('.model-validation__figures img')).toHaveCount(4);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Validation results' })).toBeVisible();
  await page.goto('/control-plane');
  await expect(page.getByRole('heading', { name: 'Sign in to continue.' })).toBeVisible();
});
