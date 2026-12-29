import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeReportHandler } from '../netlify/functions/technical-report.mjs';
const request = (file, token) => new Request('https://helicyn.com/.netlify/functions/technical-report?file=' + file, { headers: token ? { Authorization: 'Bearer ' + token } : {} });
const verified = { id: 'test-user', email_confirmed_at: '2026-12-29T00:00:00Z' };
test('rejects missing credentials without querying Supabase', async () => {
  const handler = makeReportHandler({ fetchUser: () => assert.fail('unexpected request') });
  assert.equal((await handler(request('pdf'))).status, 401);
});
test('rejects invalid credentials and anonymous or unverified users', async () => {
  for (const user of [{ status: 401 }, { id: 'a', is_anonymous: true, email_confirmed_at: 'yes' }, { id: 'b' }]) {
    const handler = makeReportHandler({ fetchUser: async () => Response.json(user, { status: user.status || 200 }) });
    assert.ok([401, 403].includes((await handler(request('pdf', 'test-token'))).status));
  }
});
test('fails closed when authentication service is offline', async () => {
  const handler = makeReportHandler({ fetchUser: async () => { throw new Error('offline'); } });
  assert.equal((await handler(request('body', 'test-token'))).status, 503);
});
test('serves private report and PDF only to verified users', async () => {
  const handler = makeReportHandler({ fetchUser: async (_, opts) => {
    assert.equal(opts.headers.Authorization, 'Bearer test-token');
    return Response.json(verified);
  } });
  const body = await handler(request('body', 'test-token'));
  assert.equal(body.status, 200);
  assert.match(await body.text(), /Comparative Analysis/);
  const pdf = await handler(request('pdf', 'test-token'));
  assert.equal(pdf.status, 200);
  assert.match(pdf.headers.get('cache-control'), /no-store/);
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 4).toString(), '%PDF');
  assert.equal((await handler(request('../package.json', 'test-token'))).status, 404);
});
