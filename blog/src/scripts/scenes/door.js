// don't you wonder what's inside?：草坡、一大团积云、一块纯黑。鼠标靠近时里面才睁眼
import { hash, noise, pick, rand, tint } from '../util.js';

const DW = 30, DH = 39, GROUND = 72;
// 云的轮廓：离门中心的横向距离、高度、半径
const PUFFS = [[7, 0, 15], [-7, 9, 16], [21, 10, 15], [2, 26, 24], [-21, 48, 15], [-27, 20, 6], [40, 28, 10], [41, 48, 13], [20, 52, 19], [-17, 63, 11], [36, 64, 12], [-31, 46, 7]];

export default function door(env) {
  const { rect, line } = env;
  let out = [], birth = 0, wind = 0;
  const dx = () => Math.round(env.W * (env.W < 220 ? 0.66 : 0.78));
  const hill = (x) => GROUND - 1 + Math.pow((x - dx()) / env.W, 2) * 16;
  const front = (x) => 80 + Math.sin((x / env.W) * 3 + 2.6) * 5;

  function scenery() {
    const { W, H, TOP } = env, x0 = dx();
    for (let y = TOP; y < 86; y++) for (let x = 0; x < W; x++) rect(tint(['#2f5f98', '#3f70a8', '#5080b4', '#6590bd', '#7c9fc4', '#93adc9', '#a7b8cd'], (y - TOP) / 105 + (noise(x / 60, y / 5) - 0.5) * 0.32, x, y), x, y);
    // 积云：右上受光，左下发灰
    const solid = (x, y) => { let v = -1; for (const [px, py, r] of PUFFS) v = Math.max(v, 1 - Math.hypot(x - x0 - px, y - py) / r); return v + (noise((x - x0) / 7 + 60, y / 7) - 0.5) * 0.75; };
    for (let y = TOP; y < 80; y++) for (let x = Math.max(0, x0 - 48); x < Math.min(W, x0 + 66); x++) {
      const v = solid(x, y); if (v < 0.02) continue;
      const lit = (v - solid(x + 3, y - 3)) * 1.5, soft = noise((x - x0) / 5 + 9, y / 5 + 30);
      rect(tint(['#7f8597', '#979aa9', '#b3b1ba', '#cdc7ca', '#e3dcd9', '#f3eeea', '#ffffff'], 0.66 + lit + (soft - 0.5) * 0.6 - Math.max(0, y - 34) / 190 - Math.max(0, x - x0 - 14) / 160 + (v < 0.12 ? 0.1 : 0), x, y), x, y);
    }
    for (let x = 0; x < W; x++) {
      const a = Math.round(hill(x)), b = Math.round(front(x));
      for (let y = a; y < H; y++) { const near = y >= b; rect(tint(near ? ['#2f5f14', '#42781c', '#578f28', '#6ea636'] : ['#5f9a30', '#77b03c', '#8fc24c', '#a9d165'], noise(x / (near ? 5 : 9), y / 2.2 + (near ? 70 : 0)) * 0.85 + (hash(x * 5 + y * 31) - 0.5) * 0.3 + (near ? (b - y) / 60 : (a - y) / 40) + 0.12, x, y), x, y); }
      rect('#c2e07f', x, a); rect('#356a18', x, b - 1);
    }
    for (let i = 0; i < 40; i++) rect(i % 3 ? '#c9dc9a' : '#eef3d6', x0 + 20 + i * 0.9, 77 + i * 0.33 + Math.sin(i / 6), 2); for (let i = 0; i < 26; i++) rect('#a9d165', x0 - 4 - i * 0.5, 74 + i * 0.25, 2);
    if (env.phase !== 'day') env.shade(env.phase === 'night' ? '#4c5fa0' : '#ffc9b0');
    if (env.phase === 'night') for (let i = 0; i < W / 5; i++) { const x = Math.floor(hash(i + 5) * W), y = TOP + Math.floor(hash(i + 9) * 60); if (solid(x, y) < -0.1) rect(i % 5 ? '#a9c6e4' : '#fff1a8', x, y); }
    // 门：一圈发白的光，中间什么都没有
    const l = x0 - DW / 2, t = GROUND - DH;
    for (let y = -4; y < DH; y++) for (let x = -4; x < DW + 4; x++) { const d = Math.max(-x, x - DW + 1, -y, 0); if (d && hash(x * 3 + y * 17) < 1.2 - d * 0.28) rect(d < 3 ? '#ffffff' : '#efeaf0', l + x, t + y); }
    rect('#000000', l, t, DW, DH); for (let i = 0; i < 14; i++) line('#1c3a0c', l + 4 + i * 1.6, GROUND, l + 3 + i * 1.6 + hash(i) * 3, GROUND + 1);
  }
  function visit() {
    const kind = pick(['sardine', 'pudding', 'goldfish', 'flower', 'bat']), n = { sardine: 7, pudding: 2, goldfish: 5, flower: 16, bat: 6 }[kind];
    birth = 20;
    for (let i = 0; i < n; i++) out.push({ kind, x: dx() - 4, y: kind === 'pudding' ? 70 : rand(38, 62), t: -i * 6, v: rand(1.1, 1.9), s: rand(0, 6) });
  }

  return {
    tone: () => 'dark',
    mouth: () => [dx(), GROUND - 20],
    cast() { const { W } = env, small = W < 220, lo = 14, hi = small ? W - 14 : dx() - 24, at = (k) => (x) => Math.max(hill(x), 72) + k; return [{ who: 'girl', x: small ? 20 : W * 0.55, y: at(13), lo, hi: W - 14, flip: true }, { who: 'yaya', x: small ? 46 : W * 0.63, y: at(12), lo, hi: W - 14, flip: true }, { who: 'xian', x: small ? 70 : W * 0.48, y: at(15), lo, hi: W - 14, flip: true }, { who: 'wang', x: small ? 98 : W * 0.69, y: at(10), lo, hi: hi + 6, flip: true }]; },
    step() {
      if (birth) birth--;
      wind *= 0.95;
      for (const o of out) if (++o.t > 0) { o.x -= o.v; if (o.kind === 'flower') o.y += Math.sin(o.t / 6 + o.s) * 0.7 - 0.15; if (o.kind === 'bat') o.y -= 0.35; }
      out = out.filter((o) => o.x > -20);
      if (env.every(210, 130)) visit();
    },
    click(x, y) {
      if (Math.abs(x - dx()) < DW / 2 + 3 && y > GROUND - DH - 3 && y < GROUND + 3) return visit();
      if (y > GROUND) { wind = 1; env.puff(x, y, ['#a9d165', '#6ea636', '#ffb9c6', '#ffc94d'], 16, { v: 1.7, g: 0.08, life: 34 }); } else env.puff(x, y, ['#ffffff', '#f3eeea', '#cdc7ca'], 18, { v: 1.2, g: 0, life: 40, size: 2 });
    },
    draw() {
      const { W, tick, mouse, paint } = env, x = dx(), l = x - DW / 2, t = GROUND - DH;
      env.still('scenery', scenery);
      for (const [p, y, v] of [[0.02, 40, 0.05], [0.3, 0, 0.03], [0.5, 50, 0.07]]) { const cx = ((p * (W + 30) + tick * v) % (W + 30)) - 26; if (cx < x - 74) paint('cloud', cx, y, { pal: env.phase === 'night' ? { w: '#3f5c94', W: '#31497c' } : { w: '#c3cfdd', W: '#a3b4ca' } }); }
      // 风吹过草地，一道一道的
      for (let i = 0; i < W * 0.8; i++) { const gx = hash(i) * W, gy = GROUND + 2 + hash(i + 8) * 22; if (gy > hill(gx) + 1 && Math.sin(gx / 15 - tick / 6 + gy / 9) > 0.62 - wind * 0.7) rect(env.phase === 'night' ? '#4f7f80' : '#c2e07f', gx, gy, 1, 2); }
      const near = mouse && Math.hypot(mouse.x - x, mouse.y - t - 18) < 34;
      if (near && tick % 40 > 1) { const k = Math.max(-2, Math.min(2, (mouse.x - x) / 7)), q = Math.max(-1, Math.min(2, (mouse.y - t - 14) / 9)); for (const e of [6, 17]) { rect('#ffffff', l + e, t + 11, 7, 7); rect('#000000', l + e + 2 + k, t + 13 + q, 3, 4); } }
      if (birth) for (let i = 0; i < 10; i++) rect('#3a3a48', l + 2 + hash(i + (tick | 0)) * (DW - 4), t + 2 + hash(i + 7 + (tick | 0)) * (DH - 4));
    },
    front() {
      const { TOP, H, paint } = env, l = dx() - DW / 2;
      env.clip(0, TOP, l + 6, H - TOP, () => { for (const o of out) if (o.t > 0) { const f = o.kind === 'pudding' ? Math.abs(Math.sin(o.t / 5)) * 7 : Math.sin(o.t / 6 + o.s) * 3; paint(o.kind === 'bat' && o.t % 6 < 3 ? 'batUp' : o.kind, o.x - o.v * env.a, o.y - f); } });
    },
  };
}
