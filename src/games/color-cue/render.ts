import { STAGE_HEIGHT, STAGE_WIDTH, type GameContext } from '@arcade/sdk';
import { decoyActive, type ColorCueState } from './logic';

const PANEL = { x: 200, y: 170, w: 560, h: 380, r: 36 };
const ICON = { cx: STAGE_WIDTH / 2, cy: 300, size: 96 };

type Icon = 'square' | 'triangle' | 'check' | 'cross' | 'clock';

interface Look {
  fill: string;
  icon: Icon;
  label: string;
  sub: string;
}

/**
 * Each state differs in shape, text and color, so the cue never depends on color alone.
 */
function lookFor(s: ColorCueState): Look {
  if (s.verdict === 'win') {
    return { fill: '#0f766e', icon: 'check', label: 'NICE!', sub: `${s.reactionMs ?? 0} ms` };
  }
  if (s.verdict === 'early') {
    return { fill: '#b91c1c', icon: 'cross', label: 'TOO EARLY', sub: 'Wait for the cue' };
  }
  if (s.verdict === 'missed') {
    return { fill: '#b45309', icon: 'clock', label: 'TOO SLOW', sub: 'Tap once the cue shows' };
  }
  if (s.phase === 'cue') {
    return { fill: '#15803d', icon: 'triangle', label: 'TAP!', sub: 'Tap now' };
  }
  return { fill: '#374151', icon: 'square', label: 'WAIT', sub: "Don't tap yet" };
}

export function createRenderer(ctx: GameContext) {
  const { g } = ctx.createCanvas();

  function drawIcon(icon: Icon) {
    const { cx, cy, size } = ICON;
    const h = size / 2;
    g.strokeStyle = '#ffffff';
    g.fillStyle = '#ffffff';
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    if (icon === 'square') {
      g.roundRect(cx - h, cy - h, size, size, 14);
      g.fill();
    } else if (icon === 'triangle') {
      g.moveTo(cx, cy - h);
      g.lineTo(cx + h, cy + h * 0.8);
      g.lineTo(cx - h, cy + h * 0.8);
      g.closePath();
      g.fill();
    } else if (icon === 'check') {
      g.moveTo(cx - h * 0.6, cy);
      g.lineTo(cx - h * 0.15, cy + h * 0.5);
      g.lineTo(cx + h * 0.6, cy - h * 0.5);
      g.stroke();
    } else if (icon === 'cross') {
      g.moveTo(cx - h * 0.6, cy - h * 0.6);
      g.lineTo(cx + h * 0.6, cy + h * 0.6);
      g.moveTo(cx + h * 0.6, cy - h * 0.6);
      g.lineTo(cx - h * 0.6, cy + h * 0.6);
      g.stroke();
    } else {
      g.arc(cx, cy, h, 0, Math.PI * 2);
      g.stroke();
      g.moveTo(cx, cy);
      g.lineTo(cx, cy - h * 0.6);
      g.moveTo(cx, cy);
      g.lineTo(cx + h * 0.45, cy);
      g.stroke();
    }
    g.lineWidth = 1;
  }

  return {
    draw(s: ColorCueState) {
      ctx.root.dataset.cue = s.phase;
      const look = lookFor(s);

      g.fillStyle = '#111827';
      g.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

      g.fillStyle = '#e5e7eb';
      g.textAlign = 'center';
      g.font = '600 28px system-ui, sans-serif';
      g.fillText('Wait for the change, then tap once', STAGE_WIDTH / 2, 110);

      // Decoy flicker: an outline ring only, so it is not a flash and works with reduced motion.
      if (decoyActive(s)) {
        g.strokeStyle = '#9ca3af';
        g.lineWidth = 8;
        g.beginPath();
        g.roundRect(PANEL.x - 22, PANEL.y - 22, PANEL.w + 44, PANEL.h + 44, PANEL.r + 10);
        g.stroke();
        g.lineWidth = 1;
      }

      g.fillStyle = look.fill;
      g.beginPath();
      g.roundRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, PANEL.r);
      g.fill();

      drawIcon(look.icon);

      g.fillStyle = '#ffffff';
      g.font = 'bold 84px system-ui, sans-serif';
      g.fillText(look.label, STAGE_WIDTH / 2, 470);
      g.font = '600 30px system-ui, sans-serif';
      g.fillText(look.sub, STAGE_WIDTH / 2, 520);
      g.textAlign = 'start';
    },
  };
}
