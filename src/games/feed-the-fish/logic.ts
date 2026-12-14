import type { Outcome, Rng } from '@arcade/sdk';

export type Level = 1 | 2 | 3;
export type Reason = 'fed' | 'wrong' | 'floor' | 'timeout';

export const SURFACE_Y = 132;
export const FLOOR_Y = 646;
export const SINK_SPEED = 230;
export const FISH_COUNT = { 1: 3, 2: 5, 3: 7 } as const;
export const HUNGRY_RADIUS = 40;
export const OTHER_RADIUS = 30;
export const MOUTH_DX = 56;
export const MOUTH_DY = 4;
export const SWIM_LEFT = 90;
export const SWIM_RIGHT = 870;
export const DROP_MIN_X = 40;
export const DROP_MAX_X = 920;
const LANE_TOP = 230;
const LANE_BOTTOM = 560;
const SPEED_RANGE = { 1: [55, 95], 2: [65, 105], 3: [75, 115] } as const;
const SWITCH_RANGE: Record<Level, readonly (readonly [number, number])[]> = {
  1: [],
  2: [[900, 1500]],
  3: [[700, 1000], [1500, 1900]],
};
const SUBSTEP_MS = 8;

export interface Fish {
  color: number;
  y: number;
  startX: number;
  direction: 1 | -1;
  speed: number;
}

export interface Switch {
  at: number;
  to: number;
}

export interface Pellet {
  x: number;
  y: number;
}

export interface State {
  level: Level;
  speed: number;
  fish: Fish[];
  hungry: number;
  switches: Switch[];
  nextSwitch: number;
  lastSwitchAt: number;
  /** Game time in ms: real time multiplied by the host speed. */
  elapsed: number;
  pellet: Pellet | null;
  verdict: Outcome | null;
  reason: Reason | null;
  /** Index of the fish that ate the pellet, if any. */
  eater: number | null;
}

export interface StepInput {
  x: number;
  pressed: boolean;
  inside: boolean;
}

export function createState(level: Level, rng: Rng, speed: number): State {
  const count = FISH_COUNT[level];
  const lanes = Array.from({ length: count }, (_, i) => LANE_TOP + (i * (LANE_BOTTOM - LANE_TOP)) / (count - 1));
  for (let i = lanes.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [lanes[i], lanes[j]] = [lanes[j]!, lanes[i]!];
  }
  const [lo, hi] = SPEED_RANGE[level];
  const fish: Fish[] = lanes.map((y, i) => ({
    color: i % 4,
    y,
    startX: rng.range(SWIM_LEFT + 40, SWIM_RIGHT - 40),
    direction: rng.chance(0.5) ? 1 : -1,
    speed: rng.range(lo, hi),
  }));
  const hungry = rng.int(0, count - 1);
  const switches: Switch[] = [];
  let current = hungry;
  for (const [from, to] of SWITCH_RANGE[level]) {
    let next = rng.int(0, count - 2);
    if (next >= current) next++;
    switches.push({ at: rng.range(from, to), to: next });
    current = next;
  }
  return {
    level, speed, fish, hungry, switches, nextSwitch: 0, lastSwitchAt: -Infinity, elapsed: 0,
    pellet: null, verdict: null, reason: null, eater: null,
  };
}

/** Closed-form swim position: fish bounce between the tank walls. */
export function fishPose(fish: Fish, elapsed: number): { x: number; facing: 1 | -1 } {
  const width = SWIM_RIGHT - SWIM_LEFT;
  const travelled = fish.startX - SWIM_LEFT + fish.direction * fish.speed * (elapsed / 1000);
  const m = ((travelled % (2 * width)) + 2 * width) % (2 * width);
  const forward = m < width;
  return { x: SWIM_LEFT + (forward ? m : 2 * width - m), facing: (fish.direction * (forward ? 1 : -1)) as 1 | -1 };
}

export function mouthPosition(fish: Fish, elapsed: number): { x: number; y: number } {
  const { x, facing } = fishPose(fish, elapsed);
  return { x: x + facing * MOUTH_DX, y: fish.y + MOUTH_DY };
}

export function step(state: State, dt: number, input: StepInput): void {
  if (state.verdict) return;
  if (!state.pellet && input.pressed && input.inside) {
    state.pellet = { x: Math.min(DROP_MAX_X, Math.max(DROP_MIN_X, input.x)), y: SURFACE_Y };
  }
  let left = dt * state.speed;
  while (left > 1e-9 && !state.verdict) {
    const slice = Math.min(SUBSTEP_MS, left);
    left -= slice;
    state.elapsed += slice;
    while (state.nextSwitch < state.switches.length && state.switches[state.nextSwitch]!.at <= state.elapsed) {
      state.hungry = state.switches[state.nextSwitch]!.to;
      state.lastSwitchAt = state.elapsed;
      state.nextSwitch++;
    }
    const pellet = state.pellet;
    if (!pellet) continue;
    pellet.y += (SINK_SPEED * slice) / 1000;
    for (let i = 0; i < state.fish.length; i++) {
      const mouth = mouthPosition(state.fish[i]!, state.elapsed);
      const radius = i === state.hungry ? HUNGRY_RADIUS : OTHER_RADIUS;
      if (Math.hypot(pellet.x - mouth.x, pellet.y - mouth.y) <= radius) {
        state.eater = i;
        state.verdict = i === state.hungry ? 'win' : 'lose';
        state.reason = i === state.hungry ? 'fed' : 'wrong';
        return;
      }
    }
    if (pellet.y >= FLOOR_Y) {
      state.verdict = 'lose';
      state.reason = 'floor';
    }
  }
}
