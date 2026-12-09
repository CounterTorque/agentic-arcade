import type { Outcome, Rng } from '@arcade/sdk';

export type Level = 1 | 2 | 3;
export const TANK_TOP = 150;
export const TANK_BOTTOM = 660;
export const FALL_SPEED = 260; // px/s at speed 1
export const MOUTH_RADIUS = 26;
export const FISH_SPEED = 90; // px/s at speed 1
const FISH_COUNT = { 1: 3, 2: 5, 3: 7 } as const;
const SWITCH_TIMES = { 1: [] as number[], 2: [1700], 3: [1300, 2700] } as const;

export interface Fish {
  x: number;
  y: number;
  dir: 1 | -1;
  phase: number;
  size: number;
  hue: number;
}

export interface Pellet {
  x: number;
  y: number;
  eatenBy: number | null;
}

export interface State {
  level: Level;
  speed: number;
  elapsed: number;
  fish: Fish[];
  hungry: number;
  switchTimes: number[];
  pellet: Pellet | null;
  verdict: Outcome | null;
  verdictReason: 'fed' | 'wrong' | 'sank' | 'timeout' | '';
}

export function createState(level: Level, rng: Rng, speed: number): State {
  const count = FISH_COUNT[level];
  const fish: Fish[] = [];
  for (let i = 0; i < count; i++) {
    fish.push({
      x: 120 + (840 * (i + 0.5)) / count + rng.range(-30, 30),
      y: rng.range(TANK_TOP + 140, TANK_BOTTOM - 60),
      dir: rng.chance(0.5) ? 1 : -1,
      phase: rng.range(0, Math.PI * 2),
      size: rng.range(0.9, 1.15),
      hue: rng.int(0, 2),
    });
  }
  return {
    level, speed, elapsed: 0, fish,
    hungry: rng.int(0, count - 1),
    switchTimes: [...SWITCH_TIMES[level]],
    pellet: null, verdict: null, verdictReason: '',
  };
}

/** Horizontal bounce path across x in [60, 900]; y bobs gently. */
export function fishPosition(state: State, index: number, elapsed: number): { x: number; y: number } {
  const f = state.fish[index]!;
  const t = (elapsed * state.speed) / 1000;
  const span = 840;
  const raw = f.x - 60 + f.dir * FISH_SPEED * t;
  const m = ((raw % (2 * span)) + 2 * span) % (2 * span);
  const x = 60 + (m <= span ? m : 2 * span - m);
  const y = f.y + Math.sin(t * 1.6 + f.phase) * 18;
  return { x, y };
}

export function mouthOf(state: State, index: number, elapsed: number): { x: number; y: number } {
  const p = fishPosition(state, index, elapsed);
  const f = state.fish[index]!;
  const facing = fishFacing(state, index, elapsed);
  return { x: p.x + facing * 46 * f.size, y: p.y - 4 };
}

/** Direction the fish is currently moving (bounce-aware). */
export function fishFacing(state: State, index: number, elapsed: number): 1 | -1 {
  const a = fishPosition(state, index, elapsed).x;
  const b = fishPosition(state, index, elapsed + 16).x;
  return b >= a ? 1 : -1;
}

export function step(
  state: State,
  dt: number,
  rng: Rng,
  input: { x: number; y: number; pressed: boolean; inside: boolean },
): void {
  if (state.verdict) return;
  const scaledDt = dt * state.speed;
  state.elapsed += scaledDt;

  // Hungry fish switches at scheduled times to a different random fish.
  while (state.switchTimes.length && state.elapsed >= state.switchTimes[0]!) {
    state.switchTimes.shift();
    const others = state.fish.map((_, i) => i).filter((i) => i !== state.hungry);
    state.hungry = rng.pick(others);
  }

  if (!state.pellet && input.pressed && input.inside && input.y < TANK_TOP + 120) {
    state.pellet = { x: input.x, y: TANK_TOP + 20, eatenBy: null };
  }

  const pellet = state.pellet;
  if (pellet && pellet.eatenBy === null) {
    pellet.y += (FALL_SPEED * scaledDt) / 1000;
    for (let i = 0; i < state.fish.length; i++) {
      const m = mouthOf(state, i, state.elapsed);
      if (Math.hypot(pellet.x - m.x, pellet.y - m.y) <= MOUTH_RADIUS) {
        pellet.eatenBy = i;
        break;
      }
    }
    if (pellet.eatenBy !== null) {
      const fed = pellet.eatenBy === state.hungry;
      state.verdict = fed ? 'win' : 'lose';
      state.verdictReason = fed ? 'fed' : 'wrong';
    } else if (pellet.y >= TANK_BOTTOM) {
      state.verdict = 'lose';
      state.verdictReason = 'sank';
    }
  }
}
