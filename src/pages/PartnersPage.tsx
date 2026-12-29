import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { DEMO_EMAIL } from './HomePage';

export default function PartnersPage() {
  return <div className="page marketing marketing-public">
    <Seo title="Helicyn | Pilot program" description="Work with Helicyn to evaluate smarter AI infrastructure operations." canonicalPath="/partners" twitterCard />
    <section className="marketing-hero marketing-partner-hero">
      <div className="marketing-container marketing-hero__inner">
        <div className="marketing-hero__copy">
          <p className="marketing-kicker">Founding partner program</p>
          <h1>Make more of the infrastructure you have.</h1>
          <p className="marketing-lead">Help us test where Helicyn can deliver measurable value in your environment. We're seeking pilot partnerships with data center operators, GPU infrastructure providers, and research teams.</p>
          <div className="marketing-actions">
            <a className="marketing-button primary" href={DEMO_EMAIL}>Discuss a pilot <span aria-hidden="true">↗</span></a>
            <Link className="marketing-button secondary" to="/onboarding">Apply as a founding partner <span aria-hidden="true">↗</span></Link>
          </div>
          <p className="marketing-qualifier"><span /> Simulation-backed prototype · Pilot scope agreed with each partner</p>
        </div>
        <div className="marketing-hero__visual marketing-partner-visual">
          <img className="marketing-hero__photo" src="/images/gpu-infrastructure.jpg" alt="Compute equipment inside AI infrastructure" fetchPriority="high" />
          <div className="marketing-hero__veil" aria-hidden="true" />
          <div className="marketing-visual-caption"><span>Validate against your own operations.</span></div>
        </div>
      </div>
    </section>
    <section className="marketing-container marketing-section">
      <p className="marketing-kicker">A collaborative approach</p>
      <h2>How a pilot would work</h2>
      <div className="marketing-process">
        <article><span className="marketing-process__marker" aria-hidden="true">01</span><h3>Understand your operations</h3><p>Discuss your infrastructure, operating priorities, and where efficiency matters most.</p></article>
        <article><span className="marketing-process__marker" aria-hidden="true">02</span><h3>Evaluate opportunities</h3><p>Model potential workload, energy, and cooling trade-offs before proposing operational changes.</p></article>
        <article><span className="marketing-process__marker" aria-hidden="true">03</span><h3>Validate together</h3><p>Agree on success criteria and evaluate results against your baseline. The goal is measurable value, not savings promises.</p></article>
      </div>
    </section>
    <section className="marketing-band">
      <div className="marketing-container marketing-section marketing-split">
        <div><p className="marketing-kicker">What we'll evaluate</p><h2>Define success together.</h2></div>
        <div className="marketing-evaluation">
          <article><h3>Infrastructure utilization</h3><p>How effectively existing compute capacity can support workloads.</p></article>
          <article><h3>Energy and cooling</h3><p>How decisions might affect power and cooling requirements.</p></article>
          <article><h3>Operational reliability</h3><p>Whether recommendations respect agreed operating constraints.</p></article>
        </div>
      </div>
    </section>
    <section className="marketing-container marketing-section marketing-access">
      <div><p className="marketing-kicker">Product access</p><h2>Interested in the details?</h2><p>Explore the technical workspace and track your partner application after signing in.</p></div>
      <Link className="marketing-button primary" to="/platform">Access workspace <span aria-hidden="true">↗</span></Link>
    </section>
  </div>;
}
