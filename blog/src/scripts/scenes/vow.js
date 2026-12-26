// 誓言：白布盖着一个人，另一个人站在她面前。房间从左边碎开，玻璃和珠子浮在半空
import { actor } from '../rig.js';
import { hash, noise, rand, tint } from '../util.js';

const LOOK = {
  day: { wall: ['#7f97bf', '#93abd0', '#a8bfdf', '#bdd1ea'], dark: '#5f779f', edge: '#3d5380', floor: ['#8fa8cc', '#a9c0de', '#c5d8ee', '#dfecf8'], seam: '#6f8ab4', ray: '#ffffff', glass: ['#c9dcf2', '#e8f3ff', '#ffffff'], cloth: ['#6f8bb8', '#a9c0de', '#dde9f6', '#ffffff'] },
  dusk: { wall: ['#8d7bab', '#a48fbd', '#bba5cd', '#d3bddb'], dark: '#6d5d8f', edge: '#4a3f70', floor: ['#a68fbb', '#c3a9cc', '#e0c4d8', '#f6dfe4'], seam: '#8b76a6', ray: '#fff4e8', glass: ['#f3cfd8', '#ffe8dc', '#fffaf0'], cloth: ['#a592bd', '#d6c2da', '#f3e6ee', '#ffffff'] },
  night: { wall: ['#14274c', '#1a315c', '#223d6e', '#2c4b82'], dark: '#0e1d3c', edge: '#081226', floor: ['#1a315c', '#27477a', '#3a6099', '#5a84bd'], seam: '#152a50', ray: '#8fb8e8', glass: ['#3a6099', '#7fa8da', '#cfe4fb'], cloth: ['#5f7db0', '#9db9de', '#d6e5f6', '#ffffff'] },
};
const VOID = ['#050914', '#0a1124', '#101b38', '#1a2a52', '#2a3f70'];

export default function vow(env) {
  const { rect, line, poly } = env;
  let gust = 0, chips = [], beads = [];
  const small = () => env.W < 220;
  const crack = (y) => env.W * (small() ? 0.2 : 0.53) + (Math.abs((((y + 16) * 1.7) % 38) - 19) - 9) * 0.9 + (hash(Math.floor((y + 16) / 11)) - 0.5) * 12 - (y > 60 ? (y - 60) * 0.7 : 0);
  const px = () => Math.round(env.W * (small() ? 0.4 : 0.68));

  function room() {
    const { W, H, TOP, phase } = env, c = LOOK[phase], q = (k) => W * (small() ? 0.1 + k * 0.9 : k);
    const floorAt = (x) => 60 - (x - W * 0.5) * 0.05;
    for (let x = 0; x < W; x++) for (let y = TOP; y < H; y++) {
      const f = floorAt(x);
      if (y < f) rect(tint(c.wall, 0.25 + noise(x / 40, y / 40) * 0.4 + (x / W) * 0.3 - (y < 0 ? 0.15 : 0), x, y), x, y);
      else rect(tint(c.floor, 0.2 + noise(x / 26, y / 9) * 0.3 + (x / W - 0.5) * 0.9, x, y), x, y);
    }
    // 地砖往一个方向斜过去
    for (let i = -12; i < 26; i++) line(c.seam, W * 0.5 + i * 15, floorAt(W * 0.5 + i * 15), W * 0.5 + i * 27 - 50, H);
    for (const k of [6, 14, 25]) line(c.seam, W * 0.4, floorAt(W * 0.4) + k, W, floorAt(W) + k);
    line(c.edge, 0, floorAt(0), W, floorAt(W)); line(c.dark, 0, floorAt(0) - 3, W, floorAt(W) - 3);
    line(c.dark, W * 0.4, -6, W, 0);
    // 门框和关着的电视
    const d = q(0.575);
    poly(c.dark, [[d, TOP], [d + 13, TOP], [d + 8, floorAt(d)], [d - 6, floorAt(d)]]); line(c.edge, d + 13, TOP, d + 8, floorAt(d)); line(c.edge, d, TOP, d - 6, floorAt(d)); line(c.wall[3], d + 6, TOP, d + 1, floorAt(d));
    const v = q(0.63); poly(c.edge, [[v, 16], [v + 28, 13], [v + 26, 41], [v - 2, 44]]); poly((x, y) => tint([c.dark, c.wall[0], c.wall[1]], noise(x / 12, y / 12) + (y - 18) / 90, x, y), [[v + 3, 19], [v + 25, 17], [v + 23, 37], [v + 1, 39]]); poly(c.edge, [[v + 9, 43], [v + 15, 42], [v + 15, 47], [v + 8, 48]]); line(c.edge, v - 6, 49, v + 30, 46);
    // 右边一整面落地窗，光斜着泼进来
    const g = q(0.88);
    poly((x, y) => tint(c.glass, 0.35 + noise(x / 16, y / 20) * 0.5 + (x - g) / 130, x, y), [[g, TOP], [W, TOP], [W, H], [g - 6, floorAt(g) + 4], [g - 6, 40]]);
    for (const k of [0, 15, 30, 46]) line(c.edge, g + k, TOP, g + k - 7, H, 1);
    for (const [a, w] of [[0, 11], [20, 7], [36, 16], [62, 10]]) poly((x, y) => ((x + y) & 1 || (x * 3 + y) % 7 < 2 ? c.ray : null), [[g + 34 - a * 0.55, TOP], [g + 34 - a * 0.55 + w, TOP], [g - 38 - a + w, H], [g - 52 - a, H]]);
    // 左边碎掉了，外面是黑的
    for (let y = TOP; y < H; y++) for (let x = 0, e = crack(y); x < e; x++) rect(tint(VOID, noise(x / 17, y / 14) * 1.25 - 0.28 + (hash(x * 7 + y * 77) > 0.985 ? 0.5 : 0), x, y), x, y);
    for (let i = 0; i < 9; i++) line('#0c1730', -20 + i * 40, H, W * 0.25 + i * 24, 58); for (const y of [64, 74, 87]) for (let x = 0; x < crack(y); x++) if (hash(x + y) > 0.2) rect('#0c1730', x, y + x * 0.03);
    // 裂纹：一格一格像蜂窝
    let last = null;
    for (let y = TOP; y <= H; y += 8) {
      const e = crack(y); if (last) { line('#04070f', last[0] + 1, last[1], e + 1, y, 2); line('#eaf4ff', last[0], last[1], e, y); }
      const a = [e - 13 - hash(y + 3) * 12, y + 3 - hash(y) * 8], b = [a[0] - 12 - hash(y + 9) * 14, a[1] + 8]; line('#5f7db0', e, y, a[0], a[1]); line('#37507f', a[0], a[1], b[0], b[1]); if (last) line('#37507f', a[0], a[1], last[2], last[3]);
      line('#4f6ea3', e, y, e + 5 + hash(y + 5) * 9, y - 3 + hash(y + 6) * 8); last = [e, y, a[0], a[1]];
    }
  }
  // 玻璃碎片：黑边很粗，里面还映着房间
  function shard(x, y, r, turn, key) {
    const p = [0.1, 1.5, 2.4, 3.9, 5.1].slice(0, 4 + (key % 2)).map((a, i) => [Math.cos(a + turn) * r * (0.75 + hash(key * 7 + i) * 0.6), Math.sin(a + turn) * r * (0.55 + hash(key * 5 + i) * 0.5)]);
    const at = (k, ox = 0, oy = 0) => p.map(([a, b]) => [x + a * k + ox, y + b * k + oy]), c = LOOK[env.phase];
    poly('#04070f', at(1, 1, 2)); poly('#1d2b4a', at(1)); poly('#eaf4ff', at(0.84));
    poly((i, j) => (noise((i - x) / 3 + key, (j - y) / 3) > 0.52 ? c.wall[1] : c.glass[1]), at(0.66));
  }
  function bead(x, y, r) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r + 0.2) rect(d > r - 0.9 ? '#dff0ff' : j > i + r * 0.3 ? '#17274a' : noise((i + x) / 3, (j + y) / 3) > 0.5 ? '#5f86bd' : '#a9d0f2', x + i, y + j); }
    rect('#ffffff', x - r / 2, y - r / 2, Math.max(1, r / 3), Math.max(1, r / 3));
  }
  // 白纱：从头顶披下来，往身后拖得很长，被风一阵阵吹起来。她自己完整地站在前面
  function train(x, y) {
    const c = LOOK[env.phase].cloth, blow = 1 + Math.sin(env.tick / 26) * 0.2 + gust, ink = env.phase === 'night' ? '#223d6e' : '#24396a';
    const edge = (j) => [x - 8 - Math.pow(Math.max(0, j - 3), 1.2) * 0.92 * blow - Math.sin(env.tick / 6 - j / 5) * 2.2 * Math.min(1, j / 14), x + 9 + Math.min(3, j * 0.1)];
    for (let j = 0; j < 38; j++) {
      const [l, r] = edge(j);
      for (let i = Math.round(l); i < r; i++) {
        const k = (i - l) / (r - l), hem = 30 + Math.sin(k * 9 + env.tick / 12) * 2.6 - (1 - k) * 5 * blow;
        if (j > hem + 1) continue;
        rect(j > hem || i === Math.round(l) ? ink : tint(c, 0.52 + k * 0.3 + Math.sin(k * 17 + j * 0.13 - env.tick / 10) * 0.24 * Math.min(1, j / 9), i, y + j), i, y + j);
      }
    }
  }
  function bride(x, y, t, o) {
    train(x - 1, y - 32);
    actor(env.ctx, 'yaya', 'give', t, x, y, { ...o, flip: true, wear: 'bride' });
    env.paint('bouquet', x + 3, y - 16);
    // 头纱：半透明，头发还看得见
    const c = LOOK[env.phase].cloth[3], ink = '#8ea6ca', top = y - 34;
    for (let j = 0; j < 27; j++) { const w = j < 6 ? Math.sqrt(1 - ((6 - j) / 7) ** 2) * 11.5 : 11.5 + (j - 6) * 0.15, r = j < 3 ? w : j < 6 ? 6 - j : -6 - Math.min(4, (j - 6) * 0.5); for (let i = -Math.round(w); i < r; i++) if (j < 2 || (i + j) % 2 === 0 || i < -w + 2) rect(i <= -Math.round(w) ? ink : c, x + i - 0.5, top + j); }
    for (let i = -8; i <= 8; i += 2) { rect('#ffffff', x + i, top + 2, 2, 2); rect('#ffb9c6', x + i, top + 2); }
  }
  const float = () => { const n = small() ? 5 : 11; return Array.from({ length: n }, (_, i) => ({ x: env.W * (0.03 + hash(i + 2) * (small() ? 0.24 : 0.62)), y: 46 + hash(i + 21) * 44 + Math.sin(env.tick / 34 + i * 2) * 3 })); };

  return {
    tone: () => 'dark',
    cast() { const { W } = env, x = px(), sm = small(), lo = sm ? 40 : W * 0.58, hi = W - 14; return [{ who: 'yaya', x, y: 93, stay: true, home: x, flip: true, skin: bride }, { who: 'girl', x: x + 27, y: 92, stay: true, pose: 'hold', home: x + 27 }, { who: 'xian', x: sm ? W - 18 : W * 0.92, y: 92, lo: x + 44, hi }, { who: 'wang', x: sm ? 26 : W * 0.86, y: 94, lo: sm ? 20 : lo, hi }]; },
    step() {
      gust *= 0.95;
      for (const s of [...chips, ...beads]) { s.x += s.vx; s.y += s.vy; s.vx *= 0.96; s.vy = s.vy * 0.96 - 0.01; s.t++; }
      chips = chips.filter((s) => s.t < 130); beads = beads.filter((s) => s.t < 150);
    },
    click(x, y) {
      gust = 0.8; env.puff(x, y, ['#ffffff', '#cfe4fb', '#ffb9c6'], 16, { g: 0.01, life: 40 });
      for (let i = 0; i < 5; i++) chips.push({ x, y, vx: rand(-2.4, 1.6), vy: rand(-1.8, 1.4), r: rand(3, 6), t: 0, key: Math.floor(rand(0, 99)) });
      beads.push({ x, y, vx: rand(-1.4, 0.4), vy: -1, r: 3, t: 0 });
    },
    draw() {
      const { W, tick } = env;
      env.still('room', room);
      for (let i = 0; i < W / 5; i++) { const k = (hash(i) + tick / 1400) % 1, on = (i + (tick >> 3)) % 7; if (on) rect(on > 4 ? '#ffffff' : '#9db9de', k * W * 0.72, 40 + Math.sin(k * 9 + i % 3) * 26 + hash(i + 8) * 26, i % 11 ? 1 : 2); }
    },
    front() {
      const { tick } = env;
      if (!env.calm) float().forEach((f, i) => { if (i % 5 < 2) shard(f.x, f.y, 6 + (i % 3) * 2.5, i + Math.sin(tick / 60 + i) * 0.5, i + 3); else bead(Math.round(f.x), Math.round(f.y), 2 + (i % 3)); });
      for (const s of chips) shard(s.x + s.vx * env.a, s.y + s.vy * env.a, s.r, s.t / 14 + s.key, s.key);
      for (const b of beads) bead(Math.round(b.x), Math.round(b.y), b.r);
    },
  };
}
