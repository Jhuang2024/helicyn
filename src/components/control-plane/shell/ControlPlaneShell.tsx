import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SCENARIO_KEYS } from '@/simulation/engine/constants';
import { SCENARIO_META } from '@/simulation/scenarios/scenarios';
import {
  ceiling, compareSites, decide, demand, jobs, labels, placement, proposal, restoreRun, scopeOf, snapshot, storageKey, undo,
  type Decision, type Goal, type Job, type Metric, type Run, type ScenarioKey, type Scope, type Snapshot,
} from '@/simulation/routing';
import { Trend } from '../Trend';
import { translate } from '@/app/i18n/locale';

const seconds = () => Math.floor(Date.now() / 1000);
const clock = (t: number) => new Date(t * 1000).toISOString().slice(11, 19);
const number = (n: number, digits = 0) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const dollars = (n: number) => '$' + number(n, 2);
const metricNames: Record<Metric, string> = { power: 'Power demand', cost: 'Electricity cost', load: 'Compute load', carbon: 'Emissions' };
const formatMetric = (m: Metric, n: number) => ({
  power: number(n, 2) + ' MW', cost: '$' + number(n) + '/h', load: number(n, 1) + '%', carbon: number(n) + ' kg/h',
})[m];
const metricKeys: Metric[] = ['power', 'cost', 'load', 'carbon'];
const formatted = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((result, [key, value]) => result.replaceAll('__' + key + '__', translate(value)), translate(template));
const describe = (d: Decision, job: Job) => d.to === job.home
  ? formatted('Kept in __REGION__', { REGION: labels[job.home] }) : translate(labels[job.home]) + ' → ' + translate(labels[d.to]);
type Notice = string | { template: string; value: string };
const risk = (r: Snapshot['regions'][number]) => r.blocked ? 'Cooling limit' : r.load >= ceiling ? 'High load' : r.upper * 100 >= r.capacity * ceiling ? 'Near limit' : 'Available';

function readSession(): Run {
  try { return restoreRun(sessionStorage.getItem(storageKey), seconds()); }
  catch { return { scenario: 'normal', decisions: [] }; }
}

function useClock() {
  const [now, setNow] = useState(seconds);
  useEffect(() => {
    const update = () => setNow(seconds());
    let timer: number | undefined;
    function sync() {
      window.clearInterval(timer);
      if (!document.hidden) {
        update();
        timer = window.setInterval(update, 1000);
      }
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', sync); };
  }, []);
  return now;
}

function Impact({ label, value, unit }: { label: string; value: number; unit: 'currency' | 'MW' }) {
  const sign = value > 0 ? '−' : value < 0 ? '+' : '';
  return <div><span>{label}</span><b className={value > 0 ? 'ops-good' : value < 0 ? 'ops-warn' : ''}>
    {sign}{unit === 'currency' ? dollars(Math.abs(value)) : number(Math.abs(value), 2) + ' MW'}
  </b></div>;
}

function Review({ job, run, frame, goal, act, next, resize }: {
  resize: (job: Job, size: number) => void;
  job: Job | undefined; run: Run; frame: Snapshot; goal: Goal;
  act: (decision: Decision) => void; next: (() => void) | undefined;
}) {
  const [editing, setEditing] = useState(false);
  if (!job) return <section className="ops-panel ops-review"><h2>Placement review</h2><p>No workloads in this region.</p></section>;
  const choice = run.decisions.find(d => d.job === job.id && d.undone === undefined);
  const offer = proposal(run, frame, job, goal);
  const candidates = compareSites(run, frame, job, goal);
  const current = demand(run, job, choice?.to ?? job.home).prediction;
  const estimate = offer?.prediction ?? current;
  const units = job.flexible ? run.sizes?.[job.id] ?? job.stream.units : 0;
  return <section className="ops-panel ops-review" aria-label="Placement review">
    <div className="ops-heading"><h2>{offer ? 'Suggested move' : 'Placement review'}</h2><span className="ops-sub">{job.id}</span></div>
    <h3>{job.name}</h3>
    {job.flexible && estimate && <>
      <div className="ops-profile">
        <span>{formatted('__RATE__ tasks/h · __TIME__ min deadline', { RATE: number(job.stream.perHour), TIME: number(job.stream.deadline / 60, 1) })}</span>
        <form key={job.id + '-' + units} onSubmit={e => {
          e.preventDefault();
          const size = Number(new FormData(e.currentTarget).get('units'));
          if (Number.isInteger(size) && size >= 20 && size <= 140) { resize(job, size); setEditing(false); }
        }}>
          <label>Work units <input type="number" name="units" min="20" max="140" required defaultValue={units}
            onChange={e => setEditing(e.target.valueAsNumber !== units)} disabled={!!run.decisions.length} /></label>
          {!run.decisions.length && <button type="submit">Recalculate</button>}
        </form>
      </div>
      <h4 className="ops-estimate">{editing ? 'Recalculate to update this forecast' : offer ? 'Forecast per task at suggested site' : 'Forecast per task at current site'}</h4>
      <div className="ops-impact">
        <div><span>IT energy</span><b>{number(estimate.energy * 1000, 1)} Wh</b></div>
        <div><span>Runtime</span><b>{number(estimate.runtime / 60, 1)} min</b></div>
        <div><span>Peak power</span><b>{number(estimate.peak)} W</b></div>
      </div>
      {estimate.upperRuntime > job.stream.deadline && <p className="ops-warn">The current site may miss the deadline.</p>}
    </>}
    {offer ? <>
      <div className="ops-route"><div><small>Current</small><strong>{labels[job.home]}</strong></div>
        <span aria-hidden="true">→</span><div><small>Suggested</small><strong>{labels[offer.to.id]}</strong></div></div>
      <p>{goal === 'cost' ? 'This move gives the largest cost saving for this job.' : 'This move cuts the most emissions for this job.'} {formatted('Load in __REGION__ would rise from __FROM__% to __TO__%, within the __LIMIT__% limit.', { REGION: labels[offer.to.id], FROM: number(offer.to.load, 1), TO: number(offer.to.load + 100 * offer.draw.mw / offer.to.capacity, 1), LIMIT: String(ceiling) })}</p>
      <h4 className="ops-estimate">Estimated change across all regions</h4>
      <div className="ops-impact">
        <Impact unit="currency" label="Cost / hour" value={offer.cost} />
        <Impact unit="MW" label="Power" value={offer.power} />
        <div><span>CO₂e / hour</span><b className={offer.carbon > 0 ? 'ops-good' : 'ops-warn'}>{offer.carbon > 0 ? '−' : '+'}{number(Math.abs(offer.carbon), 1)} kg</b></div>
      </div>
      <div className="ops-actions">
        <button disabled={editing} className="ops-primary" onClick={() => act({ job: job.id, to: offer.to.id, at: seconds(), goal })}>Apply in simulation</button>
        <button disabled={editing} onClick={() => act({ job: job.id, to: job.home, at: seconds(), goal })}>Keep here</button>
      </div>
    </> : <>
      <p>{choice ? describe(choice, job) + ' · ' + clock(choice.at) + ' UTC' :
        !job.flexible ? formatted('This workload is pinned to __REGION__. Only flexible workloads can move.', { REGION: labels[job.home] }) :
        goal === 'cost' ? 'No site meets all limits at a lower cost.' : 'No site meets all limits with lower emissions.'}</p>
      {next && <button className="ops-primary" onClick={next}>Review next suggestion →</button>}
    </>}
    {!!candidates.length && <details className="ops-compare">
      <summary>Compare five data centers</summary>
      <p>Each row shows the server type, estimated hourly total and the first limit that rules out a move.</p>
      {candidates.map(c => <div key={c.to.id}>
        <span>{labels[c.to.id]}<small>{c.to.hardware === 'fast-server' ? 'Fast server' : 'Efficient server'}</small></span>
        <span>{goal === 'cost' ? dollars(c.draw.mw * c.to.pue * c.to.rate) + '/h'
          : number(c.draw.mw * c.to.pue * c.to.intensity, 1) + ' kg/h'}
          <small className={!c.reason ? 'ops-good' : ''}>{c.reason ?? (c.to === offer?.to ? 'Best option' : 'Eligible')}</small></span>
      </div>)}
      <p>Upper estimates for runtime and peak power determine the required server slots and power reserve.</p>
    </details>}
  </section>;
}

export function ControlPlaneShell() {
  const now = useClock();
  const review = useRef<HTMLDivElement>(null);
  function openReview(job: Job) {
    setFocus(job.id);
    setNotice('');
    review.current?.focus({ preventScroll: true });
    review.current?.scrollIntoView?.({ block: 'start' });
  }
  const [run, setRun] = useState<Run>(readSession);
  const [scope, setScope] = useState<Scope>('all');
  const [metric, setMetric] = useState<Metric>('power');
  const [focus, setFocus] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal>(() => {
    try { return sessionStorage.getItem(storageKey + '.goal') === 'carbon' ? 'carbon' : 'cost'; }
    catch { return 'cost'; }
  });
  const [notice, setNotice] = useState<Notice>('');
  const [pending, setPending] = useState<ScenarioKey | null>(null);
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(run));
      sessionStorage.setItem(storageKey + '.goal', goal);
    } catch { /* Private browsing can disable storage. */ }
  }, [run, goal]);

  const latest = run.decisions[run.decisions.length - 1];
  const time = Math.max(now, latest?.at ?? 0, ...run.decisions.map(d => d.undone ?? 0));
  const frame = snapshot(run, time);
  const base = snapshot({ ...run, decisions: [] }, time);
  const metrics = scopeOf(frame, scope);
  const original = scopeOf(base, scope);
  const active = run.decisions.filter(d => d.undone === undefined);
  const last = active[active.length - 1];
  const visible = jobs.filter(job => scope === 'all' || placement(run, job, time) === scope);
  const suggestions = visible.flatMap(job => {
    const offer = proposal(run, frame, job, goal);
    return offer ? [offer] : [];
  }).sort((a, b) => b.score - a.score);
  const selected = visible.find(job => job.id === focus) ?? suggestions[0]?.job ?? visible[0];
  const next = suggestions.find(offer => offer.job !== selected)?.job;
  const area = scope === 'all' ? 'All regions' : labels[scope];
  function filter(id: Scope) {
    setScope(id); setFocus(null); setNotice('');
  }
  function start(scenario: ScenarioKey) {
    setRun({ scenario, decisions: [] });
    filter('all'); setPending(null);
  }
  function act(decision: Decision) {
    const updated = decide(run, decision);
    if (updated === run) { setNotice('The placement changed. Review the current suggestion.'); return; }
    const job = jobs.find(j => j.id === decision.job)!;
    setRun(updated);
    setFocus(job.id);
    if (scope !== 'all') setScope(decision.to);
    const before = snapshot(run, decision.at);
    const after = snapshot(updated, decision.at);
    const saving = decision.goal === 'cost'
      ? dollars(before.cost - after.cost) + ' per hour'
      : number(before.carbon - after.carbon, 1) + ' kg CO₂e per hour';
    setNotice(decision.to === job.home ? 'Placement unchanged.' : { template: 'Estimated fleet savings of __VALUE__.', value: saving });
  }
  function revert() {
    if (!last) return;
    const job = jobs.find(j => j.id === last.job)!;
    setRun(undo(run, seconds())); setScope('all'); setFocus(job.id);
    setNotice({ template: 'Undid the last decision for __VALUE__.', value: job.name });
  }

  return <div className="ops">
    <header className="ops-top">
      <div>
        <Link to="/platform" className="ops-back">← Workspace</Link>
        <h1>Control plane</h1>
        <div className="ops-source"><i aria-hidden="true" /> <strong>Axiom 1.5 PRO</strong> <span>Simulated sites · 1 s updates</span> <time>{clock(time)} UTC</time></div>
      </div>
      <div className="ops-tools">
        <label>Scenario<select aria-label="Operating scenario" value={run.scenario} onChange={e => {
          const value = e.target.value as ScenarioKey;
          if (run.decisions.length || run.sizes) setPending(value); else start(value);
        }}>{SCENARIO_KEYS.map(key => <option value={key} key={key}>{SCENARIO_META[key].name}</option>)}</select></label>
        <label>Optimize for<select value={goal} onChange={e => { setGoal(e.target.value as Goal); setFocus(null); setNotice(''); }}>
          <option value="cost">Lower cost</option><option value="carbon">Lower emissions</option>
        </select></label>
        <button disabled={!run.decisions.length && !run.sizes} onClick={() => setPending(run.scenario)}>Reset</button>
      </div>
    </header>
    {pending && <div className="ops-confirm" role="alert">
      <span>{pending === run.scenario ? 'Reset work sizes and clear all decisions?' : formatted('Switch to __SCENARIO__ and reset work sizes and decisions?', { SCENARIO: SCENARIO_META[pending].name })}</span>
      <button className="ops-primary" onClick={() => start(pending)}>Confirm</button>
      <button onClick={() => setPending(null)}>Cancel</button>
    </div>}

    <div className="ops-scope"><strong>{area}</strong>
      {scope !== 'all' && <button className="ops-link" onClick={() => filter('all')}>Show all regions ×</button>}
      <span>{visible.length} {visible.length === 1 ? 'workload' : 'workloads'} · {suggestions[0]
        ? <button className="ops-link" onClick={() => openReview(suggestions[0]!.job)}>
          {suggestions.length} {suggestions.length === 1 ? 'suggestion' : 'suggestions'} ↓
        </button> : 'No suggestions'}</span>
    </div>
    <div className="ops-stats" role="group" aria-label="Chart metric">
      {metricKeys.map(key => {
        const delta = metrics[key] - original[key];
        return <button key={key} aria-pressed={key === metric} onClick={() => setMetric(key)}>
          <span>{metricNames[key]}<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15">
            <path d="M1 2v12h14M3 10l4-4 3 3 5-6" stroke="currentColor" fill="none" strokeWidth="1.4" />
          </svg></span>
          <strong>{formatMetric(key, metrics[key])}</strong>
          <small>{Math.abs(delta) < 0.0001 ? ({
            power: 'Includes cooling', load: 'Of compute capacity', cost: 'At current rates', carbon: 'CO₂ equivalent',
          })[key] : (delta > 0 ? '+' : '−') + (key === 'load' ? number(Math.abs(delta), 1) + ' pts' : formatMetric(key, Math.abs(delta))) + ' ' + translate('vs. original')}</small>
        </button>;
      })}
    </div>
    <div className="ops-grid">
      <Trend run={run} scope={scope} metric={metric} now={time} />
      <section className="ops-panel ops-regions" aria-label="Region filter">
        <div className="ops-heading"><h2>Regional load</h2><button className="ops-link" aria-pressed={scope === 'all'} onClick={() => filter('all')}>All regions</button></div>
        {frame.regions.map(r => <button className="ops-region" key={r.id} aria-pressed={scope === r.id}
          onClick={() => filter(scope === r.id ? 'all' : r.id)}>
          <span>{labels[r.id]}</span><span className="ops-track" aria-hidden="true"><i style={{ width: r.load + '%' }} /></span>
          <strong>{number(r.load)}%</strong><small className={r.blocked || r.load >= ceiling ? 'ops-warn' : ''}>{risk(r)}</small>
        </button>)}
      </section>
      <section className="ops-panel ops-work" aria-label="Workloads">
        <div className="ops-heading"><h2>Workloads</h2><span className="ops-sub">{area}</span></div>
        <div className="ops-row ops-columns" aria-hidden="true"><span>Name</span><span>Region</span><span>IT power</span><span>Placement</span></div>
        {visible.map(job => {
          const decision = active.find(d => d.job === job.id);
          const suggested = suggestions.some(o => o.job === job);
          const status = decision ? decision.to === job.home ? 'Kept' : 'Moved' : !job.flexible ? 'Pinned' : suggested ? 'Review' : 'Stay';
          return <button className="ops-row" key={job.id} aria-pressed={selected === job}
            onClick={() => {
              if (window.matchMedia?.('(max-width: 900px)').matches) openReview(job);
              else { setFocus(job.id); setNotice(''); }
            }}>
            <span>{job.name}</span><span>{labels[placement(run, job, time)]}</span><span>{demand(run, job, placement(run, job, time)).mw.toFixed(2)} MW</span>
            <span className={suggested ? 'ops-good' : ''}>{status}</span>
          </button>;
        })}
        {!visible.length && <p>No active jobs here. <button className="ops-link" onClick={() => filter('all')}>See all workloads</button></p>}
      </section>
      <div className="ops-right" ref={review} tabIndex={-1}>
        <Review key={selected && [selected.id, run.scenario, run.sizes?.[selected.id], run.decisions.length].join('/')} job={selected} frame={frame} run={run} goal={goal} act={act}
          resize={(job, size) => {
            if (run.decisions.length) return;
            setRun({ ...run, sizes: { ...run.sizes, [job.id]: size } });
            setFocus(job.id);
            setNotice('Forecast updated.');
          }}
          next={next ? () => { setFocus(next.id); setNotice(''); } : undefined} />
        <div className="ops-feedback" role="status">{typeof notice === 'string' ? notice : formatted(notice.template, { VALUE: notice.value })}</div>
        <section className="ops-panel ops-log">
          <div className="ops-heading"><h2>Activity</h2>{last && <button className="ops-link" onClick={revert}>Undo last decision</button>}</div>
          {!run.decisions.length && <p>Review a workload and apply a move to see its impact here.</p>}
          <ol>{[...run.decisions].reverse().map((d, index) => {
            const job = jobs.find(j => j.id === d.job)!;
            return <li key={run.decisions.length - index}>
              <div><strong>{job.name}</strong><span>{describe(d, job)}{d.undone !== undefined ? ' · Undone' : ''}</span></div>
              <time>{clock(d.at)}</time>
            </li>;
          })}</ol>
        </section>
      </div>
    </div>
    <details className="ops-method"><summary>How Axiom 1.5 PRO works</summary>
      <p>Axiom 1.5 predicts energy, runtime and peak power for each CPU task on two server types. Each task uses 8 cores and 32 GB of RAM. Change the work size from 20 to 140 units before the first decision. Reset to edit sizes again.</p>
      <p>PRO compares five simulated data centers. It converts energy per task and tasks per hour into average IT power, then includes cooling overhead, local electricity prices and grid emissions. Pinned workloads use fixed power estimates.</p>
      <p>PRO reserves capacity for concurrent tasks using upper runtime and peak estimates. It excludes destinations with a cooling restriction, too few server slots, a missed deadline or less than 10% power headroom under peak demand.</p>
      <p>The chart compares the current and original placements over two minutes with the same simulated background demand. Moves are immediate and exclude transfer costs. Decisions stay in this tab and never change physical equipment. <Link to="/model-validation">See Axiom 1.5 model validation ↗</Link></p>
    </details>
  </div>;
}
