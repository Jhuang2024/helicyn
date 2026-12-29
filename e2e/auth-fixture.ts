import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// Real frontend auth SDK, deterministic fake credentials and API responses.
// No test-only bypass or fake identity can ship in the application.
export async function authenticate(page: Page) {
  const user = { id: '3ce9d462-860a-40be-9000-19db65805df1', aud: 'authenticated', role: 'authenticated', email: 'test@example.com', email_confirmed_at: '2026-01-01T00:00:00Z', created_at: '2026-01-01T00:00:00Z', app_metadata: { provider: 'email' }, user_metadata: {}, is_anonymous: false };
  const expires = Math.floor(Date.now() / 1000) + 3600;
  const base64 = (obj: unknown) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const token = base64({ alg: 'HS256', typ: 'JWT' }) + '.' + base64({ sub: user.id, exp: expires, role: 'authenticated' }) + '.test-signature';
  await page.addInitScript((session) => {
    localStorage.setItem('sb-beclmkfozwbbtftbyecs-auth-token', JSON.stringify(session));
  }, { access_token: token, refresh_token: 'test-refresh-token', expires_in: 3600, expires_at: expires, token_type: 'bearer', user });
  await page.route('**/auth/v1/user', route => route.fulfill({ json: user, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }));
  await page.route('**/.netlify/functions/technical-report?file=body', async route => {
    if (route.request().headers().authorization !== 'Bearer ' + token) return route.fulfill({ status: 401 });
    return route.fulfill({ contentType: 'text/html', body: await readFile('private-report/report-body.html', 'utf8') });
  });
  await page.route('**/.netlify/functions/technical-report?file=pdf', route => route.fulfill({ contentType: 'application/pdf', body: '%PDF-test' }));
}
