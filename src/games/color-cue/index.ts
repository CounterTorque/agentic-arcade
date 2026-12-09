import { defineGame } from '@arcade/sdk';
import { createState, expire, step } from './logic';
import { createRenderer } from './render';

export default defineGame({
  contractVersion: 1,

  create(ctx) {
    const state = createState(ctx.difficulty, ctx.rng);
    const view = createRenderer(ctx);
    view.draw(state);

    return {
      tick(frame) {
        if (frame.phase === 'play' && state.verdict === null) {
          step(state, frame.dt, ctx.input.wasPressed('action'));
          if (state.verdict === null && frame.remaining === 0) expire(state);
          if (state.verdict === 'win') ctx.resolve('win');
          else if (state.verdict !== null) ctx.resolve('lose');
        }
        view.draw(state);
      },
      end() {
        if (state.verdict === null) expire(state);
        view.draw(state);
      },
    };
  },
});
