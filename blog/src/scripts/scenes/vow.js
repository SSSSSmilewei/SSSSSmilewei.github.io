// 誓言：碎掉的房间里，披着白布接住落下来的玻璃珠。每三颗想起一句
import { PAL } from '../sprites.js';
import { hash, rand } from '../stage.js';

const EACH = 3, LINES = 5, FLOOR = 84;

export default function vow(env) {
  const { rect, paint, blob } = env;
  let playing = false, got = 0, torn = 0, x = 0, to = 0, face = 1, next = 0, hurt = 0, glow = 0, falls = [];
  const area = () => { const w = Math.min(env.W - 8, 200); return { l: env.W < 220 ? 4 : Math.round(env.W * 0.96 - w), w }; };
  const clamp = (v) => { const { l, w } = area(); return Math.max(l + 14, Math.min(l + w - 12, v)); };
  x = to = clamp(env.W < 220 ? env.W / 2 : env.W * 0.72);

  // 不用路径填充：画布会把斜边磨糊，一行一行画才是像素
  const poly = (c, pts) => {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.round(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; if (y0 <= y !== y1 <= y) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)); });
      if (xs.length > 1) { const l = Math.round(Math.min(...xs)); rect(c, l, y, Math.max(1, Math.round(Math.max(...xs)) - l)); }
    }
  };
  // 四边形碎片，慢慢翻
  const shard = (cx, cy, r, turn, lit = '#eaf6ff') => {
    const p = [0, 1.9, 2.9, 4.4].map((a, i) => [Math.cos(a + turn) * r * (i % 2 ? 0.8 : 1.3), Math.sin(a + turn) * r * (i % 2 ? 0.8 : 1.3)]);
    poly('#0d1834', p.map(([a, b]) => [cx + a, cy + b])); poly(lit, p.map(([a, b]) => [cx + a * 0.6, cy + b * 0.6]));
  };

  function room() {
    const W = env.W, H = env.H;
    rect('#8fa9cf', 0, 0, W, H);
    // 往右倾的房间：窗光、墙、地板
    poly('#a9c1e2', [[W * 0.42, 0], [W, 0], [W, H], [W * 0.3, H]]);
    rect('#6f8cb8', W * 0.5, 14, 34, 27); rect('#4b689a', W * 0.5 + 3, 17, 28, 21); rect('#a9c1e2', W * 0.5 + 7, 21, 20, 13);
    poly('#dfeeff', [[W * 0.86, 0], [W, 0], [W, H], [W * 0.74, H]]);
    for (const k of [0.88, 0.94]) poly('#ffffff', [[W * k, 0], [W * k + 5, 0], [W * (k - 0.1) + 9, H], [W * (k - 0.1), H]]);
    for (let y = 66; y < H; y++) rect(y % 6 === 0 ? '#8ba6cc' : '#c9dcf2', 0, y, W);
    for (let i = 0; i < W / 14; i++) for (let y = 66; y < H; y++) if (((y - 66) / 6 | 0) % 2 === i % 2) rect('#8ba6cc', i * 14 + 20 - (y - 66) * 0.4, y);
    // 左边已经碎掉了，后面是夜空
    for (let y = 0; y < H; y++) { const e = W * 0.3 + Math.abs((y + 9) % 34 - 17) * 0.9 - y * 0.12; rect('#0d1834', 0, y, e); rect('#eaf6ff', e, y, 1); }
    for (let i = 0; i < W / 5; i++) if ((i + (env.tick >> 4)) % 6) rect(i % 5 ? '#4b689a' : '#dfeeff', hash(i) * W * 0.27, hash(i + 40) * H, 1 + (i % 9 === 0));
    for (let i = 0; i < 5; i++) shard(W * (0.05 + i * 0.075), 14 + hash(i + 3) * 66 + Math.sin(env.tick / 30 + i) * 3, 5 + (i % 3) * 2, i + env.tick / 90, '#8fa9cf');
  }

  // 白布：从头上披下来，往身后飘。跑起来飘得更开
  let blow = 0;
  function cloth() {
    const top = 49, d = -face;
    blow += ((Math.abs(to - x) > 1 ? 1 : 0.35) - blow) * 0.15;
    for (let j = 0; j < 34; j++) {
      const near = Math.min(12, 4 + Math.sqrt(j) * 2.6), flow = j < 5 ? 0 : (j - 5) * (0.5 + blow) + Math.sin(env.tick / 5 - j / 4) * 2.5 * blow;
      const far = near + flow, end = j > 28 ? (j - 28) * 3 * blow : 0;
      const l = d < 0 ? x - far : x - near, w = near + far - end;
      rect('#6f8cb8', l - 1, top + j, w + 2); rect('#ffffff', l, top + j, w);
      // 褶子
      if (j > 7) for (const k of [0.25, 0.5, 0.78]) if (flow * k > 3) rect('#c9dcf2', x + d * (near - 3 + flow * k), top + j, 2);
    }
    rect('#6f8cb8', x - 4, top - 1, 8);
    for (let i = 0; i < torn; i++) rect('#4b689a', x + d * (15 + i * 6), 68 + i * 3, 4, 3);
  }

  return {
    tone: () => 'dark',
    rate: 50,
    label: () => (playing ? 'giveUp' : 'start'),
    busy: () => playing || hurt > 0 || glow > 0 || falls.length > 0,
    move(d) { if (playing) to = clamp(to + d * 24); },
    get extra() { return playing ? [{ label: '←', name: 'left', run: () => this.move(-1) }, { label: '→', name: 'right', run: () => this.move(1) }] : []; },
    act() {
      if (playing) { playing = false; falls = []; env.say('vow'); return; }
      playing = true; got = torn = glow = 0; falls = []; next = 10; env.say('vowGo');
    },
    click(cx) { if (playing) to = clamp(cx); },
    step() {
      x = clamp(x); to = clamp(to);
      if (Math.abs(to - x) > 0.5) { face = Math.sign(to - x); x += face * Math.min(3.6, Math.abs(to - x)); }
      if (hurt) hurt--;
      if (glow) glow--;
      if (playing && --next <= 0) {
        const { l, w } = area(), bad = Math.random() < 0.42;
        // 碎片多半冲着人落，站着不动会被划破
        falls.push({ bad, x: clamp(bad && Math.random() < 0.6 ? x + rand(-8, 8) : l + rand(0, w)), y: -8, v: rand(1.3, 1.9) + got * 0.05, r: rand(0, 6) });
        next = Math.max(9, 20 - got * 0.6);
      }
      for (const f of falls) {
        f.y += f.v;
        if (!playing || f.done || f.y < 52 || f.y > 80 || Math.abs(f.x - x) > (f.bad ? 9 : 14)) continue;
        f.done = true;
        if (f.bad) {
          torn++; hurt = 8; env.beep(160, 0.2, { type: 'sawtooth' });
          if (torn >= 3) { playing = false; env.say('vowEnd', { n: Math.floor(got / EACH) }); env.refresh(); } else env.say('vowTorn', { left: 3 - torn });
        } else {
          got++; env.beep([523, 587, 659, 784, 880][got % 5], 0.3, { type: 'triangle', vol: 0.12 });
          if (got % EACH === 0) env.say(`vow${got / EACH}`);
          if (got === EACH * LINES) { playing = false; glow = 160; env.win('bead'); env.refresh(); }
        }
      }
      falls = falls.filter((f) => !f.done && f.y < FLOOR + 14);
    },
    draw() {
      room();
      cloth();
      env.girl(x - 10 + (hurt % 2 ? 2 : 0), 53, { flip: face > 0 });
      paint('cat', clamp(env.W < 220 ? env.W - 20 : env.W * 0.9), 70);
      for (const f of falls) if (f.bad) shard(f.x, f.y, 6, f.r + env.tick / 7); else paint('bead', f.x - 4, f.y - 4);
      // 想起来的誓言：五个气泡
      const { l, w } = area();
      for (let i = 0; i < LINES; i++) { const k = Math.min(1, Math.max(0, got / EACH - i)), bx = l + w - 8 - (LINES - 1 - i) * 12; blob('#4b689a', bx, 8, 4); blob(k === 1 ? PAL.w : '#a9c1e2', bx, 8, 3); if (k > 0 && k < 1) blob('#dfeeff', bx, 8, Math.round(k * 3)); if (k === 1) rect(PAL.r, bx - 1, 7, 3, 3); }
      if (glow) for (let i = 0; i < 24; i++) rect(i % 3 ? '#ffffff' : '#ff9ddb', l + hash(i) * w, (hash(i + 9) * 90 + env.tick) % 90, 2, 2);
    },
  };
}
