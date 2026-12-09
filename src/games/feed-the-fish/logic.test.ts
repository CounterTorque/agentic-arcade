import { describe, expect, it } from 'vitest';
import { createRng } from '../../../tests/helpers/fake-host';
import { createState, FALL_SPEED, fishPosition, mouthOf, step, TANK_BOTTOM, TANK_TOP } from './logic';

const idle = { x: 0, y: 0, pressed: false, inside: true };
const DT = 1000 / 60;

describe('feed-the-fish simulation', () => {
  it('creates the right number of fish per level, with one hungry fish', () => {
    for (const [level, count] of [[1, 3], [2, 5], [3, 7]] as const) {
      const state = createState(level, createRng(4), 1);
      expect(state.fish).toHaveLength(count);
      expect(state.hungry).toBeGreaterThanOrEqual(0);
      expect(state.hungry).toBeLessThan(count);
    }
  });

  it('switches the hungry fish on the scheduled times at levels 2 and 3', () => {
    const l1 = createState(1, createRng(2), 1);
    const l2 = createState(2, createRng(2), 1);
    const l3 = createState(3, createRng(2), 1);
    expect(l1.switchTimes).toEqual([]);
    expect(l2.switchTimes).toHaveLength(1);
    expect(l3.switchTimes).toHaveLength(2);
    const rng = createRng(9);
    const before = l2.hungry;
    while (l2.switchTimes.length) step(l2, DT, rng, idle);
    expect(l2.hungry).not.toBe(before);
  });

  it('keeps fish inside the tank over time', () => {
    const state = createState(3, createRng(7), 2.5);
    for (let i = 0; i < state.fish.length; i++) {
      for (let t = 0; t < 8000; t += 97) {
        const p = fishPosition(state, i, t);
        expect(p.x).toBeGreaterThanOrEqual(60);
        expect(p.x).toBeLessThanOrEqual(900);
      }
    }
  });

  it('wins when the pellet reaches the hungry fish mouth', () => {
    const state = createState(1, createRng(3), 1);
    const target = mouthOf(state, state.hungry, state.elapsed + 1);
    const lead = ((target.y - (TANK_TOP + 20)) / FALL_SPEED) * 1000;
    const arrival = mouthOf(state, state.hungry, state.elapsed + lead);
    step(state, DT, createRng(3), { x: arrival.x, y: 100, pressed: true, inside: true });
    for (let t = 0; t < 4000 && !state.verdict; t += DT) step(state, DT, createRng(3), idle);
    expect(state.verdict).toBe('win');
    expect(state.verdictReason).toBe('fed');
  });

  it('loses when the wrong fish eats or the pellet sinks', () => {
    const state = createState(2, createRng(5), 1);
    const wrong = (state.hungry + 1) % state.fish.length;
    const x = mouthOf(state, wrong, state.elapsed).x;
    step(state, DT, createRng(5), { x, y: 100, pressed: true, inside: true });
    for (let t = 0; t < 4000 && !state.verdict; t += DT) step(state, DT, createRng(5), idle);
    expect(state.verdict).toBe('lose');
    expect(['wrong', 'sank']).toContain(state.verdictReason);

    const sinking = createState(1, createRng(5), 1);
    step(sinking, DT, createRng(5), { x: 20, y: 100, pressed: true, inside: true });
    for (let t = 0; t < 4000 && !sinking.verdict; t += DT) step(sinking, DT, createRng(5), idle);
    expect(sinking.verdict).toBe('lose');
  });

  it('ignores clicks below the drop zone and later clicks once a pellet is out', () => {
    const state = createState(1, createRng(6), 1);
    step(state, DT, createRng(6), { x: 300, y: TANK_BOTTOM - 10, pressed: true, inside: true });
    expect(state.pellet).toBeNull();
    step(state, DT, createRng(6), { x: 300, y: 100, pressed: true, inside: true });
    const first = state.pellet;
    step(state, DT, createRng(6), { x: 500, y: 100, pressed: true, inside: true });
    expect(state.pellet).toBe(first);
    expect(first?.x).toBe(300);
    expect(TANK_BOTTOM).toBeGreaterThan(TANK_TOP);
  });
});
