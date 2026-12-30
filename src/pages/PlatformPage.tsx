import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';

const tools = [
  { title: 'Model validation', copy: 'See how Axiom 1.5 predicts workload performance and selects a server in simulated tests.', to: '/model-validation', label: 'View latest results' },
  { title: 'Control plane', copy: 'Move simulated workloads between regions and see how power, electricity costs and emissions change.', to: '/control-plane', label: 'Launch simulation' },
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
      <p className="marketing-lead">Explore our model results, simulate workload moves and read the research behind Helicyn. The workspace uses simulated data.</p>
      <div className="marketing-workspace-grid">
        {tools.map(item => <Link key={item.to} to={item.to} className="marketing-workspace-card">
          <h2>{item.title}</h2><p>{item.copy}</p><span>{item.label} ↗</span>
        </Link>)}
      </div>
    </section>
  </div>;
}
