import { describe, expect, it } from 'vitest';
import { depth } from '../../../tests/helpers/depth';
import { createFakeHost, createRng, makeGameEntry, runEntry } from '../../../tests/helpers/fake-host';
import game from './index';
import { createState, step, type Level } from './logic';
import { manifest } from './manifest';

const entry = makeGameEntry(manifest, game);
const FRAME_MS = 1000 / 60;

/** Brute-force bot: simulate every (frame, x) drop at the host's frame rate. */
function findDrop(level: Level, speed: number, seed: number, want: 'fed' | 'floor') {
  const base = createState(level, createRng(seed), speed);
  for (let frame = 2; frame < 140; frame += 2) {
    for (let x = 40; x <= 920; x += 8) {
      const state = structuredClone(base);
      for (let f = 0; f < 260 && !state.verdict && state.elapsed < 3900; f++) {
        step(state, FRAME_MS, { x, pressed: f === frame, inside: true });
      }
      if (state.reason === want) return { frame, x };
    }
  }
  return null;
}

const click = (plan: { frame: number; x: number }) => (frame: number, input: { setPointer(x: number, y: number, down: boolean): void }) => {
  if (frame === plan.frame) input.setPointer(plan.x, 300, true);
  if (frame === plan.frame + 1) input.setPointer(plan.x, 300, false);
};

describe('feed-the-fish rounds', () => {
  it('can be won at every level, speed and seed', async () => {
    for (const level of [1, 2, 3] as const) {
      for (const speed of depth([1, 2.5], [1, 1.5, 2, 2.5])) {
        for (let seed = 1; seed <= depth(3, 12); seed++) {
          const plan = findDrop(level, speed, seed, 'fed');
          expect(plan, `solvable: level ${level}, speed ${speed}, seed ${seed}`).not.toBeNull();
          const result = await runEntry(entry, { level, speed, seed, script: click(plan!) });
          expect(result, `level ${level}, speed ${speed}, seed ${seed}`).toMatchObject({ kind: 'win', via: 'game' });
        }
      }
    }
  });

  it('loses when the pellet sinks to the bottom', async () => {
    const plan = findDrop(1, 1, 5, 'floor');
    expect(plan).not.toBeNull();
    const result = await runEntry(entry, { seed: 5, script: click(plan!) });
    expect(result).toMatchObject({ kind: 'lose', via: 'game' });
  });

  it('loses when idle, running to the time limit', async () => {
    for (const level of [1, 2, 3] as const) {
      const result = await runEntry(entry, { level });
      expect(result).toMatchObject({ kind: 'lose', via: 'game' });
      expect(result.elapsedMs).toBeGreaterThanOrEqual(4000);
      expect(result.elapsedMs).toBeLessThan(4020);
    }
  });

  it('loses on a keyboard action', async () => {
    const result = await runEntry(entry, { script: (frame, input) => frame === 3 && input.tap('action') });
    expect(result).toMatchObject({ kind: 'lose', via: 'game' });
    expect(result.elapsedMs).toBeGreaterThanOrEqual(4000);
  });

  it('loses when a pellet is still sinking at timeout', async () => {
    const host = createFakeHost({ frameMs: 50 });
    try {
      const result = await runEntry(entry, { host, script: (frame, input) => {
        if (frame === 74) input.setPointer(480, 300, true);
      } });
      expect(result).toMatchObject({ kind: 'lose', via: 'game', elapsedMs: 4000 });
    } finally {
      host.dispose();
    }
  });
});
