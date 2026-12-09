import type { Difficulty, Rng } from '@arcade/sdk';

/** Seeded wait before the cue at speed 1.0, in ms. Divided by speed, so the cue arrives sooner when faster. */
export const WAIT_MIN_MS = 1400;
export const WAIT_MAX_MS = 2600;
/** How long a decoy flicker stays on screen. Decoys are not cues: tapping during one is still early. */
export const DECOY_MS = 140;

export type CuePhase = 'wait' | 'cue' | 'done';
export type Verdict = 'win' | 'early' | 'missed';

export interface ColorCueState {
  phase: CuePhase;
  /** Play time in ms since start(). */
  elapsedMs: number;
  /** Play time at which the cue appears. */
  cueAtMs: number;
  /** Play time at which the cue was first drawn (set when the cue appears). */
  cueShownAtMs: number;
  /** Play-time start of each decoy flicker, ascending. Empty at level 1. */
  decoysMs: number[];
  verdict: Verdict | null;
  /** Ms from cue to tap, set only on a win. */
  reactionMs: number | null;
}

/**
 * Builds a round. Draws the cue delay first, then one decoy per level above 1,
 * so a seed always gives the same timing at every speed.
 */
export function createState(difficulty: Pick<Difficulty, 'speed' | 'level'>, rng: Rng): ColorCueState {
  const cueAtMs = rng.range(WAIT_MIN_MS, WAIT_MAX_MS) / difficulty.speed;
  const decoysMs: number[] = [];
  for (let i = 1; i < difficulty.level; i++) {
    decoysMs.push(rng.range(0.15, 0.7) * cueAtMs);
  }
  decoysMs.sort((a, b) => a - b);
  return {
    phase: 'wait',
    elapsedMs: 0,
    cueAtMs,
    cueShownAtMs: 0,
    decoysMs,
    verdict: null,
    reactionMs: null,
  };
}

/** True while a decoy flicker is on screen during the wait. Never true once the cue has shown. */
export function decoyActive(s: ColorCueState): boolean {
  return s.phase === 'wait' && s.decoysMs.some((d) => s.elapsedMs >= d && s.elapsedMs < d + DECOY_MS);
}

function finish(s: ColorCueState, verdict: Verdict): void {
  s.verdict = verdict;
  s.phase = 'done';
}

/**
 * Advance one frame. `tapped` means the action was pressed since the last tick.
 * A tap in the same tick the cue appears counts as early, because the cue was not yet drawn.
 */
export function step(s: ColorCueState, dtMs: number, tapped: boolean): void {
  if (s.phase === 'done') return;
  s.elapsedMs += dtMs;
  if (s.phase === 'wait') {
    if (tapped) return finish(s, 'early');
    if (s.elapsedMs >= s.cueAtMs) {
      s.phase = 'cue';
      s.cueShownAtMs = s.elapsedMs;
    }
    return;
  }
  if (tapped) {
    s.reactionMs = Math.round(s.elapsedMs - s.cueShownAtMs);
    finish(s, 'win');
  }
}

/** The round timed out without a tap after the cue. */
export function expire(s: ColorCueState): void {
  if (s.phase !== 'done') finish(s, 'missed');
}
