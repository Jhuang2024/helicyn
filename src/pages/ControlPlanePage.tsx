import { Seo } from '@/components/common/Seo';
import { ControlPlaneShell } from '@/components/control-plane/shell/ControlPlaneShell';
import '@/styles/control-plane.css';

const CONTROL_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Helicyn Control Plane · Axiom 1.5 PRO',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  url: 'https://helicyn.com/control-plane',
  description:
    "Use Axiom 1.5 PRO to compare workload placement, power, cost and emissions across five simulated data centers.",
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: 'Helicyn', url: 'https://helicyn.com/' },
} as const;

export default function ControlPlanePage() {
  return (
    <div className="page cp-root">
      <Seo
        title="Axiom 1.5 PRO | Helicyn Control Plane"
        description="Use Axiom 1.5 PRO to compare workload placement, power, cost and emissions across five simulated data centers."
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
