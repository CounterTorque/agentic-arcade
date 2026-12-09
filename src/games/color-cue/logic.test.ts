import { describe, expect, it } from 'vitest';
import { createRng } from '../../../tests/helpers/fake-host';
import {
  DECOY_MS,
  WAIT_MAX_MS,
  WAIT_MIN_MS,
  createState,
  decoyActive,
  expire,
  step,
  type ColorCueState,
} from './logic';

const FRAME_MS = 1000 / 60;
const difficulty = (speed = 1, level: 1 | 2 | 3 = 1) => ({ speed, level, round: 0 });

/** Advance at 60 fps until the cue is shown (or until `limit` frames pass). */
function runUntilCue(s: ColorCueState, limit = 1000): number {
  let frames = 0;
  while (s.phase === 'wait' && frames < limit) {
    step(s, FRAME_MS, false);
    frames++;
  }
  return frames;
}

describe('wait', () => {
  it('keeps the cue hidden until the seeded delay has passed', () => {
    const s = createState(difficulty(), createRng(3));
    expect(s.cueAtMs).toBeGreaterThanOrEqual(WAIT_MIN_MS);
    expect(s.cueAtMs).toBeLessThan(WAIT_MAX_MS);
    while (s.phase === 'wait') {
      expect(s.elapsedMs).toBeLessThan(s.cueAtMs);
      step(s, FRAME_MS, false);
    }
    expect(s.phase).toBe('cue');
    expect(s.cueShownAtMs).toBeGreaterThanOrEqual(s.cueAtMs);
    expect(s.cueShownAtMs).toBeLessThan(s.cueAtMs + FRAME_MS);
    expect(s.verdict).toBeNull();
  });

  it('gives the same delay for the same seed, scaled by speed', () => {
    const base = createState(difficulty(1), createRng(7));
    const fast = createState(difficulty(2.5), createRng(7));
    expect(fast.cueAtMs * 2.5).toBeCloseTo(base.cueAtMs, 6);
    expect(createState(difficulty(1), createRng(8)).cueAtMs).not.toBe(base.cueAtMs);
  });

  it('lands the cue well inside the round at every speed', () => {
    for (const speed of [1, 1.5, 2, 2.5]) {
      const limit = Math.max(2000, 5000 / speed);
      for (let seed = 1; seed <= 50; seed++) {
        const s = createState(difficulty(speed), createRng(seed));
        expect(s.cueAtMs, `speed ${speed} seed ${seed}`).toBeLessThan(limit - 900);
      }
    }
  });

  it('expires as missed when nobody taps, and never wins', () => {
    const s = createState(difficulty(), createRng(2));
    runUntilCue(s);
    for (let i = 0; i < 100; i++) step(s, FRAME_MS, false);
    expire(s);
    expect(s).toMatchObject({ verdict: 'missed', phase: 'done', reactionMs: null });
  });
});

describe('early tap', () => {
  it('loses at once when tapped during the wait, and ignores later input', () => {
    const s = createState(difficulty(), createRng(4));
    for (let i = 0; i < 10; i++) step(s, FRAME_MS, false);
    expect(s.phase).toBe('wait');
    step(s, FRAME_MS, true);
    expect(s).toMatchObject({ verdict: 'early', phase: 'done', reactionMs: null });
    step(s, FRAME_MS, true);
    expire(s);
    expect(s.verdict).toBe('early');
  });

  it('counts a tap in the same tick the cue appears as early', () => {
    const s = createState(difficulty(), createRng(5));
    while (s.elapsedMs + FRAME_MS < s.cueAtMs) step(s, FRAME_MS, false);
    step(s, FRAME_MS, true);
    expect(s.elapsedMs).toBeGreaterThanOrEqual(s.cueAtMs);
    expect(s.verdict).toBe('early');
  });

  it('counts a tap during a decoy flicker as early', () => {
    const s = createState(difficulty(1, 2), createRng(9));
    expect(s.decoysMs).toHaveLength(1);
    const decoyAt = s.decoysMs[0];
    while (!decoyActive(s)) step(s, FRAME_MS, false);
    expect(s.elapsedMs).toBeGreaterThanOrEqual(decoyAt);
    expect(s.elapsedMs).toBeLessThan(decoyAt + DECOY_MS);
    expect(s.phase).toBe('wait');
    step(s, FRAME_MS, true);
    expect(s.verdict).toBe('early');
  });

  it('adds decoys only from level 2, all before the cue', () => {
    expect(createState(difficulty(1, 1), createRng(1)).decoysMs).toEqual([]);
    for (let seed = 1; seed <= 20; seed++) {
      const s3 = createState(difficulty(1, 3), createRng(seed));
      expect(s3.decoysMs).toHaveLength(2);
      expect(s3.decoysMs[0]).toBeLessThanOrEqual(s3.decoysMs[1]);
      for (const d of s3.decoysMs) expect(d).toBeLessThan(s3.cueAtMs);
    }
  });
});

describe('success', () => {
  it('wins on a tap after the cue, with the reaction time since it appeared', () => {
    const s = createState(difficulty(), createRng(6));
    runUntilCue(s);
    expect(s.phase).toBe('cue');
    step(s, 100, false);
    step(s, 16, true);
    expect(s).toMatchObject({ verdict: 'win', phase: 'done', reactionMs: 116 });
  });

  it('ignores taps after the round is decided', () => {
    const s = createState(difficulty(), createRng(6));
    runUntilCue(s);
    step(s, 200, true);
    expect(s.verdict).toBe('win');
    const reaction = s.reactionMs;
    step(s, 200, true);
    expire(s);
    expect(s).toMatchObject({ verdict: 'win', reactionMs: reaction });
  });
});
