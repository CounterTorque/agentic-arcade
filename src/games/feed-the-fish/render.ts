import type { PointerState } from '@arcade/sdk';
import { fishFacing, fishPosition, mouthOf, TANK_BOTTOM, TANK_TOP, type State } from './logic';

// Art direction: a sunlit aquarium drawn with Canvas 2D primitives. Teal water fading to
// deep blue (stacked bands), sandy floor with pebbles, swaying green weed. Fish are chunky,
// rounded bodies in orange, coral, or gold. The hungry fish has a wide open mouth and a
// pulsing "!" bubble.
const FISH_COLORS = ['#ff8a4c', '#f25f7a', '#ffc53d'] as const;
const FISH_FINS = ['#d4632f', '#c43d5a', '#e09a1c'] as const;
const WATER_BANDS = ['#7fe0e6', '#5fcfd8', '#44b8c8', '#2f9fb8', '#21869f', '#1d7f9a'] as const;

function ellipse(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function drawWater(g: CanvasRenderingContext2D, elapsed: number, reducedMotion: boolean) {
  const bandH = (TANK_BOTTOM - TANK_TOP) / WATER_BANDS.length;
  g.fillStyle = WATER_BANDS[0];
  g.fillRect(0, 0, 960, 720);
  WATER_BANDS.forEach((color, i) => {
    g.fillStyle = color;
    g.fillRect(0, TANK_TOP + i * bandH, 960, bandH + 1);
  });
  // sunlight rays
  g.fillStyle = 'rgba(255,255,230,0.09)';
  for (let i = 0; i < 5; i++) {
    const sway = reducedMotion ? 0 : Math.sin(elapsed / 900 + i) * 20;
    const x = 110 + i * 190 + sway;
    g.beginPath();
    g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x + 170, 720); g.lineTo(x + 100, 720);
    g.fill();
  }
}

function drawFloor(g: CanvasRenderingContext2D, elapsed: number, reducedMotion: boolean) {
  g.fillStyle = '#e8c27a';
  g.beginPath();
  g.moveTo(0, TANK_BOTTOM);
  for (let x = 0; x <= 960; x += 40) g.lineTo(x, TANK_BOTTOM - 14 - ((x / 40) % 2) * 6);
  g.lineTo(960, 720); g.lineTo(0, 720); g.fill();
  for (let i = 0; i < 14; i++) ellipse(g, 40 + i * 68, 690 + (i % 3) * 9, 22, 8, '#b48a50');
  // seaweed
  for (let i = 0; i < 6; i++) {
    const x = 70 + i * 160;
    const sway = reducedMotion ? 0 : Math.sin(elapsed / 600 + i * 1.3) * 12;
    g.strokeStyle = '#2f9a5a';
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, TANK_BOTTOM + 10);
    g.quadraticCurveTo(x + sway, TANK_BOTTOM - 60, x + sway * 1.6, TANK_BOTTOM - 120 - (i % 2) * 20);
    g.stroke();
  }
}

function drawFish(g: CanvasRenderingContext2D, state: State, index: number, hungryPulse: number) {
  const f = state.fish[index]!;
  const p = fishPosition(state, index, state.elapsed);
  const facing = fishFacing(state, index, state.elapsed);
  const hungry = index === state.hungry && !state.verdict;
  const s = f.size;
  const body = FISH_COLORS[f.hue];
  const fin = FISH_FINS[f.hue];
  g.save();
  g.translate(p.x, p.y);
  g.scale(facing * s, s);
  // tail
  g.fillStyle = fin;
  g.beginPath(); g.moveTo(-36, 0); g.lineTo(-64, -26); g.lineTo(-58, 0); g.lineTo(-64, 26); g.closePath(); g.fill();
  // dorsal fin
  g.beginPath(); g.moveTo(-6, -22); g.quadraticCurveTo(6, -48, 22, -20); g.closePath(); g.fill();
  // body
  ellipse(g, 0, 0, 44, 28, body);
  // belly highlight
  ellipse(g, 4, 10, 26, 8, 'rgba(255,255,255,0.35)');
  // eye
  ellipse(g, 22, -8, 7, 7, '#ffffff');
  ellipse(g, 24, -8, 3.5, 3.5, '#1d1d1d');
  // mouth: open wide when hungry, pulsing
  g.strokeStyle = '#7a2b16';
  g.lineWidth = 3;
  if (hungry) {
    const open = 10 + hungryPulse * 6;
    g.fillStyle = '#4a1310';
    g.beginPath(); g.moveTo(40, -2); g.lineTo(58, -2 - open); g.lineTo(60, 4 + open * 0.2); g.closePath(); g.fill();
  } else {
    g.beginPath(); g.moveTo(40, 4); g.quadraticCurveTo(46, 7, 42, 9); g.stroke();
  }
  g.restore();
  if (hungry) {
    // "!" thought bubble above the fish
    const bob = Math.sin(hungryPulse * Math.PI) * 4;
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(p.x + 10, p.y - 60 - bob, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d43d2a';
    g.font = 'bold 26px sans-serif';
    g.textAlign = 'center';
    g.fillText('!', p.x + 10, p.y - 51 - bob);
  }
}

export function draw(
  g: CanvasRenderingContext2D,
  state: State,
  pointer: PointerState,
  settle: number,
  reducedMotion: boolean,
): void {
  const t = state.elapsed;
  drawWater(g, t, reducedMotion);
  drawFloor(g, t, reducedMotion);

  g.fillStyle = '#ffffff';
  g.font = 'bold 30px sans-serif';
  g.textAlign = 'center';
  g.fillText('Which fish is hungry?', 480, 62);
  g.font = '20px sans-serif';
  g.fillText('Click above the open mouth', 480, 96);

  const pulse = reducedMotion ? 0.5 : (Math.sin(t / 140) + 1) / 2;
  for (let i = 0; i < state.fish.length; i++) {
    if (i !== state.hungry) drawFish(g, state, i, pulse);
  }
  drawFish(g, state, state.hungry, pulse);

  // Aim guide down from the pointer while the pellet is still in the hand.
  if (!state.pellet && !state.verdict && pointer.inside && pointer.y < TANK_TOP + 120) {
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 3;
    g.setLineDash([8, 8]);
    g.beginPath(); g.moveTo(pointer.x, TANK_TOP + 20); g.lineTo(pointer.x, TANK_BOTTOM); g.stroke();
    g.setLineDash([]);
  }

  if (state.pellet) {
    const pl = state.pellet;
    ellipse(g, pl.x, pl.y, 11, 11, '#8a4b1f');
    ellipse(g, pl.x - 3, pl.y - 3, 4, 4, '#ffd27a');
  }

  // Ring marking the hungry mouth so the player can see the target while aiming.
  if (!state.pellet && !state.verdict) {
    const m = mouthOf(state, state.hungry, t);
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(m.x, m.y, 12, 0, Math.PI * 2); g.stroke();
  }

  if (state.verdict) {
    const won = state.verdict === 'win';
    g.fillStyle = won ? '#1c6b3a' : '#8c2a1a';
    g.font = 'bold 64px sans-serif';
    g.textAlign = 'center';
    const text = won ? 'FED!' : state.verdictReason === 'sank' ? 'SANK!' : state.verdictReason === 'wrong' ? 'WRONG FISH!' : 'TOO SLOW!';
    g.fillText(text, 480, 240);
    if (settle > 0 && won) {
      g.strokeStyle = '#fff6c2';
      g.lineWidth = 6;
      const r = Math.max(40, 70 - settle / 30);
      const hm = mouthOf(state, state.hungry, t);
      g.beginPath(); g.arc(hm.x, hm.y, r, 0, Math.PI * 2); g.stroke();
    }
  }
}
