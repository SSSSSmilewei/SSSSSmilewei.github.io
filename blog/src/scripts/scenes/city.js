// あさやけもゆうやけもないんだ：天桥栏杆后面是一整片蓝紫色的灯海。点一下，灯从那里亮开
import { hash, noise, rand, tint } from '../util.js';

const LAMPS = ['#23256a', '#3a3fa0', '#6066dc', '#9aa0ff', '#d8dbff'];

export default function city(env) {
  const { rect } = env;
  let lights = [], waves = [];
  const towerX = () => Math.round(env.W * (env.W < 220 ? 0.42 : 0.7));
  const shine = (x, y, r, k = 1) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (hash(i * 7 + j * 53 + x) < (1.15 - d * 1.2) * k) rect(d < 0.4 ? '#ffffff' : d < 0.65 ? '#c9d2ff' : '#6f79e8', x + i, y + j); } };

  function backdrop() {
    const { W, H, TOP, line } = env, t = towerX();
    lights = [];
    for (let y = TOP; y < 0; y++) for (let x = 0; x < W; x++) rect(tint(['#02021a', '#040530', '#070a4a', '#0a0e63'], (y - TOP) / 15 + noise(x / 20, y / 6) * 0.2, x, y), x, y);
    rect('#020208', 0, 0, W, 60);
    // 远处的楼：每栋明暗不同，窗户排成格子
    for (let x = 0, i = 0; x < W; i++) {
      const w = 5 + Math.floor(hash(i + 3) * 10), top = 5 + Math.floor(hash(i + 50) * 18), glow = hash(i + 90), step = hash(i + 7) > 0.6 ? 3 : 2;
      rect(glow > 0.7 ? '#0c0e34' : '#05061a', x, top, w - 1, 60);
      for (let y = top + 1; y < 56; y += 2) for (let k = 1; k < w - 1; k += step) { const h = hash(i * 311 + y * 37 + k); if (h < 0.3 + glow * 0.45) lights.push([x + k, y, tint(LAMPS, h * 1.1 + glow * 0.35, 0, 0)]); }
      x += w;
    }
    for (let i = 0; i < W * 1.6; i++) lights.push([Math.floor(hash(i + 1000) * W), 8 + Math.floor(Math.pow(hash(i + 3000), 1.4) * 46), hash(i + 5000) > 0.93 ? '#e0a8e8' : LAMPS[Math.floor(hash(i + 7000) * 4)]]);
    for (const [x, y, c] of lights) rect(c, x, y);
    // 天边那条光带
    for (let y = -9; y < 15; y++) for (let x = 0; x < W; x++) {
      const v = Math.exp(-Math.pow((y - 1 - noise(x / 34, 2) * 5) / 5.2, 2)) * (0.55 + noise(x / 11, y / 5) * 0.75) + (hash(x * 3 + y * 91) - 0.5) * 0.34;
      if (v > 0.3) rect(tint(['#2024a0', '#383ee0', '#6a70ff', '#a5aaff', '#e4e6ff'], (v - 0.3) * 1.15, x, y), x, y);
    }
    shine(Math.round(W * 0.05), 23, 13); shine(Math.round(W * 0.05), 38, 7, 0.7); shine(Math.round(W * 0.93), 46, 12, 0.9); shine(Math.round(W * 0.86), 49, 8, 0.6);
    for (let i = 0; i < 26; i++) { const r = i % 2, y = 20 + i * 1.5, l = 4 + hash(i) * 14; line(['#b06ae0', '#f0c0f8', '#6a4ad0'][i % 3], r ? W : 0, y, r ? W - l : l, y - l * 0.4); }
    // 正中那栋高楼：两条发蓝光的边
    rect('#04040c', t, TOP, 20, 52);
    for (let y = TOP; y < 36; y++) for (let k = 0; k < 4; k++) { const v = noise(k / 2, y / 3) * 0.7 + hash(k * 9 + y * 5) * 0.4; if (y > 2) rect(tint(['#1c1e90', '#3438e0', '#5c62ff', '#9aa0ff'], v, 0, 0), t - 1 + k, y); rect(tint(['#1c1e90', '#3438e0', '#5c62ff', '#9aa0ff'], v, 0, 0), t + 17 + k, y); }
    rect('#ffffff', t + 6, -11, 7, 2); rect('#8f96ff', t + 5, -9, 9); rect('#6066dc', t + 7, -4, 4);
    for (let i = 0; i < 12; i++) rect(hash(i) > 0.4 ? '#7a80f0' : '#c0c4ff', t + 5 + (i % 3) * 3, 10 + i * 2, 1 + hash(i + 6) * 3);
    // 桥面
    for (let y = 54; y < 79; y++) for (let x = 0; x < W; x++) rect(tint(['#343331', '#403f3c', '#4b4a47', '#565551', '#615f5b'], 0.78 - (y - 54) / 44 + (noise(x / 24, y / 3) - 0.5) * 0.7, x, y), x, y);
    for (let y = 79; y < H; y++) for (let x = 0; x < W; x++) rect(tint(['#050506', '#0b0b0c', '#131313'], noise(x / 18, y / 4) * 0.9, x, y), x, y);
    // 栏杆，两头往前折
    const edge = W * 0.1;
    for (let r = 0; r < 4; r++) for (let x = 0; x < W; x++) { const k = Math.max(0, edge - x, x - (W - edge)) / edge, y = 40 + r * 4 + k * (3 + r * 2.4); rect('#46474c', x, y); rect('#101013', x, y + 1, 1, 1 + (k > 0.4 ? 1 : 0)); }
    for (let x = edge; x <= W - edge + 1; x += (W - edge * 2) / Math.max(2, Math.round(W / 62))) { rect('#0a0a0c', x - 1, 38, 3, 19); rect('#46474c', x - 1, 38, 1, 18); }
  }
  const glow = (x, y) => waves.push({ x, y, r: 0 });

  return {
    tone: () => 'dark',
    cast() { const { W } = env, small = W < 220, lo = small ? 12 : W * 0.2, hi = W - 14; return [{ who: 'girl', x: small ? 24 : W * 0.57, y: 70, lo, hi }, { who: 'yaya', x: small ? 74 : W * 0.72, y: 69, lo, hi, flip: true }, { who: 'xian', x: small ? 50 : W * 0.64, y: 72, lo, hi }, { who: 'wang', x: small ? 104 : W * 0.8, y: 74, lo, hi }, ...(small ? [] : [{ who: 'radio', x: W * 0.9, y: 71, lo, hi }])]; },
    step() { for (const w of waves) w.r += 3; waves = waves.filter((w) => w.r < 170); if (env.every(200, 120)) glow(rand(0, env.W), rand(14, 40)); },
    click: glow,
    draw() {
      const { W, tick } = env;
      env.still('city', backdrop);
      env.clip(0, 5, W, 35, () => {
        const n = lights.length;
        for (let i = 0; i < n / 9; i++) { const l = lights[Math.floor(hash(i + (tick >> 2) * 13) * n)]; rect(hash(i) > 0.5 ? '#04040c' : '#ffffff', l[0], l[1]); }
        for (const w of waves) for (const [x, y] of lights) { const d = Math.hypot(x - w.x, (y - w.y) * 1.4); if (d < w.r && d > w.r - 26) rect(d > w.r - 9 ? '#ffffff' : '#a5aaff', x, y); }
      });
      for (let i = 0; i < W / 7; i++) if (hash(i + (tick >> 2)) > 0.6) rect('#ffffff', hash(i + 60 + (tick >> 2)) * W, -4 + hash(i + 80) * 9);
      if (tick % 24 < 12) rect('#ff5c7a', towerX() + 18, -15, 2, 1);
      const r = env.folk.get('radio'); if (r && tick % 16 < 8) rect('#c5d0ff', r.x + 8, r.y - 13 - (tick % 8), 2, 2);
    },
  };
}
