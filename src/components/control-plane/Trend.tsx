import { useId, useMemo, useState } from 'react';
import { scopeOf, snapshot, type Metric, type Run, type Scope } from '@/simulation/routing';

const units = { power: 'MW', cost: '$/h', carbon: 'kg CO₂e/h', load: '%' };
const titles = { power: 'Power demand', cost: 'Electricity cost', carbon: 'Emissions', load: 'Compute load' };
const duration = 120;

export function Trend({ run, scope, metric, now }: { run: Run; scope: Scope; metric: Metric; now: number }) {
  const id = useId().replace(/:/g, '');
  const [cursor, setCursor] = useState<number | null>(null);
  const points = useMemo(() => {
    const original = { scenario: run.scenario, decisions: [] };
    return Array.from({ length: duration + 1 }, (_, i) => {
      const t = now - duration + i;
      const current = scopeOf(snapshot(run, t), scope)[metric];
      return { current, original: run.decisions.length ? scopeOf(snapshot(original, t), scope)[metric] : current };
    });
  }, [now, run, scope, metric]);
  const values = points.flatMap(p => [p.current, p.original]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max((max - min) * 0.18, max * 0.002);
  const low = Math.max(min - pad, 0);
  const high = max + pad;
  const y = (value: number) => 160 * (high - value) / (high - low);
  const path = (key: 'current' | 'original') => points.map((p, i) => (i ? 'L' : 'M') + i * 5 + ',' + y(p[key]).toFixed(2)).join(' ');
  const showOriginal = points.some(p => Math.abs(p.current - p.original) > 0.0001);
  const digits = metric === 'power' ? 2 : metric === 'load' || high - low < 5 ? 1 : 0;
  const format = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits });
  const current = points[cursor ?? duration]!.current;
  return <section className="ops-panel ops-trend" aria-label={titles[metric] + ' history'}>
    <div className="ops-heading"><h2>{titles[metric]} <small>{units[metric]}</small></h2>
      <span className="ops-sub">{cursor === null ? 'Last 2 minutes' : (duration - cursor) + 's ago · ' + format(current) + ' ' + units[metric]}</span>
    </div>
    <div className="ops-legend"><span>Current plan</span>{showOriginal && <span>Original placement</span>}</div>
    <div className="ops-graph">
      <div className="ops-axis">{[high, (low + high) / 2, low].map(n => <span key={n}>{format(n)}</span>)}</div>
      <div className="ops-plot" onPointerLeave={() => setCursor(null)} onPointerMove={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCursor(Math.max(0, Math.min(duration, Math.round((e.clientX - rect.left) * duration / rect.width))));
      }}>
        <svg role="img" aria-label={titles[metric] + ' from ' + format(points[0]!.current) + ' to ' + format(points[duration]!.current) + ' ' + units[metric]}
          viewBox="0 0 600 160" preserveAspectRatio="none">
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity=".24" /><stop offset="100%" stopColor="currentColor" stopOpacity=".01" />
          </linearGradient></defs>
          {[0, 40, 80, 120, 160].map(v => <path key={v} d={'M0 ' + v + 'H600'} stroke="var(--ops-line)" strokeDasharray="3 4" />)}
          <path d={path('current') + 'L600 160H0Z'} fill={'url(#' + id + ')'} />
          {showOriginal && <path d={path('original')} fill="none" stroke="var(--ops-muted)" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />}
          <path d={path('current')} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          {cursor !== null && <path d={'M' + cursor * 5 + ' 0V160'} stroke="currentColor" opacity=".6" />}
        </svg>
        <i style={{ top: y(current) / 1.6 + '%', left: (cursor ?? duration) / 1.2 + '%' }} />
        <div className="ops-ticks"><span>2 min ago</span><span>1 min ago</span><span>Now</span></div>
      </div>
    </div>
  </section>;
}
