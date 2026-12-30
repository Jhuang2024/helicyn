import { Seo } from '@/components/common/Seo';
import { StaticContent, extractMain } from './_static/StaticContent';
import rawTerms from '../../legacy/terms.html?raw';

const MAIN = extractMain(rawTerms);

export default function TermsPage() {
  return (
    <div className="page page--terms">
      <Seo
        title="Helicyn · Terms and Conditions"
        description="Terms for using Helicyn’s website and workspace, including model validation results, the Control Plane simulation and pilot applications."
        canonicalPath="/terms"
        ogType="website"
        noindex
      />
      <StaticContent html={MAIN} />
    </div>
  );
}
