// 栈桥：钓鱼，点小岛会蹦出沙丁鱼
import { PAL } from '../sprites.js';
import { hash, rand } from '../stage.js';

const H = 96;
const SEA = 58;
const SKY = {
  day: ['#8fd0fb', '#a9dcfd', '#c4e8ff', '#dcf2ff'],
  dusk: ['#8fb4ec', '#c3b8ee', '#f3bfdc', '#ffd9c2'],
  night: ['#0b1a38', '#10244a', '#17315f', '#214374'],
};
const WATER = {
  day: ['#7cc3ee', '#5fb0e4', '#4a9bd6', '#3a87c4'],
  dusk: ['#b8a5dc', '#8f95d4', '#6e86c8', '#5273b4'],
  night: ['#2a5488', '#214674', '#1a3a64', '#143055'],
};
const FOAM = { day: '#e9f8ff', dusk: '#ffe6ef', night: '#6fa4d6' };


/** 能钓上来的东西。weight 越大越常见 */
const LOOT = { sardine: 30, goldfish: 20, puffer: 14, coin: 12, fries: 10, bottle: 7, ipod: 5, moon: 2 };

export default function pier(env) {
  const { ctx, rect, blob, paint } = env;
  let jumpers = [], splashes = [], fishing = { state: 'idle', until: 0 };

  const spots = () => {
    const isle = Math.min(84, Math.round(env.W * 0.3));
    const girlX = env.W - isle - 34;
    return { isle, isleX: env.W - isle, girlX, girlY: SEA - 24, bobX: girlX - 20, bobY: SEA + 13 };
  };
  function drawSky() {
    const { W, tick, phase, season } = env;
    const bands = SKY[phase];
    const h = SEA / 4;
    bands.forEach((c, i) => {
      rect(c, 0, i * h, W, Math.ceil(h) + 1);
      if (i) for (let x = 0; x < W; x += 2) { rect(bands[i - 1], x, i * h); rect(bands[i - 1], x + 1 + (i % 2), i * h + 1 + (x % 4 ? 1 : 0)); }
    });
    if (phase === 'night') {
      for (let i = 0; i < W / 5; i++) {
        if ((i + (tick >> 3)) % 9 === 0) continue;
        rect(hash(i) > 0.8 ? '#fff1a8' : '#a9c6e4', hash(i + 5) * W, hash(i + 9) * (SEA - 14));
      }
      // 「そらの うえから ビルがたつ」：楼从天上长下来
      for (let i = 0, x = W * 0.46; x < W * 0.68; i++) {
        const bw = 6 + Math.floor(hash(i + 31) * 6), bh = 6 + Math.floor(hash(i + 77) * 16);
        rect('#1d3a69', x, 0, bw, bh);
        for (let wy = 2; wy < bh - 1; wy += 3) for (let wx = 1; wx < bw - 1; wx += 2) if (hash(i * 97 + wy * 13 + wx) > 0.55) rect('#ffd97a', x + wx, wy);
        x += bw + 1;
      }
    }
    paint(phase === 'night' ? 'moon' : 'sun', W * 0.8, phase === 'dusk' ? 30 : 7);
    const pal = phase === 'night' ? { w: '#2c4f82', W: '#234270' } : phase === 'dusk' ? { w: '#ffeaf3', W: '#eebfd8' } : PAL;
    [[0.1, 26, 0.05], [0.42, 34, 0.08], [0.66, 20, 0.04], [0.92, 38, 0.06]].forEach(([p, y, v]) => {
      const span = W + 30;
      paint('cloud', ((p * span + tick * v) % span) - 26, y, { pal });
    });
  }

  function drawWater() {
    const { W, tick, phase, season } = env;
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
      const top = Math.round(SEA - 2 - 13 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) + Math.sin(x / 5));
      rect(soil, isleX + x, top, 1, SEA + 6 - top);
      rect(grass, isleX + x, top, 1, 4 + (x % 5 === 0 ? 2 : x % 3 === 0 ? 1 : 0));
      if (hash(x + 3) > 0.7) rect(grass2, isleX + x, top + 2);
      if (hash(x + 60) > 0.75) rect(soil2, isleX + x, top + 9, 2);
      if ((x + (tick >> 3)) % 4 < 3) rect(FOAM[phase], isleX + x, SEA + 6);
      if (season === 'snow' && x % 7) rect(dark ? '#b9d3ee' : '#fff', isleX + x, top - 1, 1, 2);
    }
    const tx = isleX + isle * 0.62, ty = SEA - 44;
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
    paint('girl', girlX, girlY);
    if (tick % 40 < 2) { rect(PAL.s, girlX + 3, girlY + 10, 3, 2); rect(PAL.s, girlX + 8, girlY + 10, 3, 2); rect(PAL.k, girlX + 3, girlY + 11, 3); rect(PAL.k, girlX + 8, girlY + 11, 3); }
    paint('cat', girlX + 22, SEA - 12 );
  }

  function drawRod() {
    const { W, tick, phase, season } = env;
    const { girlX, girlY, bobX, bobY } = spots();
    const hx = girlX + 1, hy = girlY + 18;
    const bite = fishing.state === 'bite';
    const tipX = girlX - 13, tipY = girlY + (bite ? 4 : 0);
    for (let i = 0; i <= 18; i++) rect(PAL.T, hx + (tipX - hx) * (i / 18), hy + (tipY - hy) * (i / 18), 1, 1);
    const line = phase === 'night' ? '#cfe6ff' : '#ffffff';
    if (fishing.state === 'idle') { for (let y = 1; y < 9; y++) rect(line, tipX, tipY + y); paint('bobber', tipX - 1, tipY + 9); return; }
    const by = bobY + (bite ? 2 + (tick % 2) : (tick >> 2) % 2);
    for (let i = 0; i <= 24; i++) rect(line, tipX + (bobX - tipX) * (i / 24), tipY + (by - tipY) * Math.pow(i / 24, 1.4));
    paint('bobber', bobX - 1, by - 2);
    const r = 3 + ((tick >> 1) % 4);
    rect(FOAM[phase], bobX - r - 1, by + 1, 3); rect(FOAM[phase], bobX + r - 1, by + 1, 3);
    if (bite) { rect(PAL.k, girlX + 6, girlY - 11, 5, 10); rect(PAL.y, girlX + 7, girlY - 10, 3, 5); rect(PAL.y, girlX + 7, girlY - 4, 3, 2); }
  }


  function drawJumpers() {
    for (const j of jumpers) paint('sardine', j.x, j.y);
    for (const s of splashes) for (let i = -2; i <= 2; i++) rect(FOAM[env.phase], s.x + i * s.t, s.y - Math.abs(3 - Math.abs(i)) * 2 + s.t);
  }
  function moveJumpers() {
    for (const j of jumpers) {
      j.x += j.vx; j.y += j.vy; j.vy += 0.42;
      if (j.y > SEA + 4 && j.vy > 0) { j.dead = true; splashes.push({ x: j.x + 6, y: SEA + 6, t: 0 }); }
    }
    jumpers = jumpers.filter((j) => !j.dead);
    for (const s of splashes) s.t++;
    splashes = splashes.filter((s) => s.t < 6);
  }

  /** 沙丁鱼从土里钻出来，向着远方跳 */
  const sprout = () => { const { isle, isleX } = spots(); jumpers.push({ x: isleX + isle * rand(0.1, 0.5), y: SEA - 12, vx: rand(-2.6, -1.4), vy: rand(-6, -4.4) }); };

  return {
    tone: () => (env.phase === 'night' ? 'dark' : 'light'),
    bits: true,
    rate: 90,
    label: () => (fishing.state === 'idle' ? 'cast' : 'pull'),
    busy: () => fishing.state !== 'idle' || jumpers.length > 0 || splashes.length > 0,
    draw() { drawSky(); drawWater(); drawIsle(); drawRod(); drawJumpers(); },
    step() {
      moveJumpers();
      const now = Date.now();
      if (fishing.state === 'wait' && now > fishing.until) { fishing = { state: 'bite', until: now + 1800 }; env.say('bite'); env.beep(880, 0.08); }
      else if (fishing.state === 'bite' && now > fishing.until) { fishing.state = 'idle'; env.say('miss'); }
      if (!env.still && env.tick % 170 === 90) sprout();
    },
    act() {
      if (fishing.state === 'idle') { fishing = { state: 'wait', until: Date.now() + rand(1600, 5000) }; env.say('cast'); return; }
      if (fishing.state === 'wait') { fishing.state = 'idle'; env.say('early'); return; }
      fishing.state = 'idle';
      const { bobX, bobY } = spots();
      splashes.push({ x: bobX, y: bobY, t: 0 });
      let n = rand(0, Object.values(LOOT).reduce((a, b) => a + b, 0));
      env.win(Object.keys(LOOT).find((k) => (n -= LOOT[k]) < 0) ?? 'sardine');
    },
    click(x, y) {
      if (x > spots().isleX && y > SEA - 30 && y < SEA + 8) sprout();
      else if (y > SEA - 2 || fishing.state !== 'idle') this.act();
    },
    rain: () => { for (let i = 0; i < 24; i++) setTimeout(sprout, i * 110); },
  };
}
