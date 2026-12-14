import { defineGame } from '@arcade/sdk';
import feederUrl from './assets/feeder.svg';
import blueOpenUrl from './assets/fish-blue-open.svg';
import blueUrl from './assets/fish-blue.svg';
import greenOpenUrl from './assets/fish-green-open.svg';
import greenUrl from './assets/fish-green.svg';
import orangeOpenUrl from './assets/fish-orange-open.svg';
import orangeUrl from './assets/fish-orange.svg';
import pinkOpenUrl from './assets/fish-pink-open.svg';
import pinkUrl from './assets/fish-pink.svg';
import pelletUrl from './assets/pellet.svg';
import tankUrl from './assets/tank.svg';
import { createState, step } from './logic';
import { draw, type Art } from './render';

export default defineGame({
  contractVersion: 1,

  async preload({ loadImage }): Promise<Art> {
    const [tank, pellet, feeder, ...fish] = await Promise.all([
      loadImage(tankUrl),
      loadImage(pelletUrl),
      loadImage(feederUrl),
      loadImage(orangeUrl), loadImage(orangeOpenUrl),
      loadImage(blueUrl), loadImage(blueOpenUrl),
      loadImage(pinkUrl), loadImage(pinkOpenUrl),
      loadImage(greenUrl), loadImage(greenOpenUrl),
    ]);
    return {
      tank, pellet, feeder,
      fish: [[fish[0]!, fish[1]!], [fish[2]!, fish[3]!], [fish[4]!, fish[5]!], [fish[6]!, fish[7]!]],
    };
  },

  create(ctx, art) {
    const { g } = ctx.createCanvas();
    const state = createState(ctx.difficulty.level, ctx.rng, ctx.difficulty.speed);
    let wasDown = false;
    let pressed = false;
    let settle = 0;
    ctx.root.onpointerdown = (event: PointerEvent) => {
      if (event.button === 0) pressed = true;
    };
    const render = () => draw(g, art, state, ctx.input.pointer, settle, ctx.reducedMotion);
    render();
    return {
      start() {
        pressed = false;
        wasDown = ctx.input.pointer.down;
      },
      tick(frame) {
        if (frame.phase === 'play' && !state.verdict) {
          const pointer = ctx.input.pointer;
          step(state, frame.dt, { x: pointer.x, inside: pointer.inside, pressed: pressed || (pointer.down && !wasDown) });
          pressed = false;
          wasDown = pointer.down;
          if (!state.verdict && frame.remaining === 0) {
            state.verdict = 'lose';
            state.reason = 'timeout';
          }
          if (state.verdict) ctx.resolve(state.verdict);
        } else if (frame.phase === 'settle') settle += frame.dt;
        render();
      },
      end(outcome) {
        if (!state.verdict) {
          state.verdict = outcome;
          state.reason = outcome === 'win' ? 'fed' : 'timeout';
        }
        render();
      },
      destroy() {
        ctx.root.onpointerdown = null;
      },
    };
  },
});
