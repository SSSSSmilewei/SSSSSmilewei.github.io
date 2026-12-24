// 八目鳗穴：公园里没见过的洞。方框套到白框上的那一下按，按中八次就到底
import { PAL } from '../sprites.js';

const GOAL = 8, FRAME = 36;

export default function hole(env) {
  const { rect, paint, ctx } = env;
  let playing = false, depth = 0, size = 4, flash = 0, shake = 0, out = 0;
  const NOTES = [262, 294, 330, 392, 440, 523, 587, 659];

  const center = () => ({ cx: Math.round(env.W * (env.W < 220 ? 0.5 : 0.62)) + (shake ? (shake % 2 ? 2 : -2) : 0), cy: 42 });
  const square = (c, cx, cy, s, t) => { const h = Math.round(s / 2); rect(c, cx - h, cy - h, h * 2, t); rect(c, cx - h, cy + h - t, h * 2, t); rect(c, cx - h, cy - h, t, h * 2); rect(c, cx + h - t, cy - h, t, h * 2); };

  return {
    tone: () => 'dark',
    rate: 40,
    label: () => (playing ? 'enter' : 'start'),
    busy: () => playing || out > 0 || flash > 0 || shake > 0,
    act() {
      if (!playing) { playing = true; depth = 0; size = 4; out = 0; env.say('holeGo'); return; }
      if (Math.abs(size - FRAME) <= 6) {
        depth++; flash = 6; size = 4;
        env.beep(NOTES[depth - 1], 0.25, { type: 'triangle', vol: 0.12 });
        if (depth === GOAL) { playing = false; out = 130; env.win('lamprey'); } else env.say('holeIn', { n: depth, left: GOAL - depth });
      } else { shake = 8; depth = Math.max(0, depth - 1); size = 4; env.beep(98, 0.2); env.say('holeMiss', { n: depth }); }
    },
    click() { if (playing) this.act(); },
    step() {
      if (flash) flash--;
      if (shake) shake--;
      if (out) out--;
      size *= 1.055 + depth * 0.006;
      if (size > 64) size = 4;
    },
    draw() {
      const { cx, cy } = center(), W = env.W;
      rect('#050c1c', 0, 0, W, env.H);
      if (flash) rect('#12305c', 0, 0, W, env.H);
      // 地面的虚线，远处看不到头
      for (let x = (env.tick >> 2) % 12 - 12; x < W; x += 12) rect('#1a3a64', x, 82, 6);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - 30, cy - 30, 60, 60); ctx.clip();
      for (let i = 0, s = size; i < 4; i++, s /= 2.1) if (s > 2) square(i ? '#2c5a8f' : playing ? '#8cc4f0' : '#4f86bd', cx, cy, Math.max(4, s), s > 26 ? 2 : 1);
      ctx.restore();
      square(flash ? '#ffc94d' : '#ffffff', cx, cy, FRAME + 4, 3);
      const near = env.W < 220;
      paint('cone', cx - (near ? 62 : 76), 71);
      env.girl(cx - (near ? 48 : 58), 54, { flip: true });
      paint('cat', cx + (near ? 26 : 30), 72);
      paint('sign', cx + (near ? 46 : 56), 63);
      // 八个孔：进度
      for (let i = 0; i < GOAL; i++) { const x = cx - 31 + i * 8; rect(i < depth ? PAL.y : '#2c5a8f', x, 4, 6, 6); if (i >= depth) rect('#050c1c', x + 1, 5, 4, 4); else rect('#fff1a8', x + 1, 5, 2, 2); }
      if (out) { const k = Math.min(1, (130 - out) / 26); paint('lamprey', cx - 4 - k * 14 + Math.sin(env.tick / 5) * 2, cy - 4 + Math.round(Math.sin(env.tick / 4))); }
    },
  };
}
