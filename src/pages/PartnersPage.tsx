import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { DEMO_EMAIL } from './HomePage';

export default function PartnersPage() {
  return <div className="page marketing">
    <Seo title="Helicyn | Pilot program" description="Work with Helicyn to evaluate smarter AI infrastructure operations." canonicalPath="/partners" twitterCard />
    <section className="marketing-container marketing-section marketing-partner-hero">
      <p className="marketing-kicker">Founding partner program</p>
      <h1>Let's make your AI infrastructure work harder.</h1>
      <p className="marketing-lead">We're working toward pilot partnerships with data center operators, GPU infrastructure providers, and research teams. Help us test where Helicyn can deliver measurable value in your environment.</p>
      <div className="marketing-actions">
        <a className="marketing-button primary" href={DEMO_EMAIL}>Discuss a pilot ↗</a>
        <Link className="marketing-button secondary" to="/onboarding">Apply as a founding partner ↗</Link>
      </div>
    </section>
    <section className="marketing-container marketing-section">
      <h2>How a pilot would work</h2>
      <div className="marketing-steps">
        <article><h3>Understand your operations</h3><p>Discuss your infrastructure, operating priorities, and where efficiency matters most.</p></article>
        <article><h3>Evaluate opportunities</h3><p>Model potential workload, energy, and cooling trade-offs before proposing operational changes.</p></article>
        <article><h3>Validate together</h3><p>Agree on success criteria and evaluate results against your baseline. The goal is measurable value, not savings promises.</p></article>
      </div>
      <p className="marketing-qualifier"><span /> Pre-commercial, simulation-backed prototype. Live pilot scope is agreed with each partner.</p>
    </section>
    <section className="marketing-container marketing-section marketing-access">
      <div><h2>Interested in the details?</h2><p>Explore the technical workspace and track your partner application after signing in.</p></div>
      <Link className="marketing-button primary" to="/platform">Access workspace ↗</Link>
    </section>
  </div>;
}
