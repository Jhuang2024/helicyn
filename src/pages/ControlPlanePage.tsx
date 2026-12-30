import { Seo } from '@/components/common/Seo';
import { ControlPlaneShell } from '@/components/control-plane/shell/ControlPlaneShell';
import '@/styles/control-plane.css';

const CONTROL_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Helicyn Control Plane',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: 'https://helicyn.com/control-plane',
  description:
    "Explore simulated demand, compare workload placements and review their effect on power, cost and emissions.",
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'Helicyn', url: 'https://helicyn.com/' },
} as const;

export default function ControlPlanePage() {
  return (
    <div className="page cp-root">
      <Seo
        title="Helicyn Control Plane Demo | Data Center Optimization"
        description="Explore simulated demand, compare workload placements and review their effect on power, cost and emissions."
        noindex
        canonicalPath="/control-plane"
        ogType="website"
        twitterCard
        jsonLd={CONTROL_JSONLD}
      />
      <ControlPlaneShell />
    </div>
  );
}
