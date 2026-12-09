import { describe, expect, it } from 'vitest';
import { depth } from '../../../tests/helpers/depth';
import { createFakeHost, createRng, makeGameEntry, runEntry } from '../../../tests/helpers/fake-host';
import game from './index';
import { createState, FALL_SPEED, mouthOf, type State, step, TANK_TOP } from './logic';
import { manifest } from './manifest';

const entry = makeGameEntry(manifest, game);
const DT = 1000 / 60;

/** Would a pellet dropped now at `x` be eaten by the hungry fish? Runs on a clone. */
function wouldWin(state: State, x: number): boolean {
  const sim = structuredClone(state);
  const spare = createRng(0);
  step(sim, DT, spare, { x, y: 100, pressed: true, inside: true });
  for (let t = 0; t < 4000 && !sim.verdict; t += DT) step(sim, DT, spare, { x: 0, y: 0, pressed: false, inside: false });
  return sim.verdict === 'win';
}

describe('feed-the-fish rounds', () => {
  it('a bot that aims at the hungry mouth wins across levels, speeds and seeds', async () => {
    for (const level of [1, 2, 3] as const) {
      for (const speed of depth([1, 2.5], [1, 1.5, 2, 2.5])) {
        for (let seed = 1; seed <= depth(2, 8); seed++) {
          // Mirror the game's simulation with the same seed so the bot can aim.
          const rng = createRng(seed);
          const mirror = createState(level, rng, speed);
          let fired = false;
          const result = await runEntry(entry, { level, speed, seed, script: (_frame, input) => {
            if (fired) {
              step(mirror, DT, rng, { x: 0, y: 0, pressed: false, inside: true });
              input.setPointer(0, 0, false);
              return;
            }
            const hungry = mirror.hungry;
            const nextSwitch = mirror.switchTimes[0] ?? Infinity;
            // Lead time (in game ms) for the pellet to fall from the top to the mouth.
            let lead = 0;
            for (let k = 0; k < 3; k++) {
              const m = mouthOf(mirror, hungry, mirror.elapsed + lead);
              lead = ((m.y - (TANK_TOP + 20)) / FALL_SPEED) * 1000;
            }
            const aim = mouthOf(mirror, hungry, mirror.elapsed + lead);
            if (mirror.elapsed + lead + 50 < nextSwitch && wouldWin(mirror, aim.x)) {
              fired = true;
              step(mirror, DT, rng, { x: aim.x, y: 100, pressed: true, inside: true });
              input.setPointer(aim.x, 100, true);
            } else {
              step(mirror, DT, rng, { x: 0, y: 0, pressed: false, inside: false });
              input.setPointer(0, 0, false, false);
            }
          } });
          expect(result, `level ${level}, speed ${speed}, seed ${seed}`).toMatchObject({ kind: 'win', via: 'game' });
        }
      }
    }
  });

  it('loses on idle, on a sinking pellet, or on a keyboard action', async () => {
    expect(await runEntry(entry)).toMatchObject({ kind: 'lose', via: 'game' });
    expect(await runEntry(entry, { script: (frame, input) => {
      if (frame === 0) input.setPointer(120, 100, true);
    } })).toMatchObject({ kind: 'lose', via: 'game' });
    const result = await runEntry(entry, { script: (frame, input) => {
      if (frame === 0) input.tap('action');
    } });
    expect(result).toMatchObject({ kind: 'lose', via: 'game' });
    expect(result.elapsedMs).toBeGreaterThanOrEqual(4000);
    expect(result.elapsedMs).toBeLessThan(4020);
  });

  it('loses at timeout when a pellet is still in flight', async () => {
    const host = createFakeHost({ frameMs: 50 });
    try {
      const result = await runEntry(entry, { host, script: (frame, input) => {
        if (frame === 79) input.setPointer(480, 100, true);
      } });
      expect(result).toMatchObject({ kind: 'lose', via: 'game', elapsedMs: 4000 });
    } finally {
      host.dispose();
    }
  });
});
