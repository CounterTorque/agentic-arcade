import { describe, expect, it } from 'vitest';
import { depth } from '../../../tests/helpers/depth';
import { createRng, makeGameEntry, runEntry } from '../../../tests/helpers/fake-host';
import game from './index';
import { createState } from './logic';
import { manifest } from './manifest';

const entry = makeGameEntry(manifest, game);
const FRAME_MS = 1000 / 60;

describe('color cue rounds', () => {
  it('wins on a tap once the cue shows, at every speed and level', async () => {
    for (const speed of [1, 2.5]) {
      for (const level of [1, 2, 3] as const) {
        for (let seed = 1; seed <= depth(2, 10); seed++) {
          let tapped = false;
          const result = await runEntry(entry, {
            seed,
            speed,
            level,
            script: (_frame, input, root) => {
              if (!tapped && root.dataset.cue === 'cue') {
                input.tap('action');
                tapped = true;
              }
            },
          });
          const cueAt = createState({ speed, level }, createRng(seed)).cueAtMs;
          const label = `speed ${speed}, level ${level}, seed ${seed}`;
          expect(result, label).toMatchObject({ kind: 'win', via: 'game' });
          // The tap lands within about one frame of the cue, not earlier and not at the timeout.
          expect(result.elapsedMs, label).toBeGreaterThanOrEqual(cueAt);
          expect(result.elapsedMs, label).toBeLessThan(cueAt + 3 * FRAME_MS);
        }
      }
    }
  });

  it('loses when tapping during the wait', async () => {
    for (const level of [1, 3] as const) {
      let playing = false;
      let tapped = false;
      const result = await runEntry(entry, {
        seed: 5,
        level,
        onPhase: (p) => {
          playing = p === 'play';
        },
        script: (_frame, input) => {
          if (playing && !tapped) {
            input.tap('action');
            tapped = true;
          }
        },
      });
      expect(result, `level ${level}`).toMatchObject({ kind: 'lose', via: 'game' });
      expect(result.elapsedMs).toBeLessThan(createState({ speed: 1, level }, createRng(5)).cueAtMs);
    }
  });

  it('loses on idle when the timer runs out, at the speed-scaled limit', async () => {
    const atSpeed1 = await runEntry(entry);
    expect(atSpeed1).toMatchObject({ kind: 'lose', via: 'game' });
    expect(atSpeed1.elapsedMs).toBeGreaterThanOrEqual(5000);
    expect(atSpeed1.elapsedMs).toBeLessThan(5000 + 2 * FRAME_MS);

    const atSpeed25 = await runEntry(entry, { speed: 2.5 });
    expect(atSpeed25).toMatchObject({ kind: 'lose', via: 'game' });
    expect(atSpeed25.elapsedMs).toBeGreaterThanOrEqual(2000);
    expect(atSpeed25.elapsedMs).toBeLessThan(2000 + 2 * FRAME_MS);
  });
});
