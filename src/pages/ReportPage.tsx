import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { enhanceStaticContent } from './_static/enhanceStaticContent';
import { useLocale, type Locale } from '@/app/i18n/locale';
import { fetchProtectedReport } from '@/services/protectedReport';

export default function ReportPage() {
  const ref = useRef<HTMLDivElement>(null);
  const language = useLocale();
  const [report, setReport] = useState<{ language: Locale; html: string } | null>(null);
  const [failure, setFailure] = useState<{ language: Locale; message: string } | null>(null);
  const html = report?.language === language ? report.html : null;
  const error = failure?.language === language ? failure.message : '';
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [retry, setRetry] = useState(0);
  const navigate = useNavigate();
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    fetchProtectedReport('body', controller.signal, language)
      .then(response => response.text())
      .then(text => { if (!controller.signal.aborted) { setFailure(null); setReport({ language, html: text }); } })
      .catch(err => { if (!controller.signal.aborted) setFailure({ language, message: err instanceof Error ? err.message : 'Report unavailable.' }); });
    return () => controller.abort();
  }, [retry, language]);

  useEffect(() => {
    if (!ref.current || !html) return;
    return enhanceStaticContent(ref.current, { navigate, reduce });
  }, [html, navigate, reduce]);

  async function download() {
    setDownloading(true); setDownloadError('');
    try {
      const response = await fetchProtectedReport('pdf', undefined, language);
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = language === 'zh-CN' ? 'helicyn-report-zh-CN.pdf' : 'helicyn-report.pdf';
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (err) { setDownloadError(err instanceof Error ? err.message : 'Download failed.'); }
    finally { setDownloading(false); }
  }

  return <div className="page page--report">
    <Seo title="Helicyn · Technical report" canonicalPath="/report" noindex openGraph={false} />
    <div className="wrap report-toolbar" id="download">
      <button type="button" className="marketing-button primary" onClick={download} disabled={downloading}>{downloading ? 'Downloading…' : 'Download PDF ↓'}</button>
      {downloadError && <p role="alert">{downloadError}</p>}
    </div>
    {!html && !error && <div className="route-fallback" role="status" aria-live="polite"><span className="route-fallback__spinner" aria-hidden="true" /><span className="mono">Loading report…</span></div>}
    {error && <div className="notfound"><h1>Report unavailable</h1><p role="alert">{error}</p><button className="btn" onClick={() => { setFailure(null); setRetry(n => n + 1); }}>Try again</button></div>}
    {html && <div ref={ref} className="static-content report-static" dangerouslySetInnerHTML={{ __html: html }} />}
  </div>;
}
