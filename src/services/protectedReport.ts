import { isChinese } from '@/app/i18n/locale';
import { getSupabaseClient } from './supabase';

export async function fetchProtectedReport(file: 'body' | 'pdf', signal?: AbortSignal): Promise<Response> {
  const client = getSupabaseClient();
  if (!client) throw new Error('Authentication unavailable.');
  const { data, error } = await client.auth.getSession();
  if (error || !data.session) throw new Error('Sign in to access the report.');
  const response = await fetch('/.netlify/functions/technical-report?file=' + file + (isChinese ? '-zh' : ''), {
    headers: { Authorization: 'Bearer ' + data.session.access_token },
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(response.status === 401 || response.status === 403
    ? 'Sign in with a verified account to access the report.'
    : 'The report is temporarily unavailable. Please try again later.');
  return response;
}
