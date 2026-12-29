import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { useAuth } from '@/app/auth/AuthProvider';
import '@/styles/marketing.css';

export const DEMO_EMAIL = 'mailto:jerry@helicyn.com?subject=Helicyn%20pilot%20%2F%20demo%20inquiry';
export const INVESTOR_EMAIL = 'mailto:jerry@helicyn.com?subject=Helicyn%20investor%20inquiry';

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Helicyn',
  url: 'https://helicyn.com/',
  logo: 'https://helicyn.com/favicon-180.png',
  description: 'Helicyn is building intelligent software for more efficient AI data center operations.',
  sameAs: ['https://www.linkedin.com/company/helicyn/'],
};

export function HomePage() {
  const { user } = useAuth();
  return (
    <div className="page marketing">
      <Seo title="Helicyn | Make AI infrastructure more efficient"
        description="Helicyn is building intelligent software to help data centers get more from their AI infrastructure while managing energy and cooling constraints."
        canonicalPath="/" twitterCard jsonLd={organization} />
      <section className="marketing-hero">
        <img className="marketing-hero__photo" src="/images/server-aisle.webp" alt="" fetchPriority="high" />
        <div className="marketing-hero__veil" />
        <div className="marketing-container marketing-hero__inner">
          <p className="marketing-kicker">Intelligent infrastructure for AI</p>
          <h1>More AI.<br />Less wasted energy.</h1>
          <p className="marketing-lead">Helicyn is building software to help data centers make better decisions about where and when AI workloads run — using the infrastructure they already have.</p>
          <div className="marketing-actions">
            <a className="marketing-button primary" href={DEMO_EMAIL}>Request a demo <span aria-hidden="true">↗</span></a>
            <Link className="marketing-button secondary" to="/#solution">Discover Helicyn <span aria-hidden="true">↓</span></Link>
          </div>
          <p className="marketing-qualifier"><span /> Research-backed prototype · Seeking pilot partners</p>
        </div>
      </section>
      <section className="marketing-container marketing-section" id="problem">
        <div className="marketing-split">
          <div><p className="marketing-kicker">The problem</p><h2>AI demand is growing.<br />Infrastructure has limits.</h2></div>
          <div className="marketing-prose"><p>Data center teams have to balance ever-changing compute demand with available power and cooling. Those systems are often managed separately, making it harder to see the best overall decision.</p><p>Helicyn connects those decisions, helping operators evaluate how to use capacity more efficiently without losing sight of reliability.</p></div>
        </div>
      </section>
      <section className="marketing-container marketing-section marketing-solution" id="solution">
        <p className="marketing-kicker">The solution</p>
        <h2>One view of the infrastructure.<br />Better decisions across it.</h2>
        <div className="marketing-cards">
          {[
            { image: 'compute.webp', alt: 'AI compute hardware', title: 'Get more from compute', copy: 'Identify where workloads can run more efficiently with existing capacity.' },
            { image: 'energy.jpg', alt: 'Electrical power infrastructure', title: 'Manage energy intelligently', copy: 'Account for energy availability and cost when evaluating workload decisions.' },
            { image: 'cooling.webp', alt: 'Data center cooling equipment', title: 'Respect operational limits', copy: 'Consider cooling headroom and reliability constraints before recommending changes.' },
          ].map(card => <article className="marketing-card" key={card.title}>
            <img src={'/images/' + card.image} alt={card.alt} loading="lazy" />
            <div><h3>{card.title}</h3><p>{card.copy}</p></div>
          </article>)}
        </div>
        <div className="marketing-principle"><strong>Operators stay in control.</strong><span>Recommendations are designed to support human decisions, not bypass existing infrastructure safeguards.</span></div>
      </section>
      <section className="marketing-container marketing-section marketing-pilot" id="pilot">
        <div className="marketing-pilot__image"><img src="/images/facility.jpg" alt="Data center facility" loading="lazy" /></div>
        <div className="marketing-pilot__copy">
          <p className="marketing-kicker">For data center operators</p>
          <h2>Start with a pilot.<br />Measure the opportunity.</h2>
          <p>We are looking for operators and infrastructure teams to help validate the approach against real operating constraints. Our current prototype is simulation-backed, not a deployed production control system.</p>
          <Link className="marketing-button primary" to="/partners">Explore the pilot program <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="marketing-container marketing-section marketing-investors" id="investors">
        <div><p className="marketing-kicker">For investors</p><h2>Infrastructure intelligence for the next era of AI.</h2><p>We're building at the intersection of AI compute, energy, and data center operations. Speak directly with the team about the opportunity, product roadmap, and pilot strategy.</p></div>
        <a className="marketing-button secondary" href={INVESTOR_EMAIL}>Contact the founders <span aria-hidden="true">↗</span></a>
      </section>
      <section className="marketing-container marketing-section marketing-access" id="access">
        <div><p className="marketing-kicker">Product access</p><h2>Want to go deeper?</h2><p>Explore the interactive product and research in the Helicyn workspace.</p></div>
        <Link className="marketing-button primary" to={user ? '/platform' : '/login?next=%2Fplatform'}>{user ? 'Open workspace' : 'Sign in or create an account'} <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
