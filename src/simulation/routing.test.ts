import { describe, expect, it } from 'vitest';
import { SCENARIO_KEYS } from './engine/constants';
import { ceiling, decide, jobs, placement, proposal, restoreRun, snapshot, undo, type Run } from './routing';

describe('Control Plane placements', () => {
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
        expect((offer.to.upper + job.mw) * 100 / offer.to.capacity).toBeLessThanOrEqual(ceiling);
        const decision = { at, job: job.id, to: offer.to.id, goal };
        const next = decide(run, decision);
        const after = snapshot(next, at);
        expect(placement(next, job, at)).toBe(offer.to.id);
        expect(placement(next, job, at - 1)).toBe(job.home);
        for (const metric of ['cost', 'carbon', 'power'] as const) {
          expect(before[metric] - after[metric]).toBeCloseTo(offer[metric], 8);
        }
        expect(after.load).toBeCloseTo(before.load, 8);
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
