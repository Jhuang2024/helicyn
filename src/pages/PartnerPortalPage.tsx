import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { AuthGate } from '@/components/common/AuthGate';
import { useAuth } from '@/app/auth/AuthProvider';
import { getMyFoundingPartnerApplication, signOut } from '@/services/auth';
import { useAsyncData } from '@/hooks/useAsyncData';
import '@/styles/partner-portal.css';

interface Application {
  status?: string;
  company_name?: string;
  created_at?: string;
  founding_partner_interests?: string[];
}

const STATUSES: Record<string, { label: string; tone: string; description: string }> = {
  not_started: { label: 'Not started', tone: 'neutral', description: 'Submit your interest to start a conversation with the founding team.' },
  submitted: { label: 'Submitted', tone: 'info', description: 'Your application has been received. We will contact you with next steps.' },
  under_review: { label: 'Under review', tone: 'info', description: 'The team is reviewing your application. We will reach out when there is an update.' },
  reviewing: { label: 'Under review', tone: 'info', description: 'The team is reviewing your application. We will reach out when there is an update.' },
  accepted: { label: 'Accepted', tone: 'success', description: 'Your application has been accepted. Contact the team to coordinate the next steps.' },
  waitlisted: { label: 'Waitlisted', tone: 'pending', description: 'Your application is on the waitlist. We will contact you if an opportunity opens up.' },
  declined: { label: 'Declined', tone: 'neutral', description: 'Your application was not accepted at this time. You can contact the team if you have questions.' },
};

const INTEREST_LABELS: Record<string, string> = {
  early_access: 'Early access',
  technical_review: 'Technical review',
  product_feedback: 'Product feedback',
  pilot_later: 'Future pilot',
  research_collaboration: 'Research collaboration',
  pricing_founding_partner_terms: 'Pricing and founding partner terms',
};

const RESOURCES = [
  { to: '/technical-overview', name: 'Technical overview', copy: 'Architecture and coordination approach.' },
  { to: '/research', name: 'Thesis summary', copy: 'Research methodology and findings.' },
  { to: '/report', name: 'Technical report', copy: 'Read the complete research report.' },
  { to: '/control-plane', name: 'Control Plane demo', copy: 'Explore the interactive simulation.' },
  { to: '/patch-notes', name: 'Release notes', copy: 'Follow product and engineering updates.' },
];

function ApplicationPanel({ app, loading, error, retry }: {
  app: Application | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}) {
  const status = app ? app.status ?? 'submitted' : 'not_started';
  const details = STATUSES[status] ?? { label: 'Status unavailable', tone: 'neutral', description: 'Contact the team for an update on your application.' };
  const submittedDate = app?.created_at ? new Date(app.created_at) : null;
  const dateLabel = submittedDate && !Number.isNaN(submittedDate.getTime())
    ? submittedDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : null;

  return (
    <section className="portalcard partner-dashboard__application" aria-labelledby="portal-application-heading" aria-busy={loading}>
      <div className="partner-dashboard__cardhead">
        <div><p className="partner-dashboard__label">Your partnership</p><h2 id="portal-application-heading">Application status</h2></div>
        {!loading && !error && <span className={'partner-status partner-status--' + details.tone}><span aria-hidden="true" />{details.label}</span>}
      </div>
      {loading ? (
        <div className="partner-dashboard__state" role="status"><span className="route-fallback__spinner" aria-hidden="true" /><p>Loading your application…</p></div>
      ) : error ? (
        <div className="partner-dashboard__state">
          <h3>Application could not be loaded</h3>
          <p className="form-note err" role="alert">{error}</p>
          <button type="button" className="partner-action secondary" onClick={retry}>Try again</button>
        </div>
      ) : (
        <>
          {app ? (
            <div className="partner-dashboard__application-copy">
              <h3>{app.company_name || 'Founding partner application'}</h3>
              <p>{details.description}</p>
              <dl className="partner-dashboard__details">
                {dateLabel && <div><dt>Submitted</dt><dd>{dateLabel}</dd></div>}
                {app.founding_partner_interests && app.founding_partner_interests.length > 0 && (
                  <div><dt>Areas of interest</dt><dd className="partner-dashboard__tags">
                    {app.founding_partner_interests.map((interest) => <span key={interest}>{INTEREST_LABELS[interest] ?? interest.replace(/_/g, ' ')}</span>)}
                  </dd></div>
                )}
              </dl>
              <div className="partner-dashboard__actions">
                <a className="partner-action primary" href="mailto:jerry@helicyn.com?subject=Founding%20partner%20application">Contact the team <span aria-hidden="true">↗</span></a>
                <button type="button" className="partner-action secondary" onClick={retry}>Refresh status</button>
              </div>
            </div>
          ) : (
            <div className="partner-dashboard__application-copy">
              <h3>Start your founding partner application</h3>
              <p>You haven&apos;t submitted a founding-partner application yet. Tell us about your infrastructure, priorities and interests.</p>
              <div className="partner-dashboard__actions">
                <Link className="partner-action primary" to="/onboarding">Apply now <span aria-hidden="true">↗</span></Link>
                <Link className="partner-action secondary" to="/partners">Explore the pilot program</Link>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Portal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error: loadError, retry } = useAsyncData(getMyFoundingPartnerApplication);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const fullName = typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '';
  const avatarUrl = typeof user?.user_metadata?.avatar_url === 'string' && !avatarFailed ? user.user_metadata.avatar_url : '';
  const initial = (fullName || user?.email || '?').charAt(0).toUpperCase();

  const onSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      navigate('/login');
    } catch { setSignOutError('Could not sign out. Please try again.'); }
    finally { setSigningOut(false); }
  };

  return (
    <div className="partner-dashboard">
      <div className="partner-dashboard__main">
        <ApplicationPanel app={data as Application | null} loading={loading} error={loadError} retry={retry} />
        <section className="portalcard partner-dashboard__resources" aria-labelledby="portal-resources-heading">
          <div className="partner-dashboard__cardhead">
            <div><p className="partner-dashboard__label">Product workspace</p><h2 id="portal-resources-heading">Research and tools</h2></div>
            <Link className="partner-dashboard__textlink" to="/platform">View workspace <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="partner-dashboard__resource-list">
            {RESOURCES.map((resource) => <Link to={resource.to} key={resource.to} className="partner-dashboard__resource">
              <div><strong>{resource.name}</strong><p>{resource.copy}</p></div><span aria-hidden="true">↗</span>
            </Link>)}
          </div>
        </section>
      </div>

      <aside className="partner-dashboard__side" aria-label="Partner account and program information">
        <section className="portalcard partner-dashboard__account" aria-labelledby="portal-account-heading">
          <h2 id="portal-account-heading">Account</h2>
          <div className="partner-dashboard__identity">
            <span className="partner-dashboard__avatar" aria-hidden="true">{avatarUrl ? <img src={avatarUrl} alt="" onError={() => setAvatarFailed(true)} /> : initial}</span>
            <div><strong>{fullName || 'Helicyn account'}</strong><p>{user?.email}</p></div>
          </div>
          <div className="partner-dashboard__actions">
            <Link className="partner-action secondary" to="/profile">Edit profile</Link>
            <button className="partner-action quiet" type="button" onClick={onSignOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
          </div>
          {signOutError && <p className="form-note err" role="alert">{signOutError}</p>}
        </section>
        <section className="portalcard partner-dashboard__program" aria-labelledby="portal-program-heading">
          <h2 id="portal-program-heading">Founding partner program</h2>
          <ul className="partner-dashboard__benefits">
            <li>Early access to the coordination layer</li>
            <li>Direct product input and technical review</li>
            <li>Priority onboarding at launch</li>
            <li>Preferred launch pricing for founding partners</li>
          </ul>
          <Link className="partner-dashboard__textlink" to="/partner-details">Program details <span aria-hidden="true">↗</span></Link>
        </section>
        <section className="portalcard partner-dashboard__stages" aria-labelledby="portal-stages-heading">
          <h2 id="portal-stages-heading">Product stages</h2>
          <ol>
            <li className="is-current"><strong>Research preview</strong><p>Current pre-commercial stage</p></li>
            <li><strong>Platform launch</strong><p>Planned subscription model</p></li>
            <li><strong>Verified savings</strong><p>Planned performance-based pricing</p></li>
          </ol>
        </section>
      </aside>
    </div>
  );
}

export default function PartnerPortalPage() {
  return (
    <div className="page page--portal">
      <Seo title="Helicyn · Partner Portal" canonicalPath="/partner-portal" noindex openGraph={false} />
      <section className="partner-dashboard-shell">
        <div className="partner-dashboard-container">
          <div className="partner-dashboard-header">
            <Link to="/platform" className="partner-dashboard__back"><span aria-hidden="true">←</span> Product workspace</Link>
            <h1>Founding partner portal</h1>
            <p>Manage your application, account, and access to Helicyn's research and tools.</p>
          </div>
          <AuthGate title="Sign in to view your portal">
            <Portal />
          </AuthGate>
        </div>
      </section>
    </div>
  );
}
