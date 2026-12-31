import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';

// Same browser-safe production defaults as src/services/supabase.ts.
// Runtime environment values must match the frontend build if overridden.
const defaultUrl = 'https://beclmkfozwbbtftbyecs.supabase.co';
const defaultKey = 'sb_publishable_DQhOlsRQjnxnowcZxhABjg_8yTytv5_';
const NO_CACHE = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff' };
const reply = (message, status) => new Response(message, { status, headers: { ...NO_CACHE, 'Content-Type': 'text/plain; charset=utf-8' } });
const files = {
  body: { name: 'report-body.html', type: 'text/html; charset=utf-8' },
  pdf: { name: 'helicyn-report.pdf', type: 'application/pdf' },
  'body-zh': { name: 'report-body-zh.html', type: 'text/html; charset=utf-8' },
  'pdf-zh': { name: 'helicyn-report-zh-CN.pdf', type: 'application/pdf' },
};

// Dependency injection for offline tests, never configurable by an incoming request.
export function makeReportHandler({ fetchUser = fetch, directory = resolve(process.cwd(), 'private-report') } = {}) {
  return async function handler(request) {
    if (request.method !== 'GET') return reply('Method not allowed', 405);
    const authorization = request.headers.get('authorization');
    if (!authorization || !/^Bearer [\w.-]+$/i.test(authorization)) return reply('Sign in required', 401);
    const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || defaultKey;
    const project = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || defaultUrl;
    try {
      const endpoint = new URL('/auth/v1/user', project);
      if (endpoint.protocol !== 'https:') return reply('Authentication service unavailable', 503);
      const response = await fetchUser(endpoint, { headers: { apikey: key, Authorization: authorization }, signal: AbortSignal.timeout(8000), redirect: 'error' });
      if (response.status === 401 || response.status === 403) return reply('Sign in required', 401);
      if (!response.ok) return reply('Authentication service unavailable', 503);
      const user = await response.json();
      if (!user.id || user.is_anonymous || !user.email_confirmed_at) return reply('Sign in with a verified email account', 403);
    } catch { return reply('Authentication service unavailable', 503); }

    const file = new URL(request.url).searchParams.get('file');
    if (!Object.hasOwn(files, file)) return reply('Not found', 404);
    const asset = files[file];
    const path = resolve(directory, asset.name);
    try {
      const info = await stat(path);
      if (!info.isFile()) return reply('Not found', 404);
      // Netlify's web-standard Response supports streaming files larger than
      // its buffered payload limit, including the complete report and PDF.
      return new Response(Readable.toWeb(createReadStream(path)), { headers: {
        ...NO_CACHE, 'Content-Type': asset.type, 'Content-Length': String(info.size),
        ...(asset.type === 'application/pdf' ? { 'Content-Disposition': 'attachment; filename="' + asset.name + '"' } : {}),
      } });
    } catch { return reply('Report unavailable', 503); }
  };
}

export default makeReportHandler();
