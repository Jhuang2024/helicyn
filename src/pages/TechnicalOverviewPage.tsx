import { Seo } from '@/components/common/Seo';
import { StaticContent, extractMain } from './_static/StaticContent';
import { syncVersionStrings } from '@/app/version';
import rawHome from '../../legacy/index.html?raw';

const HOME_MAIN = syncVersionStrings(extractMain(rawHome));

export default function TechnicalOverviewPage() {
  return (
    <div className="page page--home">
      <Seo
        title="Helicyn · Technical overview"
        description="Helicyn is an AI coordination layer for data centers: routing GPU workloads across compute, power, cooling, and carbon-aware energy scheduling."
        canonicalPath="/technical-overview" noindex
        ogType="website"
        twitterCard
      />
      <StaticContent html={HOME_MAIN} />
    </div>
  );
}
