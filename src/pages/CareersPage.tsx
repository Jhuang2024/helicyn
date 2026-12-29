import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/app/auth/AuthProvider';
import { Seo } from '@/components/common/Seo';
import { getMyJobApplications, submitJobApplication } from '@/services/auth';

import { useAsyncData } from '@/hooks/useAsyncData';

import { CAREER_SECTORS, type CareerRole as Role } from '@/services/careerRoles';
import '@/styles/careers.css';

/** Provide a direct application path if account services are unavailable. */
function applicationEmail(role: Role): string {
  const subject = 'Helicyn careers | ' + role.title;
  const body = [
    'Role: ' + role.title, 'Full name:', 'Email:', 'LinkedIn / resume / portfolio:',
    'Availability (hours per week and start date):', 'Based in the San Francisco Bay Area (yes/no):',
    '', role.q1, '', role.q2, '',
  ].join('\n');
  return 'mailto:jerry@helicyn.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

function EmailApplication({ role }: { role: Role }) {
  return <a className="careers-email" href={applicationEmail(role)}>Apply by email <span aria-hidden="true">↗</span></a>;
}

function RoleForm({ role, applied }: { role: Role; applied: boolean }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (applied || done) {
    return (
      <div className="hirecard__already">
        <p style={{ color: 'var(--text-dim)' }}>
          You&apos;ve already applied for this role. We&apos;ll follow up by email.
        </p>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const fd = new FormData(e.currentTarget);
    if (!fd.get('is_sf_based')) {
      setError('Please confirm that you are based in the San Francisco Bay Area.');
      return;
    }
    setBusy(true);
    try {
      await submitJobApplication({
        role: role.key,
        full_name: fd.get('full_name'),
        email: fd.get('email'),
        linkedin: fd.get('linkedin'),
        resume_url: fd.get('resume_url'),
        availability: fd.get('availability'),
        q1: fd.get('q1'),
        q2: fd.get('q2'),
        is_sf_based: true,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your application.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="hireform" onSubmit={onSubmit}>
      <label className="field">
        <span className="field__label">Full name *</span>
        <input type="text" name="full_name" required />
      </label>
      <label className="field">
        <span className="field__label">Email *</span>
        <input type="email" name="email" required />
      </label>
      <label className="field">
        <span className="field__label">LinkedIn</span>
        <input type="url" name="linkedin" placeholder="https://linkedin.com/in/..." />
      </label>
      <label className="field">
        <span className="field__label">Resume / GitHub / portfolio link</span>
        <input type="url" name="resume_url" placeholder="https://" />
      </label>
      <label className="field">
        <span className="field__label">Availability</span>
        <input type="text" name="availability" placeholder="Hours/week and earliest start date" />
      </label>
      <label className="field">
        <span className="field__label">{role.q1} *</span>
        <textarea name="q1" required />
      </label>
      <label className="field">
        <span className="field__label">{role.q2} *</span>
        <textarea name="q2" required />
      </label>
      <label className="field--check">
        <input type="checkbox" name="is_sf_based" required />
        <span>
          I&apos;m based in the San Francisco Bay Area. *
        </span>
      </label>
      {error && (
        <p className="form-note err" role="alert">
          {error}
        </p>
      )}
      <div className="careers-form-actions">
        <button className="navlink navlink--cta" type="submit" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit application'} <span className="arr" aria-hidden="true">→</span>
        </button>
        <EmailApplication role={role} />
      </div>
    </form>
  );
}

function RoleListings({ body }: { body: (role: Role) => ReactNode }) {
  const [filter, setFilter] = useState('all');
  const selected = filter === 'all' ? CAREER_SECTORS : CAREER_SECTORS.filter(sector => sector.key === filter);
  return (
    <div className="careers-board">
      <div className="careers-filter" role="group" aria-label="Filter roles by team">
        {[{ key: 'all', title: 'All teams' }, ...CAREER_SECTORS].map(sector =>
          <button type="button" key={sector.key} aria-pressed={filter === sector.key}
            className={filter === sector.key ? 'careers-filter__active' : ''}
            onClick={() => setFilter(sector.key)}>{sector.title}</button>
        )}
      </div>
      {selected.map(sector => (
        <section className="careers-sector" key={sector.key} aria-labelledby={'team-' + sector.key}>
          <div className="careers-sector__heading">
            <h2 id={'team-' + sector.key}>{sector.title}</h2>
            <p>{sector.desc}</p>
          </div>
          <div className="hirecards">
            {sector.roles.map(role => (
              <details key={role.key} className="hirecard" data-role-card={role.key}>
                <summary className="hirecard__summary">
                  <div>
                    <span className="hirecard__role">{role.title}</span>
                    <p className="hirecard__desc">{role.desc}</p>
                  </div>
                  <span className="hirecard__toggle" aria-hidden="true">+</span>
                </summary>
                <div className="hirecard__body">{body(role)}</div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function CareersBoard() {
  const { data: apps, loading, error, retry } = useAsyncData(getMyJobApplications);
  const applied = new Set((apps ?? []).map((app: { role?: string }) => app.role));
  return (
    <>
      {loading && <p className="account-intro" role="status">Loading your applications…</p>}
      {error && <div className="authnotice account-careers-error"><p className="form-note err" role="alert">{error}</p><button type="button" className="navlink" onClick={retry}>Try again</button></div>}
      <RoleListings body={(role) => loading || error
        ? <div className="hirecard__signed-out"><p>Apply by email if your application history cannot be loaded.</p><EmailApplication role={role} /></div>
        : <RoleForm role={role} applied={applied.has(role.key)} />} />
    </>
  );
}

function CareersAccess() {
  const { user, loading } = useAuth();
  if (user && !loading) return <CareersBoard />;
  return <RoleListings body={(role) => loading
    ? <div className="hirecard__signed-out"><p role="status">Checking your session…</p><EmailApplication role={role} /></div>
    : <div className="hirecard__signed-out"><p>Sign in or create an account to submit an application, or apply directly by email.</p><div className="careers-form-actions"><Link className="navlink navlink--cta" to="/login?next=%2Fcareers">Sign in to apply <span aria-hidden="true">↗</span></Link><EmailApplication role={role} /></div></div>} />;
}

export default function CareersPage() {
  return (
    <div className="page page--careers">
      <Seo
        title="Helicyn · Careers"
        description="Explore opportunities across engineering, machine learning, energy systems, product, business development, marketing, operations and finance at Helicyn."
        canonicalPath="/careers"
        ogType="website"
        noindex
        twitterCard
      />
      <section className="section">
        <div className="wrap">
          <span className="eyebrow mono" data-reveal>
            We&apos;re hiring
          </span>
          <h1>Build with Helicyn.</h1>
          <p style={{ color: 'var(--text-dim)', maxWidth: '60ch' }}>
            Help us build software for more efficient AI infrastructure. Explore opportunities across our technical, product and commercial teams. We welcome students, recent graduates and experienced professionals from all academic and professional backgrounds. Responsibilities and availability are discussed individually.
          </p>
          <div className="pagehead__meta">
            <span className="chip">SF Bay Area</span>
          </div>
          <CareersAccess />
        </div>
      </section>
    </div>
  );
}
