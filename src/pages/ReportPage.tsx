import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Seo } from '@/components/common/Seo';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { enhanceStaticContent } from './_static/enhanceStaticContent';
import { isChinese } from '@/app/i18n/locale';
import { fetchProtectedReport } from '@/services/protectedReport';

export default function ReportPage() {
  const ref = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [retry, setRetry] = useState(0);
  const navigate = useNavigate();
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const controller = new AbortController();
    fetchProtectedReport('body', controller.signal)
      .then(response => response.text())
      .then(text => { if (!controller.signal.aborted) setHtml(text); })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Report unavailable.'); });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (!ref.current || !html) return;
    return enhanceStaticContent(ref.current, { navigate, reduce });
  }, [html, navigate, reduce]);

  async function download() {
    setDownloading(true); setDownloadError('');
    try {
      const response = await fetchProtectedReport('pdf');
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = 'helicyn-report.pdf';
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (err) { setDownloadError(err instanceof Error ? err.message : 'Download failed.'); }
    finally { setDownloading(false); }
  }

  return <div className="page page--report">
    <Seo title="Helicyn · Technical report" canonicalPath="/report" noindex openGraph={false} />
    <div className="wrap" id="download" style={{ paddingBlock: '2rem' }}>
      <button type="button" className="marketing-button primary" onClick={download} disabled={downloading}>{downloading ? 'Downloading…' : isChinese ? '下载英文 PDF ↓' : 'Download PDF ↓'}</button>
      {isChinese && <p lang="zh-CN">中文版报告已完成翻译，但暂未发布至工作区。以下为英文原版。</p>}
      {downloadError && <p role="alert">{downloadError}</p>}
    </div>
    {!html && !error && <div className="route-fallback" role="status" aria-live="polite"><span className="route-fallback__spinner" aria-hidden="true" /><span className="mono">Loading report…</span></div>}
    {error && <div className="notfound"><h1>Report unavailable</h1><p role="alert">{error}</p><button className="btn" onClick={() => { setError(''); setRetry(n => n + 1); }}>Try again</button></div>}
    {html && <div ref={ref} className="static-content report-static" dangerouslySetInnerHTML={{ __html: html }} />}
  </div>;
}
