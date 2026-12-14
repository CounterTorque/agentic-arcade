import { describe, expect, it } from 'vitest';
import { createRng } from '../../../tests/helpers/fake-host';
import {
  createState, FISH_COUNT, fishPose, FLOOR_Y, HUNGRY_RADIUS, mouthPosition, OTHER_RADIUS,
  SINK_SPEED, step, SURFACE_Y, SWIM_LEFT, SWIM_RIGHT, type State,
} from './logic';

const idle = { x: 0, pressed: false, inside: true };
const levels = [1, 2, 3] as const;

describe('feed-the-fish simulation', () => {
  it('uses 3, 5 and 7 fish on distinct lanes', () => {
    for (const level of levels) {
      const state = createState(level, createRng(4), 1);
      expect(state.fish).toHaveLength(FISH_COUNT[level]);
      expect(new Set(state.fish.map((fish) => fish.y)).size).toBe(FISH_COUNT[level]);
      expect(state.hungry).toBeGreaterThanOrEqual(0);
      expect(state.hungry).toBeLessThan(FISH_COUNT[level]);
    }
  });

  it('switches the hungry fish 0, 1 and 2 times', () => {
    for (const level of levels) {
      for (let seed = 1; seed <= 20; seed++) {
        const state = createState(level, createRng(seed), 1);
        expect(state.switches).toHaveLength(level - 1);
        let previous = state.hungry;
        for (const change of state.switches) {
          expect(change.to).not.toBe(previous);
          expect(change.to).toBeLessThan(FISH_COUNT[level]);
          previous = change.to;
        }
        const seen = new Set([state.hungry]);
        for (let i = 0; i < 400; i++) {
          step(state, 10, idle);
          seen.add(state.hungry);
        }
        expect(state.hungry).toBe(state.switches.at(-1)?.to ?? state.hungry);
        expect(seen.size).toBeGreaterThanOrEqual(level === 1 ? 1 : 2);
      }
    }
  });

  it('bounces fish inside the tank without teleporting', () => {
    const state = createState(3, createRng(2), 1);
    for (const fish of state.fish) {
      let last = fishPose(fish, 0);
      let turned = false;
      for (let t = 10; t <= 20000; t += 10) {
        const pose = fishPose(fish, t);
        expect(pose.x).toBeGreaterThanOrEqual(SWIM_LEFT);
        expect(pose.x).toBeLessThanOrEqual(SWIM_RIGHT);
        expect(Math.abs(pose.x - last.x)).toBeLessThan(fish.speed * 0.011 + 1e-6);
        if (pose.facing !== last.facing) turned = true;
        last = pose;
      }
      expect(turned).toBe(true);
    }
  });

  it('sinks the pellet at a speed-scaled rate and ignores later clicks', () => {
    for (const speed of [1, 2.5]) {
      const state = createState(1, createRng(1), speed);
      state.fish.forEach((fish) => { fish.y = 1000; });
      step(state, 100, { x: 300, pressed: true, inside: true });
      expect(state.pellet?.x).toBe(300);
      expect(state.pellet?.y).toBeCloseTo(SURFACE_Y + SINK_SPEED * 0.1 * speed, 5);
      step(state, 100, { x: 700, pressed: true, inside: true });
      expect(state.pellet?.x).toBe(300);
    }
  });

  it('ignores clicks outside the stage', () => {
    const state = createState(1, createRng(1), 1);
    step(state, 16, { x: 300, pressed: true, inside: false });
    expect(state.pellet).toBeNull();
  });

  it('loses when the pellet reaches the bottom', () => {
    const state = createState(1, createRng(1), 1);
    state.fish.forEach((fish) => { fish.y = 1000; });
    step(state, 16, { x: 300, pressed: true, inside: true });
    for (let i = 0; i < 400 && !state.verdict; i++) step(state, 16, idle);
    expect(state).toMatchObject({ verdict: 'lose', reason: 'floor' });
    expect(state.pellet?.y).toBeGreaterThanOrEqual(FLOOR_Y);
  });

  it('feeds the hungry fish and punishes the wrong one', () => {
    const fed = createState(1, createRng(3), 1);
    const mouth = mouthPosition(fed.fish[fed.hungry]!, 0);
    fed.pellet = { x: mouth.x, y: mouth.y - 3 };
    step(fed, 16, idle);
    expect(fed).toMatchObject({ verdict: 'win', reason: 'fed', eater: fed.hungry });

    const wrong = createState(1, createRng(3), 1);
    const other = (wrong.hungry + 1) % wrong.fish.length;
    const spot = mouthPosition(wrong.fish[other]!, 0);
    wrong.pellet = { x: spot.x, y: spot.y - 3 };
    step(wrong, 16, idle);
    expect(wrong).toMatchObject({ verdict: 'lose', reason: 'wrong', eater: other });
  });

  it('has a wider mouth for the hungry fish', () => {
    expect(HUNGRY_RADIUS).toBeGreaterThan(OTHER_RADIUS);
    const offset = (HUNGRY_RADIUS + OTHER_RADIUS) / 2;
    const probe = (who: 'hungry' | 'other'): State => {
      const state = createState(1, createRng(3), 1);
      const index = who === 'hungry' ? state.hungry : (state.hungry + 1) % state.fish.length;
      const mouth = mouthPosition(state.fish[index]!, 0);
      state.pellet = { x: mouth.x + offset, y: mouth.y - 1 };
      step(state, 0.001, idle);
      return state;
    };
    expect(probe('hungry').verdict).toBe('win');
    expect(probe('other').verdict).toBeNull();
  });
});
