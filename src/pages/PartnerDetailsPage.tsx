import { Seo } from '@/components/common/Seo';
import { StaticContent, extractMain } from './_static/StaticContent';
import rawPartners from '../../legacy/partners.html?raw';

const MAIN = extractMain(rawPartners);

export default function PartnerDetailsPage() {
  return <div className="page page--partners">
    <Seo title="Helicyn · Founding partner details" canonicalPath="/partner-details" noindex openGraph={false} />
    <StaticContent html={MAIN} />
  </div>;
}
