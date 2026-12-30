import { CARBON_BASE, CARBON_OFFSET, INFRA, INFRA_ORDER, SCENARIO_KEYS } from './engine/constants';
import type { InfraRegionId as Region, ScenarioKey } from './models/types';
import { WORKLOAD_POOL } from './scenarios/workloads';

export type { Region, ScenarioKey };
export type Goal = 'cost' | 'carbon';
export type Scope = Region | 'all';
export type Metric = 'power' | 'cost' | 'load' | 'carbon';
export interface Job { id: string; name: string; home: Region; mw: number; flexible: boolean }
export interface Decision { job: string; to: Region; at: number; goal: Goal; undone?: number }
export interface Run { scenario: ScenarioKey; decisions: Decision[] }

export const labels: Record<Region, string> = {
  'us-west': 'US West', 'us-central': 'US Central', 'us-east': 'US East', 'eu-west': 'EU West', apac: 'Asia Pacific',
};
export const jobs: Job[] = WORKLOAD_POOL.map((row, i) => ({
  id: 'WL-' + (i + 1), name: row.name, home: row.region.toLowerCase() as Region,
  mw: parseFloat(row.power), flexible: row.prio === 'Flexible',
}));
jobs.push({ id: 'WL-8', name: 'Real-time inference', home: 'us-east', mw: 1.2, flexible: false });

// Illustrative IT capacity (MW), electricity price (USD/MWh) and facility overhead.
// One region vocabulary drives placement, telemetry and the operator's activity log.
const sites: Record<Region, [number, number, number]> = {
  'us-west': [8, 119, 1.24], 'us-central': [9, 62, 1.16], 'us-east': [7, 94, 1.21],
  'eu-west': [8, 88, 1.17], apac: [7, 131, 1.29],
};
const ripple = 0.012;
export const ceiling = 90;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export function site(scenario: ScenarioKey, id: Region) {
  const [capacity, rate, pue] = sites[id];
  const cooling = scenario === 'cooling' && id === 'apac';
  return {
    id, capacity, rate: scenario === 'power' && id === 'us-central' ? 205 : rate,
    pue: pue + (cooling ? 0.12 : 0),
    intensity: CARBON_BASE[scenario] + CARBON_OFFSET[id],
    blocked: cooling,
  };
}

export function placement(run: Run, job: Job, time: number) {
  return run.decisions.find(d => d.job === job.id && d.at <= time &&
    (d.undone === undefined || d.undone > time))?.to ?? job.home;
}

export function snapshot(run: Run, time: number) {
  const regions = INFRA_ORDER.map((id, i) => {
    const spec = site(run.scenario, id);
    const active = jobs.filter(job => placement(run, job, time) === id);
    const initial = sum(jobs.filter(j => j.home === id).map(j => j.mw));
    // Background demand is bounded, so a move that fits at its maximum stays feasible.
    const wave = 0.6 * Math.sin(time / 14 + i) + 0.28 * Math.sin(time / 5 + i * 2) +
      0.12 * Math.cos(time / 2.3 + i * 3);
    const base = spec.capacity * INFRA[run.scenario][id] / 100 - initial + sum(active.map(j => j.mw));
    const compute = base + spec.capacity * ripple * wave;
    const power = compute * spec.pue;
    return { ...spec, active, compute, power, cost: power * spec.rate, carbon: power * spec.intensity,
      load: compute * 100 / spec.capacity, upper: base + spec.capacity * ripple };
  });
  return { regions, power: sum(regions.map(r => r.power)), cost: sum(regions.map(r => r.cost)),
    carbon: sum(regions.map(r => r.carbon)), load: 100 * sum(regions.map(r => r.compute)) / sum(regions.map(r => r.capacity)) };
}
export type Snapshot = ReturnType<typeof snapshot>;
export function scopeOf(frame: Snapshot, scope: Scope) {
  return scope === 'all' ? frame : frame.regions.find(r => r.id === scope)!;
}

export function proposal(run: Run, frame: Snapshot, job: Job, goal: Goal) {
  if (!job.flexible || run.decisions.some(d => d.job === job.id && d.undone === undefined)) return null;
  const from = frame.regions.find(r => r.id === job.home)!;
  const options = frame.regions.flatMap(to => {
    if (to.id === from.id || to.blocked || (to.upper + job.mw) * 100 > ceiling * to.capacity) return [];
    const cost = job.mw * (from.pue * from.rate - to.pue * to.rate);
    const carbon = job.mw * (from.pue * from.intensity - to.pue * to.intensity);
    const power = job.mw * (from.pue - to.pue);
    return [{ from, to, job, cost, carbon, power, score: goal === 'cost' ? cost : carbon }];
  });
  return options.filter(option => option.score > 0.001).sort((a, b) => b.score - a.score)[0] ?? null;
}

// Recompute on commit. A stale preview cannot overwrite another decision or overfill a region.
export function decide(run: Run, decision: Decision): Run {
  const job = jobs.find(j => j.id === decision.job);
  if (!job?.flexible || run.decisions.some(d => d.job === decision.job && d.undone === undefined)) return run;
  const offer = proposal(run, snapshot(run, decision.at), job, decision.goal);
  if (!offer || (decision.to !== job.home && offer.to.id !== decision.to)) return run;
  return { ...run, decisions: [...run.decisions, decision] };
}

export function undo(run: Run, time: number): Run {
  const last = [...run.decisions].reverse().find(d => d.undone === undefined);
  if (!last) return run;
  return { ...run, decisions: run.decisions.map(d => d === last ? { ...d, undone: time } : d) };
}

export const storageKey = 'helicyn.routing.session.v1';
export function restoreRun(raw: string | null, now: number): Run {
  const fresh: Run = { scenario: 'normal', decisions: [] };
  try {
    if (!raw || raw.length > 100000) return fresh;
    const saved = JSON.parse(raw) as Run;
    if (!SCENARIO_KEYS.includes(saved.scenario) || !Array.isArray(saved.decisions)) return fresh;
    let run: Run = { scenario: saved.scenario, decisions: [] };
    // Replay in event order to validate the same gates as the interactive controls.
    const events = saved.decisions.flatMap((d, index) => {
      if (!d || !['cost', 'carbon'].includes(d.goal) || !Number.isSafeInteger(d.at) || d.at > now ||
          (d.undone !== undefined && (!Number.isSafeInteger(d.undone) || d.undone < d.at || d.undone > now))) {
        throw new Error('Unexpected decision');
      }
      return [{ index, at: d.at, reverse: false }, ...(d.undone === undefined ? [] : [{ index, at: d.undone, reverse: true }])];
    }).sort((a, b) => a.at - b.at);
    for (const event of events) {
      const d = saved.decisions[event.index]!;
      if (event.reverse) {
        if ([...run.decisions].reverse().find(item => item.undone === undefined)?.job !== d.job) return fresh;
        run = undo(run, event.at);
      } else {
        const next = decide(run, { job: d.job, at: d.at, to: d.to, goal: d.goal });
        if (next === run) return fresh;
        run = next;
      }
    }
    return run;
  } catch { return fresh; }
}
