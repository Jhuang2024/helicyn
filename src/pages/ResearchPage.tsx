import { Seo } from '@/components/common/Seo';
import { StaticContent, extractMain } from './_static/StaticContent';
import rawResearch from '../../legacy/research.html?raw';

const MAIN = extractMain(rawResearch).replace('href="helicyn-report.pdf" download', 'href="/report#download"');

export default function ResearchPage() {
  return (
    <div className="page page--research">
      <Seo
        title="Helicyn · Research & technical report"
        description="Read Helicyn's published thesis on machine learning as a coordination layer for AI data center energy: methodology, simulator results, and figures."
        noindex
        canonicalPath="/research"
        ogType="website"
      />
      <StaticContent html={MAIN} />
    </div>
  );
}
