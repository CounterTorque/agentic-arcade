import type { PointerState } from '@arcade/sdk';
import {
  DROP_MAX_X, DROP_MIN_X, FLOOR_Y, fishPose, SURFACE_Y,
  type State,
} from './logic';

export interface Art {
  tank: HTMLImageElement;
  /** `fish[color][0]` mouth closed, `fish[color][1]` mouth open. */
  fish: HTMLImageElement[][];
  pellet: HTMLImageElement;
  feeder: HTMLImageElement;
}

const FISH_COLORS = ['#ff8a3d', '#4aa8ff', '#ff7fb0', '#58cf72'];
const BUBBLES = [[70, 0.0], [190, 0.3], [310, 0.6], [470, 0.15], [610, 0.8], [760, 0.45], [880, 0.95]] as const;

const ready = (img: HTMLImageElement): boolean => img.complete && img.naturalWidth > 0;

function outlinedText(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string) {
  g.font = `bold ${size}px sans-serif`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = 8;
  g.strokeStyle = '#23324a';
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

function heart(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.fillStyle = '#ff5c7a';
  g.strokeStyle = '#23324a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.5, y - s * 1.2, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.5, y - s * 1.2, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  g.fill();
  g.stroke();
}

function drawBackground(g: CanvasRenderingContext2D, art: Art, elapsed: number, still: boolean) {
  if (ready(art.tank)) g.drawImage(art.tank, 0, 0, 960, 720);
  else {
    g.fillStyle = '#2fa4cf';
    g.fillRect(0, 0, 960, 720);
  }
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.lineWidth = 4;
  g.beginPath();
  for (let x = 20; x <= 940; x += 20) {
    const y = 114 + (still ? 0 : Math.sin(x / 38 + elapsed / 260) * 3);
    if (x === 20) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  if (still) return;
  g.fillStyle = 'rgba(255,255,255,0.28)';
  for (const [bx, phase] of BUBBLES) {
    const rise = ((elapsed / 3600 + phase) % 1);
    const y = FLOOR_Y - rise * (FLOOR_Y - 130);
    g.beginPath();
    g.arc(bx + Math.sin(rise * 14 + phase * 9) * 8, y, 4 + phase * 5, 0, Math.PI * 2);
    g.fill();
  }
}

function drawFish(g: CanvasRenderingContext2D, art: Art, state: State, index: number, still: boolean) {
  const fish = state.fish[index]!;
  const { x, facing } = fishPose(fish, state.elapsed);
  const bob = still ? 0 : Math.sin(state.elapsed / 320 + index * 1.7) * 3;
  const open = index === state.hungry || index === state.eater;
  const img = art.fish[fish.color]?.[open ? 1 : 0];
  g.save();
  g.translate(x, fish.y + bob);
  g.scale(facing, 1);
  if (img && ready(img)) g.drawImage(img, -64, -32, 128, 64);
  else {
    g.fillStyle = FISH_COLORS[fish.color] ?? '#ff8a3d';
    g.beginPath();
    g.ellipse(0, 0, 42, 23, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawHungerBubble(g: CanvasRenderingContext2D, art: Art, state: State, still: boolean) {
  const fish = state.fish[state.hungry]!;
  const { x } = fishPose(fish, state.elapsed);
  const pulse = still ? 0 : Math.sin(state.elapsed / 140) * 3;
  const by = fish.y - 62 + pulse;
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#23324a';
  g.lineWidth = 3.5;
  g.beginPath();
  g.ellipse(x, by, 25, 21, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(x - 7, by + 18);
  g.lineTo(x, by + 34);
  g.lineTo(x + 7, by + 18);
  g.fill();
  g.beginPath();
  g.moveTo(x - 7, by + 19);
  g.lineTo(x, by + 34);
  g.lineTo(x + 7, by + 19);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.fillRect(x - 6, by + 16, 12, 5);
  if (ready(art.pellet)) g.drawImage(art.pellet, x - 13, by - 13, 26, 26);
  const since = state.elapsed - state.lastSwitchAt;
  if (!still && since >= 0 && since < 500) {
    g.strokeStyle = `rgba(255, 226, 90, ${1 - since / 500})`;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(x, fish.y, 40 + since / 6, 0, Math.PI * 2);
    g.stroke();
  }
}

export function draw(
  g: CanvasRenderingContext2D,
  art: Art,
  state: State,
  pointer: PointerState,
  settle: number,
  reducedMotion: boolean,
): void {
  drawBackground(g, art, state.elapsed, reducedMotion);

  // Top shelf: title and instructions.
  g.fillStyle = '#8c502d';
  g.font = 'bold 26px sans-serif';
  g.textAlign = 'center';
  if (!state.verdict) g.fillText(state.pellet ? 'Sink it to the hungry fish!' : 'Click above the hungry fish!', 480, 48);

  for (let i = 0; i < state.fish.length; i++) drawFish(g, art, state, i, reducedMotion);
  if (!state.verdict || state.reason === 'fed') drawHungerBubble(g, art, state, reducedMotion);

  const aimX = Math.min(DROP_MAX_X, Math.max(DROP_MIN_X, pointer.x));
  const feederX = state.pellet ? state.pellet.x : pointer.inside ? aimX : 480;
  if (!state.pellet && !state.verdict && pointer.inside) {
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 3;
    g.setLineDash([10, 12]);
    g.beginPath();
    g.moveTo(aimX, SURFACE_Y);
    g.lineTo(aimX, FLOOR_Y);
    g.stroke();
    g.setLineDash([]);
  }
  g.save();
  g.translate(feederX, 0);
  if (state.pellet && !reducedMotion) g.rotate(Math.max(0, 0.45 - settle / 900 - state.elapsed / 3000));
  if (ready(art.feeder)) g.drawImage(art.feeder, -40, 8, 80, 96);
  else {
    g.fillStyle = '#e84f4f';
    g.fillRect(-26, 20, 52, 70);
  }
  g.restore();

  if (state.pellet && state.eater === null) {
    const { x, y } = state.pellet;
    if (ready(art.pellet)) g.drawImage(art.pellet, x - 12, y - 12, 24, 24);
    else {
      g.fillStyle = '#c97a2b';
      g.beginPath();
      g.arc(x, y, 10, 0, Math.PI * 2);
      g.fill();
    }
  }

  if (state.verdict) {
    const eater = state.eater === null ? null : state.fish[state.eater]!;
    if (state.reason === 'fed' && eater) {
      const { x } = fishPose(eater, state.elapsed);
      const lift = reducedMotion ? 0 : Math.min(30, settle / 18);
      heart(g, x - 28, eater.y - 52 - lift, 12);
      heart(g, x + 6, eater.y - 74 - lift, 16);
      heart(g, x + 38, eater.y - 50 - lift * 0.7, 11);
      outlinedText(g, 'YUM!', 480, 70, 58, '#ffe45e');
    } else if (state.reason === 'wrong' && eater) {
      const { x } = fishPose(eater, state.elapsed);
      outlinedText(g, 'WRONG FISH!', 480, 70, 54, '#ff8a7a');
      g.strokeStyle = '#ff5050';
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x - 20, eater.y - 80);
      g.lineTo(x + 20, eater.y - 46);
      g.moveTo(x + 20, eater.y - 80);
      g.lineTo(x - 20, eater.y - 46);
      g.stroke();
    } else if (state.reason === 'floor') {
      outlinedText(g, 'TOO LOW!', 480, 70, 54, '#ff8a7a');
    } else {
      outlinedText(g, 'TOO SLOW!', 480, 70, 54, '#ff8a7a');
    }
  }
}
