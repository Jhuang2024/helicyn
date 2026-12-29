import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/auth/AuthProvider';
import { getSupabaseClient } from '@/services/supabase';
import { Seo } from './Seo';

/** Gate the entire lazy route, not only its visible contents. A cached local
 * session is not sufficient: the Auth service must validate its access token. */
export function PlatformGate({ children }: { children: ReactNode }) {
  const { user, session, loading } = useAuth();
  const location = useLocation();
  const token = session?.access_token;
  const [result, setResult] = useState<{ token: string; valid: boolean } | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!token || !user?.id) return;
    let active = true;
    const client = getSupabaseClient();
    if (!client) return;
    client.auth.getUser(token).then(({ data, error }) => {
      if (active) setResult({ token, valid: !error && data.user?.id === user.id && !data.user.is_anonymous && Boolean(data.user.email_confirmed_at) });
    }).catch(() => { if (active) setResult({ token, valid: false }); });
    return () => { active = false; };
  }, [token, user?.id, retry]);

  if (token && user && result?.token === token && result.valid) return <>{children}</>;

  const next = location.pathname + location.search + location.hash;
  const checking = loading || Boolean(user && token && result?.token !== token);
  const failed = Boolean(user && token && result?.token === token && !result.valid);
  return <div className="page marketing">
    <Seo title="Helicyn · Workspace access" description="Sign in to access the Helicyn technical workspace." canonicalPath={location.pathname} noindex openGraph={false} />
    <section className="marketing-container marketing-section marketing-workspace">
      <p className="marketing-kicker">Workspace access</p>
      <h1>{checking ? 'Checking your session…' : failed ? 'Unable to verify your session' : 'Sign in to continue.'}</h1>
      <p className="marketing-lead">{checking ? 'Verifying your account securely.' : failed ? 'The authentication service could not verify your account. Please retry when it is available.' : 'Create a free account or sign in to explore the full Helicyn product and research.'}</p>
      {!checking && <div className="marketing-actions">
        {failed ? <button className="marketing-button primary" onClick={() => { setResult(null); setRetry(n => n + 1); }}>Retry verification</button> : <Link className="marketing-button primary" to={'/login?next=' + encodeURIComponent(next)}>Sign in or create an account ↗</Link>}
        <Link className="marketing-button secondary" to="/">Back to Helicyn</Link>
      </div>}
    </section>
  </div>;
}
