// イワシがつちからはえてくるんだ：阴天的乡间小站，沙丁鱼像庄稼一样从地里长出来，长好了就跳走
import { PAL } from '../sprites.js';
import { hash, noise, rand, tint } from '../util.js';

const BASE = 53, HOUSE = 98;
const PANES = [5, 27, 54, 76];

export default function iwashi(env) {
  const { rect } = env;
  let crops = [], flying = [];
  const bx = () => (env.W < 220 ? 16 : Math.round(env.W * 0.56));
  const plant = (x, y, t = 0) => crops.push({ x, y, t, full: rand(46, 90) });

  function backdrop() {
    const { W, H, TOP, poly, line } = env, b = bx();
    for (let y = TOP; y < 32; y++) for (let x = 0; x < W; x++) rect(tint(['#bccaca', '#c6d2d2', '#cfdada', '#dbe5e3', '#e8f0ec'], noise(x / 44, y / 5) * 1.25 - 0.12, x, y), x, y);
    for (let x = 0; x < W; x++) {
      const far = 17 + noise(x / 30, 3) * 9, near = 23 + noise(x / 22, 9) * 8;
      for (let y = Math.round(far); y < 34; y++) rect(tint(['#7fa088', '#8fb096', '#a0bda2'], noise(x / 6, y / 4), x, y), x, y);
      for (let y = Math.round(near); y < 34; y++) rect(tint(['#4f7d46', '#6b9450', '#8fa049', '#a9ac52'], noise(x / 9, y / 5 + 40), x, y), x, y);
    }
    // 树篱：一片一片叠着的叶子
    rect('#16361f', 0, 30, W, 24);
    for (let y = 31, r = 0; y < 54; y += 3, r++) for (let x = r % 2 ? -2 : 0; x < W; x += 4) { const k = hash(x * 3 + y * 71); rect(k > 0.3 ? '#2f6334' : '#25502b', x, y, 3, 2); if (k > 0.45) rect(k > 0.85 ? '#7fae58' : '#4d8745', x, y, 2); }
    rect('#2f6b45', 0, 29, W, 2); for (let x = 18; x < W; x += 34) rect('#234f33', x, 30, 1, 24);
    // 站台、黄线、石墙
    for (let y = BASE; y < 74; y++) for (let x = 0; x < W; x++) rect(tint(['#74776f', '#7f8279', '#888b81', '#93958b'], noise(x / 5, y / 3 + 80) * 0.7 + hash(x * 7 + y * 131) * 0.3, x, y), x, y);
    for (const y of [65, 70]) { rect('#d8a53c', 0, y, W, 2); rect('#b98a2f', 0, y + 1, W); }
    for (let x = 2; x < W; x += 8) rect('#dfe3da', x, 67, 3, 2);
    rect('#585c5a', 0, 72, W, 4); rect('#454947', 0, 75, W, 2);
    for (let y = 77, r = 0; y < H; y += 5, r++) for (let x = r % 2 ? -7 : 0; x < W; x += 13) { rect('#5b5538', x, y, 13, 5); rect(tint(['#7c7550', '#8a835b', '#968f66', '#a19a70'], hash(x + y * 17), 0, 0), x + 1, y + 1, 12, 4); if (hash(x * 3 + y) > 0.5) rect('#6f6a45', x + 2 + hash(x + y) * 8, y + 3, 3); }
    for (let x = 0; x < W; x++) if (hash(x + 900) > 0.45) rect(hash(x) > 0.5 ? '#6d5a34' : '#5f7a3a', x, 77, 1, 1 + hash(x + 4) * 3);
    // 候车室
    for (let y = 3; y < BASE + 1; y++) for (let x = b; x < b + HOUSE; x++) rect(tint(['#a9a19f', '#bcb4b1', '#cbc4c1', '#d8d2ce'], 0.25 + noise(x / 4, y / 4) * 0.5 + hash(x * 13 + y * 7) * 0.25 - (y < 9 ? 0.3 : 0), x, y), x, y);
    for (const x of [b, b + HOUSE - 1]) rect('#48534f', x, 2, 1, BASE); rect('#8d8583', b, BASE - 1, HOUSE);
    poly('#7d8784', [[b - 18, -1], [b + HOUSE + 18, -1], [b + HOUSE, 4], [b, 4]]);
    rect('#cdc2c0', b - 18, -2, HOUSE + 36); rect('#9aa19e', b - 18, -1, HOUSE + 36);
    for (let x = b - 16; x < b + HOUSE + 16; x++) if (hash(x) > 0.55) rect(hash(x + 5) > 0.5 ? '#8a3d28' : '#59625f', x, 1 + hash(x + 9) * 2);
    for (let i = 0; i < 7; i++) line('#4c5754', b - 4 + i * 17, 0, b + 1 + i * 17, 4);
    line('#7a3a2a', b - 14, 0, b, 7); line('#7a3a2a', b + HOUSE + 13, 0, b + HOUSE - 1, 7);
    for (const p of PANES) { rect('#4d3127', b + p - 1, 14, 19, 25); rect('#7a5140', b + p - 1, 14, 19); rect('#1d2b45', b + p, 15, 17, 23); for (let y = 15; y < 38; y++) for (let x = 0; x < 17; x++) if (noise(x / 7 + p, y / 7) > 0.56) rect('#2b4063', b + p + x, y); }
    if (env.phase !== 'day') env.shade(env.phase === 'night' ? '#55649c' : '#ffd6bd');
  }

  // 窗子里住着的海里的东西
  function lodgers() {
    const { tick, blob, line, clip } = env, b = bx();
    const inside = (i, draw) => clip(b + PANES[i], 15, 17, 23, () => draw(b + PANES[i]));
    inside(0, (x) => { const s = Math.sin(tick / 14); for (let i = 9; i >= 0; i--) { const a = i * 0.42 + 2.6, r = 7; blob(i % 2 ? '#c9665f' : '#e58d80', Math.round(x + 9 + Math.cos(a) * r), Math.round(33 + Math.sin(a) * r + s), Math.round(5 - i * 0.35)); } rect('#ffd9cc', x + 3, 27 + s, 2); rect('#ffffff', x + 4, 30 + s, 2, 2); rect('#1d2b45', x + 4, 31 + s); line('#e58d80', x + 3, 27 + s, x - 1, 19 + Math.sin(tick / 8) * 2); });
    inside(1, (x) => { for (let i = 0; i < 17; i++) { const a = Math.PI + (i / 16) * Math.PI, l = 10 + (i % 2) * 2, w = Math.sin(tick / 9 + i / 2) * 1.5; line(i % 3 ? '#d6cfd0' : '#a89fa6', x + 8, 33, x + 8 + Math.cos(a) * l + w, 33 + Math.sin(a) * l); } blob('#efe9e8', x + 8, 33, 3); line('#d6cfd0', x + 7, 36, x + 6 + Math.sin(tick / 10), 40); });
    inside(2, (x) => { const f = Math.round(Math.sin(tick / 20) * 3); env.ctx.drawImage(env.piece(`shell${f}`, 20, 26, () => { for (let y = -10; y <= 10; y++) for (let k = -9; k <= 9; k++) { const d = Math.hypot(k, y * 0.95); if (d > 9.4) continue; const v = (d / 2.6 - (Math.atan2(y, k) + f / 10) / 6.283 + 9) % 1; rect(v < 0.24 ? '#7d5a49' : v < 0.6 ? '#c9a488' : '#e6cbb0', 9 + k, 11 + y); } blob('#e6cbb0', 3, 20, 3); }), x, 17); });
    inside(3, (x) => { const s = Math.round(Math.sin(tick / 11) * 2); blob('#c9cf5a', x + 13, 28 + s, 7); blob('#e2e67a', x + 14, 26 + s, 5); line('#c9cf5a', x + 7, 32 + s, x + 1, 35 + s, 2); for (const [a, c] of [[11, 24], [15, 27], [12, 30], [16, 32]]) rect('#7d8a35', x + a, c + s); rect('#1d2b45', x + 9, 27 + s, 2, 2); rect('#ffffff', x + 9, 27 + s); });
  }

  return {
    tone: () => 'dark',
    cast() { const b = bx(), { W } = env, hi = W - 12, lo = W < 220 ? 12 : W * 0.3; return [{ who: 'girl', x: b + 70, y: 64, lo, hi }, { who: 'yaya', x: b + 30, y: 63, lo, hi, flip: true }, { who: 'xian', x: b + 8, y: 64.5, lo: 14, hi }, { who: 'wang', x: Math.min(hi, b + 92), y: 65, lo: 14, hi }]; },
    step() {
      const { W, tick } = env;
      for (const c of crops) if (++c.t > c.full) { env.puff(c.x, c.y, [PAL.t, PAL.T, '#93958b'], 8, { v: 1.3, g: 0.2, life: 14 }); flying.push({ x: c.x, y: c.y - 8, vx: rand(-3.2, -1.4), vy: rand(-6, -4.8) }); }
      crops = crops.filter((c) => c.t <= c.full);
      for (const f of flying) { f.x += f.vx; f.y += f.vy; f.vy += 0.34; }
      flying = flying.filter((f) => f.y < 110);
      if (crops.length < (env.calm ? 2 : W / 40) && tick % 9 === 0) plant(rand(6, bx() - 6), rand(57, 63));
    },
    click(x, y) { if (y > BASE - 6) for (let i = 0; i < 3; i++) plant(x + (i - 1) * 12, Math.max(57, Math.min(63, y)), i * -4); else flying.push({ x, y, vx: rand(-3, 3), vy: -4 }); },
    draw() {
      const { paint, clip, W, TOP, tick } = env;
      env.still('bg', backdrop); lodgers();
      for (const c of [...crops].sort((p, q) => p.y - q.y)) {
        const up = Math.min(12, Math.max(0, c.t) * 0.35), shiver = c.t > c.full - 14 ? (tick % 2 ? 1 : -1) : Math.sin(tick / 7 + c.x) > 0.4 ? 1 : 0;
        clip(0, TOP, W, c.y - TOP, () => paint('sardine', c.x - 3 + shiver, c.y - up, { turn: 'up' }));
        rect(PAL.T, c.x - 5, c.y - 1, 11, 2); rect(PAL.t, c.x - 4, c.y - 2, 3); rect(PAL.t, c.x + 2, c.y - 2, 3);
      }
    },
    front() {
      for (const f of flying) env.paint('sardine', f.x + f.vx * env.a - 6, f.y + f.vy * env.a - 5, { flip: f.vx > 0, turn: f.vy < -2.4 ? 'up' : f.vy > 2.4 ? 'down' : false });
    },
    rain() { for (let i = 0; i < 30; i++) plant(rand(6, env.W - 6), rand(57, 63), -i * 3); },
  };
}
