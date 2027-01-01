import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { useAuth } from '@/app/auth/AuthProvider';
import { BrandMark } from '@/components/layout/BrandMark';
import '@/styles/marketing.css';
import '@/styles/marketing-public.css';

export const DEMO_EMAIL = 'mailto:jerry@helicyn.com?subject=Helicyn%20pilot%20%2F%20demo%20inquiry';
export const INVESTOR_EMAIL = 'mailto:jerry@helicyn.com?subject=Helicyn%20investor%20inquiry';

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Helicyn',
  alternateName: '和理迅',
  url: 'https://helicyn.com/',
  logo: 'https://helicyn.com/favicon-180.png',
  description: 'Helicyn is a software company that helps data center operators decide where to run AI workloads based on electricity costs, available computing capacity and cooling limits.',
  sameAs: ['https://www.linkedin.com/company/helicyn/'],
};

const pillars = [
  { image: 'compute.webp', alt: 'AI compute hardware', title: 'Get more from compute', copy: 'Find opportunities to run workloads more efficiently on the hardware you already have.' },
  { image: 'energy.jpg', alt: 'Electrical power infrastructure', title: 'Manage energy intelligently', copy: 'Account for energy availability and cost when deciding where and when to run workloads.' },
  { image: 'cooling.webp', alt: 'Data center cooling equipment', title: 'Respect operational limits', copy: 'Consider cooling headroom and reliability before recommending changes.' },
];

const questions = [
  { question: 'Who is Helicyn for?', answer: 'Data center operators, GPU infrastructure providers, and teams managing the growing demands of AI compute.' },
  { question: 'Does Helicyn replace existing infrastructure?', answer: 'No. The aim is to improve decisions using the infrastructure operators already have, while respecting their existing safeguards.' },
  { question: 'Is Helicyn deployed in production today?', answer: 'No. We trained and tested our Axiom 1.5 model offline using synthetic data. We are seeking pilot partners to test the model on real hardware and measure any savings.' },
  { question: 'Where can I explore the technology?', answer: 'Axiom 1.5 validation charts are public. Sign in to run Axiom 1.5 PRO in the control plane or read the full technical report.' },
];

export function HomePage() {
  const { user } = useAuth();
  const workspace = user ? '/platform' : '/login?next=%2Fplatform';
  return (
    <div className="page marketing marketing-public">
      <Seo title="Helicyn | Make AI infrastructure more efficient"
        description="Helicyn is building intelligent software to help data centers get more from their AI infrastructure while managing energy and cooling constraints."
        canonicalPath="/" twitterCard jsonLd={organization} />

      <section className="marketing-hero marketing-home-hero">
        <div className="marketing-container marketing-hero__inner">
          <div className="marketing-hero__copy">
            <h1 className="marketing-hero__brand"><BrandMark /><span>Helicyn</span></h1>
            <p className="marketing-kicker">AI data center optimization</p>
            <h2 className="marketing-hero__motto">More AI.<br /><em>Less wasted energy.</em></h2>
            <p className="marketing-lead">Helicyn builds software to help data centers run AI workloads more efficiently on existing hardware while managing electricity costs and cooling limits.</p>
            <div className="marketing-actions">
              <a className="marketing-button primary" href={DEMO_EMAIL}>Request a demo <span aria-hidden="true">↗</span></a>
              <Link className="marketing-button secondary" to="/#solution">Discover Helicyn <span aria-hidden="true">↓</span></Link>
            </div>
            <p className="marketing-qualifier"><span /> Seeking pilot partners</p>
          </div>
          <div className="marketing-hero__visual">
            <img className="marketing-hero__photo" src="/images/server-aisle.webp" alt="Rows of server racks inside a data center" fetchPriority="high" />
            <div className="marketing-hero__veil" aria-hidden="true" />
            <div className="marketing-visual-caption">
              <span>Three systems. One decision.</span>
              <div className="marketing-visual-tags"><span>Compute</span><span>Energy</span><span>Cooling</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="marketing-container marketing-section" id="progress" aria-labelledby="progress-heading">
        <div className="marketing-section-heading">
          <div>
            <p className="marketing-kicker">Axiom 1.5 validation</p>
            <h2 id="progress-heading">What Helicyn can do today.</h2>
          </div>
          <p>Axiom 1.5 predicts energy use, runtime and peak power on different servers. Axiom 1.5 PRO uses those predictions to compare five simulated data centers in the control plane.</p>
        </div>
        <div className="marketing-evidence-status"><span aria-hidden="true" /> <strong>Model trained and tested in simulation.</strong> Next: validation on real hardware.</div>

        <div className="marketing-evidence-grid">
          <article className="marketing-evidence-card marketing-evidence-card--cost">
            <p className="marketing-evidence-card__label">Scheduling results · 12 simulated jobs</p>
            <h3 className="marketing-evidence-headline"><strong>8.3%</strong> lower electricity cost per job finished on time</h3>
            <div className="marketing-cost-comparison" role="group" aria-label="Electricity cost per on-time job: fastest eligible policy, 2.28 cents; Helicyn, 2.09 cents.">
              <div className="marketing-cost-row">
                <div><span>Fastest eligible server</span><strong>2.28¢</strong></div>
                <span className="marketing-evidence-track" aria-hidden="true"><span className="marketing-evidence-fill baseline" style={{ width: '100%' }} /></span>
              </div>
              <div className="marketing-cost-row">
                <div><span>Helicyn</span><strong>2.09¢</strong></div>
                <span className="marketing-evidence-track" aria-hidden="true"><span className="marketing-evidence-fill" style={{ width: '91.67%' }} /></span>
              </div>
            </div>
            <div className="marketing-evidence-results">
              <div><strong>10/12</strong><span>Jobs finished on time</span><small>vs. 9/12 with fastest eligible</small></div>
              <div><strong>3.5 min</strong><span>Average queue time</span><small>vs. 7.5 min with fastest eligible</small></div>
            </div>
            <p className="marketing-evidence-caption">Cost includes electricity for all attempted jobs, divided by the number completed on time. Queue averages are among placed jobs. Total electricity was slightly higher (1.046 vs. 1.027 kWh), and the completed job mix differed.</p>
          </article>

          <article className="marketing-evidence-card marketing-evidence-card--predictions">
            <p className="marketing-evidence-card__label">Prediction results · 288 unseen synthetic test cases</p>
            <h3>How close are our estimates?</h3>
            <p className="marketing-evidence-intro">Share of estimates within 10% of the synthetic test value. Higher is better.</p>
            <div className="marketing-prediction-chart" role="group" aria-label="Share of model estimates within 10 percent of test values: energy 85 percent, time 89 percent, peak power 98 percent, rounded.">
              {[{ label: 'Electricity consumption', value: 84.7 }, { label: 'Job completion time', value: 88.9 }, { label: 'Peak electricity demand', value: 98.3 }].map(metric =>
                <div className="marketing-prediction-row" key={metric.label}>
                  <div><span>{metric.label}</span><strong>{Math.round(metric.value)}%</strong></div>
                  <span className="marketing-evidence-track" aria-hidden="true"><span className="marketing-evidence-fill" style={{ width: metric.value + '%' }} /></span>
                </div>
              )}
            </div>
            <p className="marketing-evidence-caption">Results are rounded to whole percentages. The model was evaluated on synthetic configurations it had not seen in training.</p>
          </article>
        </div>

        <div className="marketing-evidence-bottom">
          <div><strong>What comes next</strong><p>Compare Helicyn with an operator’s existing scheduling policy on real servers. The simulation cannot establish accuracy on real hardware or savings for customers.</p></div>
          <Link className="marketing-button secondary" to="/model-validation">Detailed validation <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="marketing-container marketing-section" id="problem">
        <div className="marketing-split">
          <div><p className="marketing-kicker">The challenge</p><h2>AI demand is growing.<br />Infrastructure has limits.</h2></div>
          <div className="marketing-prose"><p>More AI workloads mean more pressure on power, cooling, and available compute. When those systems are managed separately, finding the best overall decision gets harder.</p><p>Helicyn connects those decisions so operators can evaluate how to use capacity more efficiently without losing sight of reliability.</p></div>
        </div>
      </section>

      <section className="marketing-band" id="solution">
        <div className="marketing-container marketing-section marketing-solution">
          <div className="marketing-section-heading">
            <div><p className="marketing-kicker">The solution</p><h2>One view of the infrastructure.<br />Better decisions across it.</h2></div>
            <p>Bring the big picture into focus before making a decision that affects the rest of the facility.</p>
          </div>
          <div className="marketing-cards">
            {pillars.map(card => <article className="marketing-card" key={card.title}>
              <div className="marketing-card__image"><img src={'/images/' + card.image} alt={card.alt} loading="lazy" /></div>
              <div className="marketing-card__body"><h3>{card.title}</h3><p>{card.copy}</p></div>
            </article>)}
          </div>
          <div className="marketing-principle"><strong>Operators stay in control.</strong><span>Recommendations support human decisions rather than bypassing existing infrastructure safeguards.</span></div>
        </div>
      </section>

      <section className="marketing-container marketing-section" id="how-it-works">
        <p className="marketing-kicker">How it works</p>
        <h2>From infrastructure signals to better decisions.</h2>
        <div className="marketing-process">
          <article><span className="marketing-process__marker" aria-hidden="true">01</span><h3>Connect the picture</h3><p>Bring available compute, power, and cooling information together.</p></article>
          <article><span className="marketing-process__marker" aria-hidden="true">02</span><h3>Compare the options</h3><p>Axiom 1.5 PRO ranks sites by electricity cost or emissions while checking deadlines, available servers, power and cooling limits.</p></article>
          <article><span className="marketing-process__marker" aria-hidden="true">03</span><h3>Recommend a decision</h3><p>Surface a decision operators can review, with the aim of making better use of their infrastructure.</p></article>
        </div>
      </section>

      <section className="marketing-band" id="pilot">
        <div className="marketing-container marketing-section marketing-pilot">
          <div className="marketing-pilot__image"><img src="/images/facility.jpg" alt="Data center facility" loading="lazy" /></div>
          <div className="marketing-pilot__copy">
            <p className="marketing-kicker">For data center operators</p>
            <h2>Start with a pilot.<br />Measure the opportunity.</h2>
            <p>We're looking for operators with different server types and repeatable workloads. We'll compare workload placement against the operator's existing policy in a controlled evaluation, starting with a read-only assessment.</p>
            <Link className="marketing-button primary" to="/partners">Explore the pilot program <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <section className="marketing-container marketing-section marketing-investors" id="investors">
        <div className="marketing-investor-copy">
          <p className="marketing-kicker">For investors</p>
          <h2>The next era of AI needs smarter infrastructure.</h2>
          <p>We're building at the intersection of AI compute, energy, and data center operations. Speak directly with our founding team about the opportunity, product roadmap, and pilot strategy.</p>
          <div className="marketing-actions">
            <a className="marketing-button primary" href={INVESTOR_EMAIL}>Contact the founders <span aria-hidden="true">↗</span></a>
            <Link className="marketing-button secondary" to="/#progress">View model results <span aria-hidden="true">↑</span></Link>
          </div>
        </div>
        <aside className="marketing-stage">
          <h3>Where we are today</h3>
          <div><span className="marketing-stage__dot" /><div><strong>Research & simulation</strong><p>Completed initial coordination research and interactive simulator.</p></div></div>
          <div><span className="marketing-stage__dot" /><div><strong>Axiom 1.5 workload model</strong><p>Predicts workload electricity use, completion time and peak power to compare placement options.</p></div></div>
          <div><span className="marketing-stage__dot" /><div><strong>Offline model validation</strong><p>Evaluated predictions on unseen synthetic test configurations and replayed competing job arrivals.</p></div></div>
          <div><span className="marketing-stage__dot" /><div><strong>Axiom 1.5 PRO</strong><p>Compare sites and review placement decisions in the control plane.</p></div></div>
          <div><span className="marketing-stage__dot current" aria-hidden="true" /><div><strong>Real-hardware pilot · Current</strong><p>Seeking operators to compare recommendations with their actual scheduling policy.</p></div></div>
          <div><span className="marketing-stage__dot next" /><div><strong>Production validation · Planned</strong><p>Future milestone, subject to successful pilot results.</p></div></div>
          <Link className="marketing-stage__link" to="/model-validation">View model progress and validation charts <span aria-hidden="true">↗</span></Link>
        </aside>
      </section>

      <section className="marketing-container marketing-section marketing-faq" id="faq">
        <div><p className="marketing-kicker">Frequently asked questions</p><h2>Good to know.</h2></div>
        <div className="marketing-faq__list">
          {questions.map(({ question, answer }) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </section>

      <section className="marketing-container marketing-section marketing-access" id="access">
        <div><p className="marketing-kicker">Product access</p><h2>Go beyond the overview.</h2><p>Explore the interactive product and research in the Helicyn workspace.</p></div>
        <Link className="marketing-button primary" to={workspace}>{user ? 'Open workspace' : 'Sign in or create an account'} <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
