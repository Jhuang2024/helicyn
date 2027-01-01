import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';

const tools = [
  { title: 'Model validation', copy: 'See how Axiom 1.5 predicts workload performance and selects a server in simulated tests.', to: '/model-validation', label: 'View latest results' },
  { title: 'Control plane', copy: 'Axiom 1.5 PRO compares five simulated data centers and shows how each move affects power, cost and emissions.', to: '/control-plane', label: 'Open control plane' },
  { title: 'Research & technical report', copy: 'Explore the coordination framework, methodology, findings and limitations. Read or download the full research paper.', to: '/research', label: 'Explore research' },
  { title: 'Release notes', copy: 'See product, research and engineering changes over time.', to: '/patch-notes', label: 'View updates' },
  { title: 'Partner portal', copy: 'Manage your founding partner application and account.', to: '/partner-portal', label: 'Open portal' },
];

export default function PlatformPage() {
  return <div className="page marketing">
    <Seo title="Helicyn · Workspace" canonicalPath="/platform" noindex openGraph={false} />
    <section className="marketing-container marketing-section marketing-workspace">
      <p className="marketing-kicker">Helicyn workspace</p>
      <h1>Product & research</h1>
      <p className="marketing-lead">Review Axiom 1.5 results, run multi-site comparisons with PRO and explore our research.</p>
      <div className="marketing-workspace-grid">
        {tools.map(item => <Link key={item.to} to={item.to} className="marketing-workspace-card">
          <h2>{item.title}</h2><p>{item.copy}</p><span>{item.label} ↗</span>
        </Link>)}
      </div>
    </section>
  </div>;
}
