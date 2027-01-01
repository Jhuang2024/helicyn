import { CARBON_BASE, CARBON_OFFSET, INFRA, INFRA_ORDER, SCENARIO_KEYS } from './engine/constants';
import type { InfraRegionId as Region, ScenarioKey } from './models/types';
import { forecast, type Family, type Hardware } from './axiom';

export type { Region, ScenarioKey };
export type Goal = 'cost' | 'carbon';
export type Scope = Region | 'all';
export type Metric = 'power' | 'cost' | 'load' | 'carbon';
interface Stream { family: Family; units: number; perHour: number; deadline: number }
export type Job = { id: string; name: string; home: Region } & (
  { flexible: true; stream: Stream } | { flexible: false; mw: number }
);
export interface Decision { job: string; to: Region; at: number; goal: Goal; undone?: number }
export interface Run { scenario: ScenarioKey; decisions: Decision[]; sizes?: Record<string, number> }

export const labels: Record<Region, string> = {
  'us-west': 'US West', 'us-central': 'US Central', 'us-east': 'US East', 'eu-west': 'EU West', apac: 'Asia Pacific',
};
// Each stream is a steady arrival rate of independent single-server tasks.
// Keep unsupported workloads pinned at their scenario draw, outside inference.
export const jobs: Job[] = [
  { id: 'WL-1', name: 'Batch ETL · A17', home: 'us-west', flexible: true,
    stream: { family: 'batch-etl-v1', units: 83, perHour: 8500, deadline: 4800 } },
  { id: 'WL-2', name: 'Matrix transform', home: 'eu-west', flexible: true,
    stream: { family: 'matrix-v1', units: 67, perHour: 4600, deadline: 3200 } },
  { id: 'WL-3', name: 'Vision Model Training', home: 'us-central', mw: 1.8, flexible: false },
  { id: 'WL-4', name: 'Matrix batch · APAC', home: 'apac', flexible: true,
    stream: { family: 'matrix-v1', units: 91, perHour: 6100, deadline: 3700 } },
  { id: 'WL-5', name: 'Archive ETL', home: 'us-west', flexible: true,
    stream: { family: 'batch-etl-v1', units: 107, perHour: 3600, deadline: 3500 } },
  { id: 'WL-6', name: 'Fine-tune Job 22', home: 'us-east', mw: 1.3, flexible: false },
  { id: 'WL-7', name: 'Data Pipeline ETL', home: 'eu-west', flexible: true,
    stream: { family: 'batch-etl-v1', units: 73, perHour: 3800, deadline: 4200 } },
  { id: 'WL-8', name: 'Real-time inference', home: 'us-east', mw: 1.2, flexible: false },
];

// IT capacity (MW), USD/MWh, PUE, server class and available 8-core/32 GB slots.
const sites: Record<Region, [number, number, number, Hardware, number]> = {
  'us-west': [8, 119, 1.24, 'fast-server', 15000],
  'us-central': [9, 62, 1.16, 'efficient-server', 12500],
  'us-east': [7, 94, 1.21, 'fast-server', 9500],
  'eu-west': [8, 88, 1.17, 'efficient-server', 16000],
  apac: [7, 131, 1.29, 'fast-server', 10500],
};
const ripple = 0.012;
export const ceiling = 90;
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export function site(scenario: ScenarioKey, id: Region) {
  const [capacity, rate, pue, hardware, slots] = sites[id];
  const cooling = scenario === 'cooling' && id === 'apac';
  return {
    id, hardware, slots, capacity, rate: scenario === 'power' && id === 'us-central' ? 205 : rate,
    pue: pue + (cooling ? 0.12 : 0),
    intensity: CARBON_BASE[scenario] + CARBON_OFFSET[id],
    blocked: cooling,
  };
}

export function placement(run: Run, job: Job, time: number) {
  return run.decisions.find(d => d.job === job.id && d.at <= time &&
    (d.undone === undefined || d.undone > time))?.to ?? job.home;
}

export function demand(run: Run, job: Job, id: Region) {
  if (!job.flexible) return { mw: job.mw, reserved: job.mw, slots: 0, prediction: null };
  const { family, perHour, units } = job.stream;
  const prediction = forecast(family, sites[id][3], run.sizes?.[job.id] ?? units);
  const slots = Math.ceil(perHour * prediction.upperRuntime / 3600);
  return { mw: perHour * prediction.energy / 1000,
    reserved: slots * prediction.upperPeak / 1e6, slots, prediction };
}

// Hold background demand constant as work sizes and placements change.
const original: Run = { scenario: 'normal', decisions: [] };
const baseline = new Map(INFRA_ORDER.map(id => [id, sum(jobs.filter(j => j.home === id)
  .map(j => demand(original, j, id).mw))]));

export function snapshot(run: Run, time: number) {
  const regions = INFRA_ORDER.map((id, i) => {
    const spec = site(run.scenario, id);
    const active = jobs.filter(job => placement(run, job, time) === id);
    const draws = active.map(job => demand(run, job, id));
    // Background demand is bounded, so a move that fits at its maximum stays feasible.
    const wave = 0.6 * Math.sin(time / 14 + i) + 0.28 * Math.sin(time / 5 + i * 2) +
      0.12 * Math.cos(time / 2.3 + i * 3);
    const background = spec.capacity * INFRA[run.scenario][id] / 100 - baseline.get(id)!;
    const base = background + sum(draws.map(d => d.mw));
    const upper = background + spec.capacity * ripple + sum(draws.map(d => d.reserved));
    const freeSlots = spec.slots - sum(draws.map(d => d.slots));
    const compute = base + spec.capacity * ripple * wave;
    const power = compute * spec.pue;
    return { ...spec, active, compute, power, cost: power * spec.rate, carbon: power * spec.intensity,
      load: compute * 100 / spec.capacity, upper, freeSlots };
  });
  return { regions, power: sum(regions.map(r => r.power)), cost: sum(regions.map(r => r.cost)),
    carbon: sum(regions.map(r => r.carbon)), load: 100 * sum(regions.map(r => r.compute)) / sum(regions.map(r => r.capacity)) };
}
export type Snapshot = ReturnType<typeof snapshot>;
export function scopeOf(frame: Snapshot, scope: Scope) {
  return scope === 'all' ? frame : frame.regions.find(r => r.id === scope)!;
}

export function compareSites(run: Run, frame: Snapshot, job: Job, goal: Goal) {
  if (!job.flexible || run.decisions.some(d => d.job === job.id && d.undone === undefined)) return [];
  const from = frame.regions.find(r => r.id === job.home)!;
  const source = demand(run, job, from.id).mw * from.pue;
  return frame.regions.map(to => {
    const draw = demand(run, job, to.id);
    const prediction = draw.prediction!;
    const destination = draw.mw * to.pue;
    const cost = source * from.rate - destination * to.rate;
    const carbon = source * from.intensity - destination * to.intensity;
    const score = goal === 'cost' ? cost : carbon;
    const reason = to.id === from.id ? 'Current site'
      : to.blocked ? 'Cooling limit'
      : prediction.upperRuntime > job.stream.deadline ? 'Deadline'
      : draw.slots > to.freeSlots ? 'Server capacity'
      : (to.upper + draw.reserved) * 100 > ceiling * to.capacity ? 'Peak power limit'
      : score <= 0.001 ? 'No saving' : null;
    return { from, to, job, cost, carbon, power: source - destination, score, reason, draw, prediction };
  });
}

export function proposal(run: Run, frame: Snapshot, job: Job, goal: Goal) {
  return compareSites(run, frame, job, goal).filter(option => !option.reason)
    .sort((a, b) => b.score - a.score || a.prediction.upperRuntime - b.prediction.upperRuntime)[0] ?? null;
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

export const storageKey = 'helicyn.routing.session.axiom15.v2';
export function restoreRun(raw: string | null, now: number): Run {
  const fresh: Run = { scenario: 'normal', decisions: [] };
  try {
    if (!raw || raw.length > 100000) return fresh;
    const saved = JSON.parse(raw) as Run;
    if (!SCENARIO_KEYS.includes(saved.scenario) || !Array.isArray(saved.decisions)) return fresh;
    let run: Run = { scenario: saved.scenario, decisions: [] };
    if (saved.sizes !== undefined) {
      if (!saved.sizes || typeof saved.sizes !== 'object' || Array.isArray(saved.sizes)) return fresh;
      for (const [key, size] of Object.entries(saved.sizes)) {
        if (!jobs.some(j => j.id === key && j.flexible) || !Number.isInteger(size) || size < 20 || size > 140) return fresh;
      }
      run.sizes = saved.sizes;
    }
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
