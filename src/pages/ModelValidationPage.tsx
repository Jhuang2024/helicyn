import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import predictionError from '@/assets/model-validation/01-Prediction-Error.png';
import predictedVsTest from '@/assets/model-validation/02-Predicted-vs-Test-Values.png';
import uncertaintyCoverage from '@/assets/model-validation/03-Uncertainty-Coverage.png';
import schedulingReplay from '@/assets/model-validation/04-Scheduling-Replay.png';
import '@/styles/marketing.css';
import '@/styles/model-validation.css';

const capabilities = [
  { title: 'Learn workload performance', copy: 'Extra Trees and ridge regression predict electricity consumption (kWh), completion time (minutes) and peak power (W) for supported hardware and workload configurations.' },
  { title: 'Recommend a placement', copy: 'Compare predicted electricity cost across eligible servers. Check available CPU and memory, deadlines and power headroom with calibrated upper estimates and configurable reserves.' },
  { title: 'Abstain when necessary', copy: 'Reject unsupported workload families or configurations outside learned ranges, and return no recommendation when no feasible server remains.' },
  { title: 'Replay competing jobs', copy: 'Simulate arrivals across a fleet, reserve and release resources, and compare cost-aware placement with alternative policies. This is not live scheduler integration.' },
];

const figures = [
  {
    src: predictionError,
    title: 'Prediction error on held-out configurations',
    alt: 'Mean absolute percentage error for Helicyn ML versus nearest historical profile: energy 5.53% versus 9.60%, completion time 4.90% versus 9.51%, peak power 3.28% versus 3.91%. Share within ten percent: 84.7%, 88.9% and 98.3%, respectively.',
    takeaway: 'The learned model reduced mean absolute percentage error on all three outcomes versus the nearest historical profile comparator. All 288 synthetic holdout rows were supported by the model guards.',
  },
  {
    src: predictedVsTest,
    title: 'Predictions versus synthetic test values',
    alt: 'Three scatter plots of predicted versus synthetic test energy, runtime and peak power. R squared is 0.961 for energy, 0.984 for runtime and 0.988 for peak power.',
    takeaway: 'Holdout predictions track the simulated outcomes across both server types. The plotted values are synthetic, not measurements from operating hardware.',
  },
  {
    src: uncertaintyCoverage,
    title: 'Calibrated upper estimates',
    alt: 'Coverage per outcome and hardware-workload pair. Overall energy 92.0%, runtime 95.8%, power 95.8%. Matrix computation on the fast server fell below the 90% target on all three outcomes, at 81.9%, 87.5% and 88.9%.',
    takeaway: 'The nominal target is 90% coverage per outcome. All three upper estimates held simultaneously on 86.8% of rows, and one hardware/workload pair missed the per-outcome target. These estimates are not guarantees.',
  },
  {
    src: schedulingReplay,
    title: 'Scheduling policy comparison',
    alt: 'Helicyn minimum-cost versus fastest-eligible policy across twelve synthetic jobs. On-time completions 10 versus 9, electricity cost per on-time job 2.09 versus 2.28 cents, mean queue time 3.5 versus 7.5 minutes, total electricity 1.046 versus 1.027 kWh.',
    takeaway: 'The cost-aware policy achieved 8.3% lower electricity cost per on-time job in this replay. Total electricity increased, and the completed job mix differs. This demonstrates the workflow, not guaranteed savings.',
  },
];

export default function ModelValidationPage() {
  return <div className="page marketing model-validation">
    <Seo title="Helicyn · Axiom 1.5 model validation" description="Public Axiom 1.5 synthetic validation results, prediction error, uncertainty calibration and scheduling replay." canonicalPath="/model-validation" ogType="article" twitterCard />
    <section className="marketing-container marketing-section marketing-workspace model-validation__hero">
      <Link className="model-validation__back" to="/">← Helicyn home</Link>
      <p className="marketing-kicker">Research update · December 29, 2026</p>
      <h1>From simulation to trained models.</h1>
      <p className="marketing-lead">Helicyn Axiom 1.5 predicts how much a workload will cost and how long it will take on different servers. It recommends a server that meets the operator’s requirements.</p>
      <div className="model-validation__notice"><strong>Evidence status: synthetic validation only.</strong> The training, calibration, holdout and replay data are synthetic. No real-hardware accuracy, GPU performance or customer savings have been established.</div>
      <dl className="model-validation__samples">
        <div><dt>Training observations</dt><dd>1,152</dd></div>
        <div><dt>Calibration observations</dt><dd>360</dd></div>
        <div><dt>Held-out observations</dt><dd>288</dd></div>
      </dl>
    </section>
    <section className="marketing-container marketing-section">
      <p className="marketing-kicker">Current capabilities</p>
      <h2>What Axiom 1.5 can do</h2>
      <div className="model-validation__capabilities">
        {capabilities.map(capability => <article key={capability.title}><h3>{capability.title}</h3><p>{capability.copy}</p></article>)}
      </div>
      <p className="model-validation__note">Axiom 1.5 PRO runs the same predictor in the control plane. It compares CPU batch and matrix tasks across five simulated data centers, checks deadlines and capacity, and ranks eligible sites by cost or emissions. The validation results below cover the original Axiom 1.5 model. <Link to="/control-plane">Open Axiom 1.5 PRO ↗</Link></p>
    </section>
    <section className="marketing-container marketing-section">
      <p className="marketing-kicker">Axiom 1.5 evaluation</p>
      <h2>Validation results</h2>
      <p className="model-validation__note">The three held-out mean absolute percentage errors below compare learned predictions with the same synthetic test outcomes. Lower is better.</p>
      <dl className="model-validation__metrics">
        <div><dt>Electricity consumption</dt><dd>5.53%</dd><span>Historical profile: 9.60%</span></div>
        <div><dt>Completion time</dt><dd>4.90%</dd><span>Historical profile: 9.51%</span></div>
        <div><dt>Peak power</dt><dd>3.28%</dd><span>Historical profile: 3.91%</span></div>
      </dl>
      <div className="model-validation__figures">
        {figures.map(figure => <figure key={figure.title}>
          <h3>{figure.title}</h3>
          <a href={figure.src} target="_blank" rel="noreferrer" aria-label={'Open full-size chart: ' + figure.title}>
            <img src={figure.src} alt={figure.alt} loading="lazy" decoding="async" />
          </a>
          <figcaption><p>{figure.takeaway}</p><a href={figure.src} target="_blank" rel="noreferrer">View full-size chart ↗</a></figcaption>
        </figure>)}
      </div>
      <p className="model-validation__note">Source: Helicyn Axiom 1.5 synthetic validation report and portable-model held-out inference, December 2026. The four figures retain their original values.</p>
    </section>
    <section className="marketing-container marketing-section">
      <p className="marketing-kicker">Next milestone</p>
      <h2>Validate on real hardware.</h2>
      <p className="marketing-lead">The next step is a controlled comparison on two different servers running an equivalent repeatable workload, using measured runtime, incremental electricity and peak power. We will compare against the operator's current scheduling policy, with no production access required for the initial evaluation.</p>
      <div className="marketing-actions">
        <Link className="marketing-button primary" to="/partners">Explore a pilot ↗</Link>
        <Link className="marketing-button secondary" to="/research">Access technical research (sign in)</Link>
      </div>
    </section>
  </div>;
}
