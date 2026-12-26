// クロマグロがとんでくる：娃娃屋一样的白房间，窗子先闪雪花，然后金枪鱼朝着这边飞过来
import { PAL } from '../sprites.js';
import { hash, noise, rand, tint } from '../util.js';

const LEFT = 26, CEIL = -12, SKIRT = 55;

export default function tuna(env) {
  const { rect, line } = env;
  let fish = [], static_ = null, shake = 0;
  const panes = () => { const from = env.W < 220 ? LEFT + 4 : env.W * 0.55, gap = (env.W - LEFT - 4 - from) / 3; return [0, 1, 2].map((i) => ({ x: Math.round(from + i * gap), y: 5, w: Math.round(Math.min(gap - 7, 32)), h: 17 })); };
  const where = (f, a = 0) => { const k = Math.min(1, (f.t + a) / 46), q = k * k; return [f.x - q * (f.x + 110), f.y + k * 26 - Math.sin(k * 3.14) * 14 + Math.sin(k * 40), 0.4 + q * 3.4]; };
  const launch = (x, y) => { fish.push({ x, y, t: 0 }); shake = 8; };

  function room() {
    const { W, TOP, H, poly } = env, R = W - LEFT;
    rect('#07070c', 0, TOP, W, H - TOP);
    poly((x, y) => tint(['#e6e0d6', '#f1ede6', '#faf8f4', '#ffffff'], 0.45 + (y - CEIL) / 130 + noise(x / 30, y / 20) * 0.2, x, y), [[LEFT, CEIL], [R, CEIL], [R, SKIRT], [LEFT, SKIRT]]);
    const wood = (x, y) => tint(['#d8c795', '#e6d8ad', '#efe4c2', '#f6eed6'], 0.35 + noise(x / 9, y / 26) * 0.6, x, y);
    poly(wood, [[2, 6], [LEFT, CEIL], [LEFT, SKIRT], [2, 91]]); poly((x, y) => tint(['#c9b47e', '#d8c795', '#e6d8ad'], 0.2 + noise(x / 9, y / 26) * 0.6, x, y), [[R, CEIL], [W - 2, 6], [W - 2, 91], [R, SKIRT]]);
    poly((x, y) => tint(['#74595b', '#806466', '#8d7071', '#9a7d7c'], noise(x / 26, y / 5) * 0.8 + (y - SKIRT) / 160, x, y), [[LEFT, SKIRT], [R, SKIRT], [W - 2, 92], [2, 92]]);
    for (let i = 0; i <= W / 18; i++) { const k = i / (W / 18); line('#6f5456', LEFT + k * (R - LEFT), SKIRT, 2 + k * (W - 4), 91); }
    line('#5c4033', 2, 91, LEFT, SKIRT); line('#5c4033', R, SKIRT, W - 2, 91); rect('#6a4a3a', LEFT, SKIRT - 2, R - LEFT, 2);
    for (const [a, b, c, d] of [[2, 6, LEFT, CEIL], [R, CEIL, W - 2, 6], [LEFT, CEIL, LEFT, SKIRT], [R, CEIL, R, SKIRT]]) line('#b7a67a', a, b, c, d);
    // 灶台、水槽和吊柜
    poly('#5a3a2c', [[LEFT, CEIL], [LEFT + 24, CEIL], [LEFT + 18, 1], [LEFT, 5]]); poly('#7d5642', [[LEFT, CEIL], [LEFT + 24, CEIL], [LEFT + 24, CEIL + 3], [LEFT, CEIL + 3]]); line('#3d261c', LEFT + 11, CEIL + 3, LEFT + 9, 3); rect('#e8c98a', LEFT + 7, -4); rect('#e8c98a', LEFT + 14, -4);
    poly('#ffffff', [[LEFT + 26, 42], [LEFT + 26, 60], [14, 82], [14, 62]]); poly('#5a3a2c', [[LEFT + 4, 38], [LEFT + 28, 38], [15, 62], [4, 62]]); poly('#80563f', [[LEFT + 5, 39], [LEFT + 24, 39], [14, 60], [7, 60]]); poly('#d6d0c6', [[4, 63], [14, 63], [14, 83], [4, 88]]);
    line('#b9b2a7', 26, 52, 26, 72); line('#b9b2a7', 38, 47, 38, 64); line('#8f887d', 18, 63, 23, 58); line('#8f887d', 30, 55, 35, 51); rect('#aeb8c4', 27, 45, 9, 3); rect('#dfe7ee', 29, 45, 6); line('#8d98a6', 30, 44, 30, 39); line('#8d98a6', 30, 39, 34, 39);
    for (const b of panes()) { rect('#cfcac2', b.x - 2, b.y - 2, b.w + 4, b.h + 4); rect('#a7a29a', b.x - 2, b.y + b.h + 2, b.w + 4); rect('#ffffff', b.x - 2, b.y - 2, b.w + 4); }
    if (env.phase !== 'day') env.shade(env.phase === 'night' ? '#7883b8' : '#ffdcc6');
  }

  return {
    tone: () => (env.phase === 'night' ? 'dark' : 'light'),
    step() {
      if (shake) shake--;
      if (static_ && ++static_.t > 18) { const b = panes()[static_.i]; launch(b.x + b.w / 2, b.y + 8); static_ = null; }
      if (!static_ && env.every(110, 60)) static_ = { i: Math.floor(rand(0, 3)), t: 0 };
      for (const f of fish) if (++f.t === 10) env.folk.scare(20);
      fish = fish.filter((f) => f.t < 46);
    },
    click: launch,
    // 大鱼飞过的地方，标题的字会被撞开
    hits: () => fish.map((f) => { const [x, y, s] = where(f); return { x, y, r: 9 * s, p: 7 }; }),
    cast() {
      const { W } = env, small = W < 220, lo = small ? 34 : W * 0.24, hi = W - 26, seat = (at, top) => (x) => (!small && Math.abs(x - at - 7) < 9 ? top : 89);
      return [{ who: 'girl', x: small ? 38 : W * 0.55, y: 88, lo, hi }, { who: 'yaya', x: small ? 78 : W * 0.64, y: 87, lo, hi, flip: true }, small ? { who: 'xian', x: W - 30, y: 90, lo, hi } : { who: 'xian', x: W * 0.8 + 7, y: seat(W * 0.8, 76), lo, hi }, { who: 'wang', x: small ? 24 : W * 0.88, y: 91, lo, hi }, ...(small ? [] : [{ who: 'radio', x: W * 0.4 + 7, y: seat(W * 0.4, 76), lo, hi }]), { who: 'pudding', x: small ? W - 14 : W * 0.75, y: small ? 90 : 91, lo, hi }];
    },
    draw() {
      const { W, tick, paint, phase } = env, small = W < 220;
      env.still('room', room);
      panes().forEach((b, i) => {
        const on = static_?.i === i, g = phase === 'night' ? ['#1b2a4c', '#24365e', '#2f4674'] : ['#8d8f92', '#9a9c9e', '#a9abac'];
        for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) rect(on ? (hash(x * 9 + y * 57 + (tick | 0) * 3) > 0.5 ? '#ffffff' : '#6c6f74') : g[(x + y + 6) % 26 < 5 ? 2 : (x + y) % 26 < 14 ? 1 : 0], b.x + x, b.y + y);
        // 窗外先有一条小小的影子游过来
        if (!on && !static_) env.clip(b.x, b.y, b.w, b.h, () => paint('tuna', W - ((tick * 1.2) % (W * 0.75)), 9, { size: 0.5, pal: phase === 'night' ? { N: '#3d568a', n: '#3d568a', W: '#54709f', w: '#54709f', k: '#3d568a', y: '#3d568a' } : { N: '#777b82', n: '#777b82', W: '#868a90', w: '#868a90', k: '#777b82', y: '#777b82' } }));
      });
            // 落地灯
      if (!small) { const lx = Math.round(W * 0.68); rect('#8a857c', lx, 34, 1, 38); rect('#5f5a52', lx - 4, 72, 9, 2); env.poly(phase === 'night' ? '#fff1b0' : '#f3e7c4', [[lx - 3, 26], [lx + 4, 26], [lx + 7, 35], [lx - 6, 35]]); if (phase === 'night') env.ctx.drawImage(env.piece('glow', 80, 54, () => { for (let y = 36; y < 88; y++) for (let k = Math.ceil(-y * 0.42); k < y * 0.42; k += 2) if (hash(k * 3 + y * 17) > 0.72) rect('#ffe9a0', 40 + k, y - 36); }), lx - 40, 36); }
      if (!small) { paint('stool', W * 0.4, 75); paint('stool', W * 0.8, 74); if (!env.calm && tick % 16 < 8 && !env.folk.busy('radio')) { const r = env.folk.get('radio'); rect(PAL.k, r.x + 6, r.y - 15 - (tick % 8), 2, 2); rect(PAL.k, r.x + 7, r.y - 18 - (tick % 8), 1, 3); } }
    },
    front() {
      // 越飞越近，从头顶掠过去
      for (const f of fish) { const [x, y, s] = where(f, env.a); env.paint('tuna', x - 14 * s, y - 6 * s, { size: s }); }
    },
  };
}
