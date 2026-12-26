// 栈桥：她自己在钓鱼，钓上来就放掉。点水面有鱼跳，点小岛会从土里长出沙丁鱼
import { PAL } from '../sprites.js';
import { SKY, hash, pick, rand } from '../util.js';

const H = 96;
const SEA = 58;
const WATER = {
  day: ['#7cc3ee', '#5fb0e4', '#4a9bd6', '#3a87c4'],
  dusk: ['#b8a5dc', '#8f95d4', '#6e86c8', '#5273b4'],
  night: ['#2a5488', '#214674', '#1a3a64', '#143055'],
};
const FOAM = { day: '#e9f8ff', dusk: '#ffe6ef', night: '#6fa4d6' };
const CATCH = ['sardine', 'goldfish', 'puffer', 'bottle', 'moon', 'goldfish'];

export default function pier(env) {
  const { ctx, rect, blob, paint } = env;
  let jumpers = [], sprouts = [], rings = [], shoot = null, shake = 0;
  let rod = { state: 'idle', t: 30 };

  const spots = () => {
    const isle = Math.min(110, Math.round(env.W * 0.3));
    const girlX = env.W - isle - 34;
    return { isle, isleX: env.W - isle, girlX, girlY: SEA - 24, bobX: girlX - 20, bobY: SEA + 13 };
  };
  /** 小岛在 x 处的地面高度 */
  const ground = (x) => { const { isle, isleX } = spots(), k = x - isleX; return Math.round(SEA - 2 - 13 * Math.sin(Math.min(1, (k / isle) * 1.5) * Math.PI / 2) + Math.sin(k / 5)); };

  function drawSky() {
    const { W, tick, phase } = env;
    env.bands(SKY[phase], env.TOP, SEA);
    if (phase === 'night') {
      env.stars(SEA - 10);
      // 「そらの うえから ビルがたつ」：楼从天上长下来
      for (let i = 0, x = W * 0.42; x < W * 0.7; i++) {
        const bw = 6 + Math.floor(hash(i + 31) * 7), bh = 12 + Math.floor(hash(i + 77) * 20 + Math.sin(tick / 40 + i) * 1.5);
        rect('#1d3a69', x, env.TOP, bw, bh);
        for (let wy = 2; wy < bh - 2; wy += 3) for (let wx = 1; wx < bw - 1; wx += 2) if (hash(i * 97 + wy * 13 + wx) > 0.55 && (hash(i + wy + wx) * 90 + (tick >> 2)) % 90 > 4) rect('#ffd97a', x + wx, env.TOP + wy);
        x += bw + 1;
      }
      if (shoot) for (let i = 0; i < 9; i++) rect(i ? '#a9c6e4' : '#ffffff', shoot.x - 5 * env.a + i * 2, shoot.y + 2.5 * env.a - i, 2, 1);
    }
    paint(phase === 'night' ? 'moon' : 'sun', W * 0.8, phase === 'dusk' ? 30 : 4);
    const pal = phase === 'night' ? { w: '#2c4f82', W: '#234270' } : phase === 'dusk' ? { w: '#ffeaf3', W: '#eebfd8' } : PAL;
    [[0.1, 20, 0.05], [0.3, 4, 0.03], [0.42, 34, 0.08], [0.66, 14, 0.04], [0.92, 38, 0.06]].forEach(([p, y, v]) => {
      const span = W + 30;
      paint('cloud', ((p * span + tick * v) % span) - 26, y, { pal });
    });
  }

  function drawWater() {
    const { W, tick, phase } = env;
    const c = WATER[phase], foam = FOAM[phase];
    [0, 5, 14, 26].forEach((y, i) => rect(c[i], 0, SEA + y, W, H));
    for (let y = SEA + 1; y < H; y += 3) {
      const depth = (y - SEA) / (H - SEA);
      const step = Math.floor(tick * (0.12 + depth * 0.2));
      for (let i = 0; i < W / 16 + 2; i++) {
        const len = 2 + Math.floor(hash(i * 7 + y) * (3 + depth * 6));
        const x = ((i * 16 + hash(i + y * 3) * 14 + step * (y % 2 ? 1 : -1)) % (W + 16) + W + 16) % (W + 16) - 8;
        rect(hash(i * 3 + y) > 0.72 ? foam : c[Math.max(0, Math.floor(depth * 4) - 1)], x, y, len);
      }
    }
    if (phase !== 'day') {
      const mx = W * 0.8 + 5;
      for (let y = SEA + 1; y < SEA + 24; y += 2) { const w = 3 + Math.floor(hash(y + (tick >> 3)) * 7); rect(phase === 'night' ? '#e8d48a' : '#ffe2b8', mx - w / 2, y, w); }
    }
  }

  function drawIsle() {
    const { W, tick, phase, season } = env;
    const { isle, isleX, girlX, girlY } = spots();
    const dark = phase === 'night';
    const grass = dark ? '#3f7f73' : PAL.g, grass2 = dark ? '#2e6262' : PAL.G, soil = dark ? '#5a4a52' : PAL.t, soil2 = dark ? '#443843' : PAL.T;
    for (let x = 0; x < isle; x++) {
      const t = x / isle;
      const top = ground(isleX + x);
      rect(soil, isleX + x, top, 1, SEA + 6 - top);
      rect(grass, isleX + x, top, 1, 4 + (x % 5 === 0 ? 2 : x % 3 === 0 ? 1 : 0));
      if (hash(x + 3) > 0.7) rect(grass2, isleX + x, top + 2);
      if (hash(x + 60) > 0.75) rect(soil2, isleX + x, top + 9, 2);
      if ((x + (tick >> 3)) % 4 < 3) rect(FOAM[phase], isleX + x, SEA + 6);
      if (season === 'snow' && x % 7) rect(dark ? '#b9d3ee' : '#fff', isleX + x, top - 1, 1, 2);
    }
    const wob = shake ? (shake % 2 ? 1 : -1) : 0;
    const tx = wob + isleX + isle * 0.62, ty = SEA - 44;
    rect(soil2, tx - 1, ty + 8, 4, 24);
    rect(soil, tx, ty + 8, 1, 24);
    const leaf = { snow: ['#cfe4f6', '#ffffff'], petal: ['#f28fc4', '#ffc1e9'], firefly: [grass2, grass], leaf: ['#d9743f', '#ffae5c'] }[season];
    const shade = dark && season === 'snow' ? ['#7d9fc6', '#b9d3ee'] : leaf;
    blob(shade[0], tx + 1, ty + 3, 11); blob(shade[0], tx - 9, ty + 8, 7); blob(shade[0], tx + 11, ty + 8, 7);
    blob(shade[1], tx - 1, ty, 8); blob(shade[1], tx - 10, ty + 6, 4); blob(shade[1], tx + 10, ty + 6, 4);
    paint('flower', isleX + isle * 0.36, SEA - 15);
    paint('flower', isleX + isle * 0.88, SEA - 17);
    // 栈桥
    const x0 = girlX + 1, x1 = isleX + 12;
    for (let x = x0 + 14; x < x1; x += 12) rect(soil2, x, SEA + 2, 2, 11);
    rect(soil, x0, SEA - 1, x1 - x0, 2);
    rect(soil2, x0, SEA + 1, x1 - x0, 1);
    for (let x = x0 + 5; x < x1; x += 6) rect(soil2, x, SEA - 1, 1, 2);
  }

  function drawRod() {
    if (env.folk.busy('girl')) return;
    const { tick, phase } = env;
    const { girlX, girlY, bobX, bobY } = spots();
    const hx = girlX + 3, hy = girlY + 21;
    const bite = rod.state === 'bite';
    const tipX = girlX - 13, tipY = girlY + (bite ? 4 : rod.state === 'up' ? -3 : 0);
    for (let i = 0; i <= 18; i++) rect(PAL.T, hx + (tipX - hx) * (i / 18), hy + (tipY - hy) * (i / 18));
    const line = phase === 'night' ? '#cfe6ff' : '#ffffff';
    if (rod.state === 'idle' || rod.state === 'up') {
      const sway = Math.sin(tick / 8) * 1.5;
      for (let y = 1; y < 9; y++) rect(line, tipX + sway * (y / 9), tipY + y);
      if (rod.state === 'up') paint(rod.fish, tipX - 5 + sway, tipY + 9 - (tick % 4 < 2 ? 1 : 0)); else paint('bobber', tipX - 1 + sway, tipY + 9);
      return;
    }
    const by = bobY + (bite ? 2 + (tick % 2) : (tick >> 2) % 2);
    for (let i = 0; i <= 24; i++) rect(line, tipX + (bobX - tipX) * (i / 24), tipY + (by - tipY) * Math.pow(i / 24, 1.4));
    paint('bobber', bobX - 1, by - 2);
  }

  function drawFish() {
    // 还埋在土里：只露出地面以上的部分，扭来扭去往上钻
    for (const s of sprouts) {
      const top = ground(s.x), up = Math.min(13, s.t * 0.7);
      ctx.save(); ctx.beginPath(); ctx.rect(0, env.TOP, env.W, top - env.TOP + 1); ctx.clip();
      paint('sardine', s.x - 3 + (s.t % 4 < 2 ? 0 : 1), top + 1 - up, { turn: 'up' });
      ctx.restore();
      rect(PAL.t, s.x - 5, top, 3, 2); rect(PAL.t, s.x + 4, top, 3, 2);
    }
    // 跳起来头朝上，到顶放平，落下来头朝下
    for (const j of jumpers) paint(j.kind, j.x + j.vx * env.a - 6, j.y + j.vy * env.a - 5, { flip: j.vx > 0, turn: j.vy < -2.2 ? 'up' : j.vy > 2.2 ? 'down' : false });
    for (const r of rings) { const w = 2 + r.t; rect(FOAM[env.phase], r.x - w, r.y, Math.max(1, 4 - r.t / 3)); rect(FOAM[env.phase], r.x + w - 2, r.y, Math.max(1, 4 - r.t / 3)); }
  }
  const splash = (x, y = SEA + 6) => { env.puff(x, y, [FOAM[env.phase], '#ffffff'], 9, { v: 1.8, g: 0.2, life: 14 }); rings.push({ x, y: y + 2, t: 0 }); };
  const sprout = () => { const { isle, isleX } = spots(); sprouts.push({ x: Math.round(isleX + isle * rand(0.14, 0.5)), t: 0 }); };
  const leap = (x, y, kind = 'sardine') => { splash(x, y); jumpers.push({ kind, x, y, sea: y, vx: rand(-1.6, 1.6), vy: rand(-5.4, -4.2) }); };

  return {
    tone: () => (env.phase === 'night' ? 'dark' : 'light'),
    draw() { drawSky(); drawWater(); drawIsle(); },
    front() { if (!env.calm) drawRod(); drawFish(); },
    wet: (x) => (x < spots().girlX + 2 ? SEA + 10 : 0),
    splash: (x, y) => { splash(x, y); splash(x + 4, y); },
    cast() {
      const { girlX, isleX } = spots(), { W } = env, deck = (x) => (x > isleX + 9 ? ground(x) + 2 : SEA), hi = W - 18;
      return [{ who: 'girl', x: girlX + 9, y: SEA, pose: 'edge', stay: true, home: girlX + 9 }, { who: 'yaya', x: Math.min(hi, isleX + 24), y: deck, lo: isleX + 10, hi }, { who: 'xian', x: girlX + 34, y: deck, lo: girlX + 32, hi }, { who: 'wang', x: isleX + 56 < hi ? isleX + 56 : isleX + 16, y: deck, lo: girlX + 36, hi }];
    },
    step() {
      const { tick, W } = env;
      if (shake) shake--;
      for (const s of sprouts) if (++s.t > 26) { env.puff(s.x, ground(s.x), [PAL.t, PAL.T, PAL.g], 8, { v: 1.4, g: 0.2, life: 14 }); jumpers.push({ kind: 'sardine', x: s.x, y: ground(s.x) - 8, sea: SEA + rand(4, 14), vx: rand(-3, -1.8), vy: rand(-5.6, -4.6) }); }
      sprouts = sprouts.filter((s) => s.t <= 26);
      for (const j of jumpers) { j.x += j.vx; j.y += j.vy; j.vy += 0.36; if (j.y > j.sea && j.vy > 0) { j.dead = true; splash(j.x, j.sea); } }
      jumpers = jumpers.filter((j) => !j.dead);
      for (const r of rings) r.t++;
      rings = rings.filter((r) => r.t < 10);
      if (!env.calm && tick % 12 === 0 && rod.state !== 'idle' && rod.state !== 'up' && !env.folk.busy('girl')) { const { bobX, bobY } = spots(); rings.push({ x: bobX, y: bobY + 1, t: 0 }); }
      if (env.every(130, 100)) sprout();
      if (env.every(95, 60)) leap(rand(W * 0.05, W * 0.55), SEA + rand(8, 30), pick(['sardine', 'sardine', 'goldfish']));
      if (!shoot && env.phase === 'night' && tick % 210 === 150) shoot = { x: rand(W * 0.3, W * 0.9), y: rand(-10, 8) };
      if (shoot) { shoot.x -= 5; shoot.y += 2.5; if (shoot.y > 44 || shoot.x < -20) shoot = null; }
      // 自己钓鱼：抛竿、等、咬钩、提上来看看、放回去
      if (env.calm || --rod.t > 0) return;
      const { bobX, bobY, girlX, girlY } = spots();
      if (rod.state === 'idle') { rod = { state: 'wait', t: rand(50, 110) }; splash(bobX, bobY); }
      else if (rod.state === 'wait') rod = { state: 'bite', t: 12 };
      else if (rod.state === 'bite') { rod = { state: 'up', t: 34, fish: pick(CATCH) }; splash(bobX, bobY); }
      else { jumpers.push({ kind: rod.fish, x: girlX - 13, y: girlY + 12, sea: SEA + 12, vx: -1.4, vy: -2.4 }); rod = { state: 'idle', t: 45 }; }
    },
    click(x, y) {
      const { isle, isleX } = spots(), tx = isleX + isle * 0.62;
      if (Math.abs(x - tx) < 18 && y < SEA - 22) { shake = 10; for (let i = 0; i < 4; i++) env.puff(tx + rand(-14, 14), SEA - 34, { snow: ['#ffffff', '#cfe4f6'], petal: ['#ff9ddb', '#ffc1e9'], firefly: [PAL.g, '#fff1a8'], leaf: ['#ff9d57', '#d9743f'] }[env.season], 7, { v: 0.9, g: 0.07, life: 40, size: 2 }); }
      else if (x > isleX && y > SEA - 24 && y < SEA + 8) sprout();
      else if (y > SEA) leap(x, y);
      else env.puff(x, y, ['#ffffff', '#fff1a8'], 8, { g: 0, v: 1 });
    },
    rain: () => { for (let i = 0; i < 24; i++) setTimeout(sprout, i * 110); },
  };
}
