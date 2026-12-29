import { Link } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';

const tools = [
  { title: 'Model validation', copy: 'Explore our trained V3 placement prototype, held-out prediction accuracy, uncertainty evaluation and scheduling replay.', to: '/model-validation', label: 'View latest results' },
  { title: 'Control plane', copy: 'Explore scenarios, simulated infrastructure, recommendations and operator decisions.', to: '/control-plane', label: 'Launch simulation' },
  { title: 'Technical overview', copy: 'See the full coordination architecture, system signals and product concept.', to: '/technical-overview', label: 'Explore architecture' },
  { title: 'Research', copy: 'Review methodology, assumptions, comparative findings and limitations.', to: '/research', label: 'View research' },
  { title: 'Technical report', copy: 'Read the full thesis, figures and evaluation, or download the PDF.', to: '/report', label: 'Read report' },
  { title: 'Release notes', copy: 'See product, research and engineering changes over time.', to: '/patch-notes', label: 'View updates' },
  { title: 'Founding partner details', copy: 'Review the proposed partner benefits, engagement stages, and pricing approach.', to: '/partner-details', label: 'View program details' },
  { title: 'Partner portal', copy: 'Manage your founding partner application and account.', to: '/partner-portal', label: 'Open portal' },
];

export default function PlatformPage() {
  return <div className="page marketing">
    <Seo title="Helicyn · Workspace" canonicalPath="/platform" noindex openGraph={false} />
    <section className="marketing-container marketing-section marketing-workspace">
      <p className="marketing-kicker">Helicyn workspace</p>
      <h1>Product & research</h1>
      <p className="marketing-lead">Explore the technical side of Helicyn. All simulations and research results are previews, not live production telemetry.</p>
      <div className="marketing-workspace-grid">
        {tools.map(item => <Link key={item.to} to={item.to} className="marketing-workspace-card">
          <h2>{item.title}</h2><p>{item.copy}</p><span>{item.label} ↗</span>
        </Link>)}
      </div>
    </section>
  </div>;
}
