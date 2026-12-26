// 骗你的，我们不去看电影。脱下你的鞋子吧，我们要穿过溪流了
import { hash, noise, rand, tint } from '../util.js';

const LEAF = ['#070d08', '#0e1a0f', '#172b18', '#234020', '#355c28', '#527f30', '#7da83c', '#aed158', '#dcec8c'];
const MOSS = ['#1c2a12', '#33491a', '#527022', '#7a9c2c', '#a5c63e', '#cfe367'];
const SHORE = 47, GAP = 25;

export default function stream(env) {
  const { rect, line } = env;
  let at = 1, dir = 1, hop = 1, rest = 30, rings = [], leaves = [];
  const bank = () => Math.round(env.W * (env.W < 220 ? 0.22 : 0.5));
  const count = () => Math.max(3, Math.floor((env.W * 0.86 - bank()) / GAP));
  const spot = (i) => ({ x: bank() + i * GAP, y: i <= 0 || i >= count() ? 80 : 81 + Math.round(hash(i + 4) * 3) });
  // 两个人一前一后跳石头，一步之间的位置由 hop 决定
  const place = (i, a) => { const k = Math.min(1, hop + (hop < 1 ? 0.12 * a : 0)), p = spot(i - (hop < 1 ? dir : 0)), q = spot(i); return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k - Math.sin(k * Math.PI) * 10, hop < 1 ? 'leap' : 'stand', dir > 0]; };
  const deep = (x, y) => tint(['#0c110c', '#161d15', '#222c20', '#33392a', '#4b4c36', '#6b6a4c'], noise(x / 26, y / 4) * 0.95 - 0.1 + (y - SHORE) / 260, x, y);

  // 长满青苔的石头：上面亮，底下是湿的
  function rock(cx, cy, w, h, key) {
    for (let x = -w; x <= w; x++) { const top = Math.sqrt(1 - (x / w) ** 2) * h * (0.75 + noise((x + key * 9) / 6, key) * 0.5); for (let y = -Math.round(top); y < 4; y++) rect(y > 0 ? (y === 3 ? '#c9d6cc' : '#120f0b') : tint(MOSS, 0.86 - ((y + top) / (h + 1)) * 0.75 + (noise((x + key) / 3, y / 3) - 0.5) * 0.8, x, y), cx + x, cy + y); }
  }
  function forest() {
    const { W, H, TOP } = env;
    for (let y = TOP; y < SHORE + 4; y++) for (let x = 0; x < W; x++) {
      const k = x / W, sun = Math.max(0, k - 0.62) * 1.3 * (1 - (y + 16) / 90) + Math.max(0, 0.1 - k) * 3 * (1 - (y + 16) / 40), low = y > 30 ? (y - 30) / 90 : 0;
      rect(tint(LEAF, noise(x / 13, y / 9) * 0.62 + noise(x / 3.2, y / 2.4 + 50) * 0.42 - 0.24 + sun + low, x, y), x, y);
    }
    for (let i = 0; i < W / 22; i++) { const x = hash(i + 5) * W, l = (hash(i + 9) - 0.5) * 40; line(i % 3 ? '#0a0f09' : '#2a2a1c', x, TOP, x + l, 40, 1 + (i % 3)); line('#0a0f09', x + l * 0.4, 6, x + l * 0.4 + (hash(i + 2) - 0.5) * 60, -8 + hash(i) * 14); if (i % 4 === 0) line('#6d6a50', x + 1, TOP, x + l + 1, 40); }
    // 树枝垂下来的亮叶子
    for (let i = 0; i < W * 1.1; i++) { const r = hash(i) > 0.35, x = r ? W - Math.pow(hash(i + 3), 1.6) * W * 0.3 : Math.pow(hash(i + 3), 1.8) * W * 0.16, y = TOP + Math.pow(hash(i + 13), 1.3) * (r ? 50 : 22); rect(LEAF[6 + (i % 3)], x, y, 2 + (i % 2)); }
    for (let y = SHORE; y < H; y++) for (let x = 0; x < W; x++) if (y > SHORE + noise(x / 12, 1) * 5) rect(deep(x, y), x, y);
    for (const [k, y, w, h] of [[0.03, 55, 20, 7], [0.2, 51, 12, 4], [0.33, 53, 9, 3], [0.62, 50, 15, 5], [0.8, 52, 22, 6], [0.97, 56, 20, 9]]) rock(Math.round(W * k), y, w, h, k * 100);
    rock(Math.round(W * 0.13), 70, 26, 9, 31); rock(Math.round(W * 0.95), 92, 34, 16, 47); rock(bank() - 26, 95, 42, 18, 12);
  }
  // 小瀑布一样的急流
  const RAPIDS = [[0.1, 0.46, 58], [0.3, 0.75, 66], [0, 0.2, 80], [0.55, 1, 62], [0.6, 0.98, 93]];

  return {
    tone: () => 'dark',
    wet: (x) => (x > bank() + 10 && x < env.W * 0.84 ? 82 : 0),
    splash: (x, y) => { rings.push({ x, y, t: 0 }, { x, y, t: -5 }); env.puff(x, y, ['#e9f3ee', '#ffffff', '#a9c0b4'], 16, { v: 2.2, g: 0.2, life: 16 }); },
    front() { const a = env.folk.get('girl'); if (!env.folk.busy('girl')) { const [x, y, , flip] = place(at, env.a); env.paint('bouquet', x + (flip ? 1 : -12), y - 18); } else env.paint('bouquet', a.x - 5, a.y - 41); },
    cast() {
      const { W } = env, small = W < 220, b = bank(), rock = small ? W - 14 : W * 0.95;
      return [{ who: 'girl', x: b, y: 80, wear: 'jacket', guide: (a) => place(at, a) }, { who: 'yaya', x: b, y: 80, wear: 'barefoot', guide: (a) => place(at - 1, a) }, { who: 'xian', x: rock, y: 79, lo: rock - 12, hi: Math.min(W - 10, rock + 10), home: rock }, { who: 'wang', x: b - 26, y: 80, lo: Math.max(8, b - 50), hi: b - 8 }, { who: 'shoes', x: b - 40, y: 86, lo: 4, hi: b - 6 }];
    },
    step() {
      this.walk();
      for (const l of leaves) { l.t++; l.x -= 0.4 + Math.sin(l.t / 8) * 0.6; if (l.y < l.sea) l.y += 0.6; }
      leaves = leaves.filter((l) => l.t < 260 && l.x > -4);
    },
    /** 两个人踩着石头过河 */
    walk() {
      for (const r of rings) r.t++;
      rings = rings.filter((r) => r.t < 16);
      if (hop < 1) { hop = Math.min(1, hop + 0.12); if (hop === 1) for (const i of [at, at - 1]) if (i > 0 && i < count()) { const s = spot(i); rings.push({ ...s, t: 0 }); env.puff(s.x, s.y, ['#e9f3ee'], 4, { v: 1, g: 0.2, life: 10 }); } return; }
      if (--rest > 0) return;
      if (at >= count() + 1) dir = -1; else if (at <= 0) dir = 1;
      at += dir; hop = 0; rest = at <= 0 || at >= count() + 1 ? 70 : 14 + rand(0, 10);
    },
    click(x, y) {
      if (y > SHORE + 4) { rings.push({ x, y, t: 0 }, { x, y, t: -5 }); env.puff(x, y, ['#e9f3ee', '#ffffff', '#a9c0b4'], 14, { v: 2, g: 0.2, life: 16 }); } else for (let i = 0; i < 9; i++) leaves.push({ x: x + rand(-14, 14), y: y + rand(-6, 6), sea: rand(54, 92), t: 0 });
    },
    draw() {
      const { W, tick, phase } = env, n = count();
      env.still('forest', forest);
      for (let i = 0; i < W / 3; i++) { const y = 56 + hash(i + 12) * 38, x = (hash(i) * W - tick * (0.2 + (y - 50) / 90)) % W; rect(i % 4 ? '#4f5a48' : '#8fa294', x < 0 ? x + W : x, y, 3 + (i % 5)); }
      for (const [a, b, y] of RAPIDS) for (let i = 0; i < ((b - a) * W) / 2.4; i++) { const k = (hash(i + y) + tick * 0.006 * (0.6 + hash(i + 40))) % 1, x = W * (b - (b - a) * k), v = Math.sin(k * 3.14); if (hash(i + y * 3) < v) rect(i % 3 ? '#cfdcd4' : '#ffffff', x, y + Math.sin(k * 11 + y) * 2 + hash(i + 70) * 5 - 2, 2 + (i % 4)); }
      // 石头和两岸
      for (let i = 1; i < n; i++) { const s = spot(i), down = hop === 1 && (i === at || i === at - 1) ? 1 : 0; rect('#dbe8df', s.x - 9 + (tick % 8 < 4 ? 1 : 0), s.y + 6, 18); rect('#1a1712', s.x - 8, s.y + 1 + down, 17, 5 - down); rect('#57584a', s.x - 7, s.y + down, 15, 3); rect('#83846c', s.x - 6, s.y + down, 11); rect(MOSS[4], s.x - 6, s.y - 1 + down, 6, 2); rect(MOSS[3], s.x + 1, s.y + down, 5); }
      if (phase !== 'day') env.shade(phase === 'night' ? '#5f74ac' : '#ffd2b0');
      for (const r of rings) if (r.t > 0) { const w = 3 + r.t; for (const s of [-1, 1]) { rect('#e9f3ee', r.x + s * w - 1, r.y + 3, 3); rect('#e9f3ee', r.x + s * w * 0.6 - 1, r.y + 1, 2); rect('#e9f3ee', r.x + s * w * 0.6 - 1, r.y + 5, 2); } }
      for (const l of leaves) rect(l.t % 10 < 5 ? '#aed158' : '#7da83c', l.x, l.y, 2, l.y < l.sea ? 1 + (l.t % 10 < 5 ? 1 : 0) : 1);
    },
  };
}
