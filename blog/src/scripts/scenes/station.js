// きさらぎ駅：灯太亮，站牌读不出来，整个站台都在拧。车从看不见的那头开过来
import { hash, noise, rand, tint } from '../util.js';

const HY = 42;

export default function station(env) {
  const { rect } = env;
  let out = null;
  let bumps = [], train = -0.9;
  const vx = () => env.W * (env.W < 220 ? 0.6 : 0.66);
  const lamp = () => [Math.round(env.W * (env.W < 220 ? 0.78 : 0.82)), -4];
  const t = () => env.tick / 26;
  const dy = (x) => (Math.sin(x / 26 + t()) * 3.4 + Math.sin(x / 11 - t() * 1.3) * 1.5) * (0.6 + (x / env.W) * 0.7) + bumps.reduce((a, b) => a + Math.sin((x - b.x) / 5 - b.t / 2) * b.k * Math.exp(-Math.abs(x - b.x) / 30), 0);
  const dx = (y) => Math.sin(y / 13 - t() * 0.8) * 4.5 * (0.35 + (y + 16) / 112) + bumps.reduce((a, b) => a + Math.sin((y - b.y) / 5 - b.t / 2) * b.k * 0.8 * Math.exp(-Math.abs(y - b.y) / 22), 0);

  function platform() {
    const { W, H, TOP, poly, line, text } = env, v = vx(), [lx, ly] = lamp();
    rect('#02030a', 0, TOP, W, H - TOP);
    // 夜空被一盏灯照成蓝色
    for (let y = TOP; y < HY + 8; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - lx, (y - ly) * 1.25); rect(tint(['#01020a', '#030716', '#071230', '#0d2358', '#17409a', '#3f7fdc', '#a9d8ff', '#ffffff'], Math.exp(-d / 34) * 1.05 + (noise(x / 14, y / 10) - 0.5) * 0.12, x, y), x, y); }
    for (let i = 0; i < 9; i++) line(i % 3 ? '#10204c' : '#1d3a7c', hash(i) * W * 0.4, TOP, v + hash(i + 4) * 60, 22 + hash(i + 8) * 16);
    for (const x of [0.12, 0.34, 0.5]) { rect('#04060f', W * x, -10 + x * 40, 2, 60); rect('#0d1a3c', W * x - 7, -4 + x * 40, 16); }
    for (let x = 0; x < W; x++) rect('#02030a', x, 33 - noise(x / 9, 6) * 9 + Math.abs(x - v) / 90, 1, 20);
    for (let i = 0; i < W / 2.2; i++) { const c = Math.floor(hash(i >> 3) * 14), x = (c / 14) * W * 0.8 + hash(i + 40) * 16, y = 29 + Math.floor(hash(i + 60) * 7) * 2; rect(['#8fd8ff', '#3f7ad0', '#ffffff', '#1f4aa0'][i % 4], x, y, 1 + (i % 3 ? 0 : 1)); }
    // 路基、枕木、铁轨
    poly((x, y) => tint(['#090706', '#17100d', '#2a1c15', '#443024', '#6a4c38'], noise(x / 5, y / 3) * 0.9 + hash(x * 11 + y * 3) * 0.2 - 0.12, x, y), [[v, HY], [v + 4, HY], [W * 0.5, H + 1], [-10, H + 1], [-10, 56]]);
    for (const [a, b] of [[-0.42, -0.12], [0.06, 0.34]]) {
      for (let i = 0; i < 15; i++) { const k = Math.pow(i / 15, 2.2), y = HY + k * 58; line('#0a0605', v + (W * a - 6 - v) * k, y, v + (W * b + 6 - v) * k, y, 2); line('#33231a', v + (W * a - 6 - v) * k, y + 1, v + (W * b + 6 - v) * k, y + 1); }
      for (const e of [a, b]) { line('#4b5b86', v, HY + 1, W * e, H + 1, 2); line('#dfeaff', v, HY, W * e, H); }
    }
    // 站台：盲道白得发亮
    poly('#05070f', [[v + 3, HY], [W * 0.43, H + 1], [W * 0.5, H + 1], [v + 5, HY]]);
    poly((x, y) => tint(['#0a0f24', '#121a38', '#1d2850', '#33437a', '#6f86c0'], 0.15 + noise(x / 12, y / 4) * 0.55 + Math.exp(-Math.hypot(x - lx, (y - 60) * 2) / 60) * 0.45, x, y), [[v + 5, HY], [W * 0.5, H + 1], [W + 2, H + 1], [W + 2, 50]]);
    for (let y = HY; y < H; y++) { const k = (y - HY) / (H - HY), a = v + 6 + (W * 0.52 - v - 6) * k, w = 2 + k * W * 0.1; for (let x = Math.round(a); x < a + w; x++) rect(Math.floor(((x - a) / w) * 5) % 2 && w > 9 ? '#a9b8dc' : hash(x + y * 9) > 0.86 ? '#c3cfea' : '#eef4ff', x, y); if (Math.floor(Math.pow(k, 0.5) * 16) % 2 && k > 0.1) rect('#8797c4', a, y, w * 0.18); }
    // 灯
    env.blob('#ffffff', lx, ly, 6); rect('#ffffff', lx - 13, ly - 1, 27, 3); for (let i = 0; i < 16; i++) rect('#dff2ff', lx - i, ly + 5 + i, 1);
    poly('#24345e', [[lx - 18, 6], [lx - 3, 2], [lx - 1, 9], [lx - 16, 14]]); poly('#7f9ad0', [[lx - 17, 8], [lx - 4, 4], [lx - 3, 7], [lx - 16, 12]]);
    // 站牌
    const s = W - (W < 220 ? 20 : 34);
    poly('#0b1430', [[s - 5, TOP], [s - 2, TOP], [s - 1, 72], [s - 4, 72]]); poly('#2f62d0', [[s - 2, 0], [s + 19, -5], [s + 19, 56], [s - 2, 50]]); poly('#dfe7f7', [[s, 5], [s + 17, 1], [s + 17, 50], [s, 45]]);
    ['縫', '阪', '繧'].forEach((c, i) => text(c, s + 3, 6 + i * 13, '#141b36')); poly('#17409a', [[s - 2, 51], [s + 19, 57], [s + 19, 62], [s - 2, 55]]);
  }
  // 列车：从尽头变大，贴着左边冲过去
  function drawTrain() {
    const { W, line } = env, v = vx();
    for (let x = 0; x < v; x++) {
      const u = (v - x) / (v + 6), a = train + env.a * (train > 0 ? 0.03 : 0.012), b = a - 0.75; if (u > a || u < b || u < 0.01) continue;
      const top = 37 - u * 44, bot = HY + 1 + u * 40, h = bot - top, z = (Math.log(u + 0.02) * 5 + train * 9) % 1, k = z < 0 ? z + 1 : z;
      rect('#101c44', x, top, 1, h); rect('#3f66c8', x, top + h * 0.08, 1, h * 0.1); rect('#dfe9ff', x, top + h * 0.72, 1, Math.max(1, h * 0.05));
      if (k > 0.22) rect(k > 0.82 ? '#0a1230' : hash(Math.floor(u * 40)) > 0.12 ? '#fff0b8' : '#ffffff', x, top + h * 0.26, 1, h * 0.34);
      if (a - u < 0.02) line('#ffffff', x, top + h * 0.3, x, bot - h * 0.1);
    }
  }

  return {
    tone: () => 'dark',
    warp: (x, y) => [dx(y), dy(x)],
    cast() { const { W } = env, small = W < 220, lo = small ? 16 : W * 0.5, hi = W - (small ? 24 : 40), at = (k) => (x) => k + Math.round(dy(x) * 0.4); return [{ who: 'girl', x: small ? 40 : W * 0.62, y: at(91), lo, hi }, { who: 'yaya', x: small ? 78 : W * 0.7, y: at(90), lo, hi, flip: true }, { who: 'xian', x: small ? 20 : W * 0.55, y: at(92), lo, hi }, { who: 'wang', x: small ? 98 : W * 0.78, y: at(93), lo, hi }]; },
    step() { for (const b of bumps) { b.t++; b.k *= 0.96; } bumps = bumps.filter((b) => b.k > 0.3); train += train > 0 ? 0.03 : 0.012; if (train > 1.9) train = -1.1; if (env.every(170, 80)) bumps.push({ x: rand(0, env.W), y: rand(10, 80), t: 0, k: 5 }); },
    click(x, y) { bumps.push({ x, y, t: 0, k: 11 }); if (train < 0) train = 0.01; },
    draw() {
      const { W, H, TOP, ctx } = env, h = H - TOP;
      if (out?.width !== W) out = ctx.createImageData(W, h);
      env.still('platform', platform); drawTrain();
      // 每个像素去旁边一点的地方取颜色，整张画面就拧起来了。直接搬数据，比一条条贴快得多
      const from = ctx.getImageData(0, 0, W, h), a = new Uint32Array(from.data.buffer), b = new Uint32Array(out.data.buffer);
      const ys = Array.from({ length: W }, (_, x) => dy(x));
      for (let y = 0; y < h; y++) { const s = Math.round(dx(y + TOP)); for (let x = 0; x < W; x++) { const u = Math.max(0, Math.min(W - 1, x - s)), v = Math.max(0, Math.min(h - 1, y - Math.round(ys[u]))); b[y * W + x] = a[v * W + u]; } }
      ctx.putImageData(out, 0, 0);
    },
  };
}
