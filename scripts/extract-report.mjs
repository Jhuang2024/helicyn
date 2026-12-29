/** Prepare the authenticated report outside Vite's public directory. */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'legacy/report.html'), 'utf8');
const style = /<style>([\s\S]*?)<\/style>/i.exec(src);
const main = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(src);
if (!main) throw new Error('report main not found');
const body = main[1]
  .replace(/open\.## 7\. Comparative Analysis<\/p>/, 'open.</p>\n<h2 data-reveal id="comparative-analysis">7. Comparative Analysis</h2>')
  .replace(/href="helicyn-report\.pdf"\s+download/g, 'href="#download"')
  .replace(/<img\b(?=[^>]*src="data:image\/png)/g, '<img loading="lazy" decoding="async"');
mkdirSync(join(root, 'private-report'), { recursive: true });
writeFileSync(join(root, 'private-report/report-body.html'), (style ? '<style>' + style[1] + '</style>\n' : '') + body, 'utf8');
// Remove artifacts from previous versions when building a reused checkout.
rmSync(join(root, 'public/report-body.html'), { force: true });
rmSync(join(root, 'public/report-assets'), { force: true, recursive: true });
console.log('Prepared report HTML outside the public build directory.');
