import { describe, expect, it } from 'vitest';
import { SCENARIO_KEYS } from './engine/constants';
import { ceiling, compareSites, decide, jobs, placement, proposal, restoreRun, snapshot, undo, type Run } from './routing';

import { forecast } from './axiom';

describe('Control Plane placements', () => {
  it('matches the portable Axiom 1.5 checkpoint and rejects unsupported sizes', () => {
    const batch = forecast('batch-etl-v1', 'efficient-server', 83);
    expect(batch.energy).toBeCloseTo(0.097079949413, 10);
    expect(batch.upperRuntime).toBeCloseTo(3335.47434152, 7);
    expect(batch.peak).toBeCloseTo(168.84352887, 7);
    expect(forecast('matrix-v1', 'fast-server', 83).upperPeak).toBeCloseTo(392.03126962, 7);
    expect(() => forecast('matrix-v1', 'efficient-server', 141)).toThrow();
  });

  it('recalculates eligibility and persists the input with the run', () => {
    const run: Run = { scenario: 'normal', decisions: [], sizes: { 'WL-1': 140 } };
    const options = compareSites(run, snapshot(run, 0), jobs[0]!, 'cost');
    expect(options).toHaveLength(5);
    expect(options.find(o => o.to.id === 'us-central')?.reason).toBe('Deadline');
    expect(restoreRun(JSON.stringify(run), 100)).toEqual(run);
    expect(restoreRun(JSON.stringify({ ...run, sizes: { 'WL-1': 999 } }), 100).sizes).toBeUndefined();
  });

  it.each(SCENARIO_KEYS)('keeps previews and actual changes consistent for %s', scenario => {
    for (const goal of ['cost', 'carbon'] as const) {
      let run: Run = { scenario, decisions: [] };
      for (const job of jobs) {
        const at = 100 + run.decisions.length;
        const before = snapshot(run, at);
        const offer = proposal(run, before, job, goal);
        if (!job.flexible) expect(offer).toBeNull();
        if (!offer) continue;
        expect(offer.to.blocked).toBe(false);
        expect((offer.to.upper + offer.draw.reserved) * 100 / offer.to.capacity).toBeLessThanOrEqual(ceiling);
        const decision = { at, job: job.id, to: offer.to.id, goal };
        const next = decide(run, decision);
        const after = snapshot(next, at);
        expect(placement(next, job, at)).toBe(offer.to.id);
        expect(placement(next, job, at - 1)).toBe(job.home);
        for (const metric of ['cost', 'carbon', 'power'] as const) {
          expect(before[metric] - after[metric]).toBeCloseTo(offer[metric], 8);
        }
        expect(offer.draw.slots).toBeLessThanOrEqual(offer.to.freeSlots);
        expect(decide(next, decision)).toBe(next);
        expect(snapshot(undo(next, at), at)).toEqual(before);
        run = next;
      }
      expect(restoreRun(JSON.stringify(run), 200)).toEqual(run);
    }
  });

  it('rejects unsuitable destinations, pinned work and corrupted sessions', () => {
    const run: Run = { scenario: 'normal', decisions: [] };
    const at = 100;
    const move = { at, goal: 'cost', job: jobs[0]!.id, to: 'apac' } as const;
    expect(decide(run, move)).toBe(run);
    expect(decide(run, { ...move, job: jobs.find(job => !job.flexible)!.id })).toBe(run);
    expect(restoreRun('broken', at)).toEqual(run);
    expect(restoreRun(JSON.stringify({ scenario: 'cooling', decisions: [move] }), at)).toEqual(run);
  });
});
