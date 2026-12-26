// 场景里的居民：你、婭婭、仙仙、旺旺和一些小东西。自己会站、走、坐、打盹，也能被鼠标拎起来
import { STRIDE, actor } from './rig.js';
import { paint, raster } from './sprites.js';
import { pick, rand } from './util.js';

const HUMAN = new Set(['girl', 'yaya']);
const BOX = { girl: [10, 34], yaya: [12, 34], xian: [13, 18], wang: [10, 14] };
const LOOP = { stand: 40, wave: 18, cheer: 16, held: 16, edge: 44, floor: 60, nap: 40, give: 40, hold: 40, hips: 40, look: 40, dance: 26, sit: 46, groom: 14, stretch: 30 };
const HEART = ['#ff9ddb', '#e84a5f', '#ffd9f0'];

/**
 * 每个居民：{ who, x, y, lo, hi, home, pose, stay, wear, skin, guide }
 * y 可以是数字或 (x) => 脚踩的高度；stay 是不乱走；guide(alpha) 是场景自己管位置；skin 是场景自己画
 */
export function makeFolk(env, say) {
  let all = [], held = null;
  const foot = (a, x = a.x) => (typeof a.spec.y === 'function' ? a.spec.y(x) : a.spec.y);
  const calm = (a, t = rand(40, 110)) => { a.mode = 'idle'; a.t = t; a.pose = a.spec.pose ?? (HUMAN.has(a.who) ? 'stand' : 'sit'); a.clock = 0; };
  const size = (a) => BOX[a.who] ?? [raster(a.who).width / 2, raster(a.who).height];
  const others = (x, a) => all.some((b) => b !== a && !b.prop && Math.abs((b.mode === 'walk' ? b.to : b.x) - x) < (HUMAN.has(b.who) && HUMAN.has(a.who) ? 27 : 20));
  const go = (a, x, run = false) => { a.to = Math.max(a.lo, Math.min(a.hi, x)); a.mode = 'walk'; a.pose = run ? 'run' : 'walk'; a.v = (run ? (HUMAN.has(a.who) ? 1.9 : 2.2) : HUMAN.has(a.who) ? 0.8 : a.who === 'wang' ? 0.9 : 1) * Math.sign(a.to - a.x || 1); a.flip = a.v > 0; };
  const act = (a, pose, t) => { a.mode = 'act'; a.pose = pose; a.t = t; a.clock = 0; };

  // 站够了就想点别的事做
  function decide(a) {
    const mate = all.find((b) => b.who === { girl: 'yaya', yaya: 'girl', xian: 'wang', wang: 'xian' }[a.who]), dice = Math.random();
    if (a.spec.stay) return calm(a);
    if (dice < 0.52) { for (let i = 0; i < 6; i++) { const x = a.x + rand(24, 90) * (Math.random() < 0.5 ? -1 : 1); if (x > a.lo && x < a.hi && !others(x, a)) return go(a, x); } return calm(a); }
    if (mate && mate.mode !== 'walk' && dice < 0.64 && Math.abs(mate.x - a.x) > 42) { const x = mate.x + (a.x < mate.x ? (HUMAN.has(a.who) ? -28 : -27) : HUMAN.has(a.who) ? 28 : 27); if (x > a.lo && x < a.hi && !others(x, a)) return go(a, x, a.who === 'wang'); }
    if (HUMAN.has(a.who)) {
      if (mate && Math.abs(mate.x - a.x) < 42 && Math.abs(mate.x - a.x) > 20 && mate.mode === 'idle' && dice < 0.8) { a.flip = mate.x > a.x; mate.flip = !a.flip; const p = pick(['wave', 'dance', 'cheer']); act(a, p, 60); if (!mate.spec.stay) act(mate, p, 60); env.puff((a.x + mate.x) / 2, foot(a) - 35, HEART, 6, { v: 0.8, g: -0.03 }); return; }
      return act(a, ...pick([['floor', 160], ['look', 70], ['hips', 70], ['dance', 78], ['wave', 54], ['nap', 200]]));
    }
    return act(a, ...pick([['nap', 220], ['groom', 84], ['stretch', 40], ['groom', 60]]));
  }
  // 掉错地方了：跳回自己待的地方
  const home = (a, x = a.spec.home ?? Math.max(a.lo, Math.min(a.hi, a.x))) => { a.mode = 'leap'; a.k = 0; a.from = [a.x, a.y]; a.to = x; a.pose = HUMAN.has(a.who) ? 'leap' : 'jump'; a.flip = x > a.x; };

  function step() {
    for (const a of all) {
      a.px = a.x; a.py = a.y; a.clock++;
      const m = env.mouse;
      if (a.mode === 'held') { a.swing = (a.swing ?? 0) * 0.86 + (a.hx - a.x) * 0.5; a.x += (a.hx - a.x) * 0.55; a.y += (a.hy - a.y) * 0.55; }
      else if (a.mode === 'fall') {
        a.vy += 0.55; a.x += a.vx; a.y += a.vy; a.vx *= 0.98;
        if (a.x < 4 || a.x > env.W - 4) { a.vx *= -0.6; a.x = Math.max(4, Math.min(env.W - 4, a.x)); }
        const wet = env.scene?.wet?.(a.x), g = wet ? env.scene.wet(a.x) : foot(a);
        if (a.y >= g && a.vy > 0) {
          a.y = g;
          if (wet) { env.scene.splash?.(a.x, g); home(a); }
          else if (a.prop) { if (a.vy > 1.6) { a.vy *= -0.42; env.puff(a.x, g, ['#ffffff', '#cdd6e6'], 3, { v: 0.7, life: 8 }); } else calm(a); if (a.x < a.lo || a.x > a.hi) home(a); }
          else { env.puff(a.x, g, ['#ffffff', '#cdd6e6'], 5, { v: 0.9, life: 9 }); if (a.spec.guide || a.spec.home != null || a.x < a.lo - 1 || a.x > a.hi + 1) home(a); else act(a, HUMAN.has(a.who) ? 'crouch' : 'stretch', 7); }
        }
      } else if (a.mode === 'leap') {
        a.k = Math.min(1, a.k + 0.075); const end = a.spec.guide?.(0) ?? [a.to, foot(a, a.to)];
        a.x = a.from[0] + (end[0] - a.from[0]) * a.k; a.y = a.from[1] + (end[1] - a.from[1]) * a.k - Math.sin(a.k * Math.PI) * 26;
        if (a.k === 1) calm(a, 30);
      } else if (a.spec.guide) { [a.x, a.y, a.pose, a.flip] = a.spec.guide(0); }
      else if (!a.prop) {
        if (a.mode === 'walk') { a.x += a.v; if ((a.to - a.x) * a.v <= 0) { a.x = a.to; calm(a); } }
        else if (--a.t <= 0) { if (a.mode === 'act') calm(a); else decide(a); }
        // 鼠标凑过来会看它
        if (m && a.mode === 'idle' && !a.spec.stay && Math.abs(m.x - a.x) < 60 && Math.abs(m.y - a.y) < 50) a.flip = m.x > a.x;
        a.y = foot(a);
      } else if (a.mode === 'idle') a.y = foot(a);
      if (a.hop) { a.hop--; }
    }
  }
  function draw(alpha) {
    const { ctx, tick } = env;
    for (const a of [...all].sort((p, q) => (p === held) - (q === held) || !!q.prop - !!p.prop || p.y - q.y)) {
      let x = a.px + (a.x - a.px) * alpha, y = a.py + (a.y - a.py) * alpha, pose = a.pose, flip = a.flip;
      if (a.spec.guide && a.mode === 'idle') [x, y, pose, flip] = a.spec.guide(alpha);
      if (a.hop) y -= Math.sin(((a.hop - alpha) / 10) * Math.PI) * 7;
      if (a.prop) { const c = raster(a.who); if (a.mode === 'held' || a.mode === 'fall') { ctx.save(); ctx.translate(Math.round(x), Math.round(y - c.height / 2)); ctx.rotate(Math.max(-0.6, Math.min(0.6, (a.mode === 'held' ? a.swing : a.vx) * 0.08))); paint(ctx, a.who, -c.width / 2, -c.height / 2, a.spec); ctx.restore(); } else paint(ctx, a.who, x - c.width / 2, y - c.height, a.spec); continue; }
      const blink = !a.face && (tick + a.beat) % 58 < 2 && !['nap', 'happy', 'crouch'].includes(pose) ? 'blink' : '', o = { flip, wear: a.spec.wear, face: a.hop && a.mode !== 'held' ? 'happy' : a.spec.face || blink };
      if (a.hop && a.mode === 'idle') pose = HUMAN.has(a.who) ? 'jump' : pose;
      const t = pose === 'walk' || pose === 'run' ? ((a.clock + alpha) * Math.abs(a.v)) / (4 * STRIDE[pose][HUMAN.has(a.who) ? 'human' : a.who]) : (tick + a.beat) / (LOOP[pose] ?? 40);
      if (a.spec.skin && a.mode !== 'held' && a.mode !== 'fall') a.spec.skin(x, y, t, o); else actor(ctx, a.who, pose, t, x, y, o);
      if (pose === 'nap' && a.mode !== 'held') { const z = (tick / 26 + a.beat) % 1, zx = x + (flip ? 7 : -7) + z * 3, zy = y - size(a)[1] * 0.72 - z * 9; for (const [i, j] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) env.rect('#ffffff', zx + i, zy + j); }
    }
  }
  const find = (p) => [...all].sort((a, b) => a.y - b.y).findLast((a) => { const [w, h] = size(a); return p.x > a.x - w && p.x < a.x + w && p.y > a.y - h - 2 && p.y < a.y + 3; });
  return {
    step, draw, find,
    set(list) {
      const old = new Map(all.map((a) => [a.who, a])); held = null;
      all = list.map((spec, i) => { const a = old.get(spec.who) ?? {}, lo = spec.lo ?? spec.x, hi = spec.hi ?? spec.x, x = spec.guide ? spec.guide(0)[0] : spec.x; Object.assign(a, { who: spec.who, spec, prop: !BOX[spec.who], lo, hi, x, flip: !!spec.flip, vx: 0, vy: 0, beat: i * 13, hop: 0, to: x }); calm(a, rand(10, 70)); a.y = spec.guide ? spec.guide(0)[1] : foot(a); a.px = a.x; a.py = a.y; return a; });
    },
    get: (who) => all.find((a) => a.who === who),
    busy: (who) => { const a = all.find((b) => b.who === who); return !!a && ['held', 'fall', 'leap'].includes(a.mode); },
    /** 全体吓一跳 */
    scare(t = 12) { for (const a of all) if (!a.prop && !a.spec.guide && !['held', 'fall', 'leap'].includes(a.mode)) act(a, HUMAN.has(a.who) ? 'crouch' : 'stretch', t); },
    grab(a, p) { held = a; a.mode = 'held'; a.pose = 'held'; a.dx = a.x - p.x; a.dy = Math.min(4, a.y - p.y - (a.prop ? 0 : 0)); a.dy = a.y - p.y; a.hx = a.x; a.hy = a.y; a.swing = 0; a.log = []; },
    drag(p) { if (!held) return; held.hx = p.x + held.dx; held.hy = Math.min(env.H + 4, p.y + held.dy); held.log.push([held.hx, held.hy]); if (held.log.length > 5) held.log.shift(); },
    drop() { if (!held) return; const a = held, [x, y] = a.log[0] ?? [a.hx, a.hy]; held = null; a.mode = 'fall'; a.vx = Math.max(-6, Math.min(6, (a.hx - x) * 0.35)); a.vy = Math.max(-6, Math.min(3, (a.hy - y) * 0.35)); a.pose = 'held'; if (foot(a) < a.y) a.y = foot(a) - 0.1; },
    poke(a) { a.hop = 10; env.puff(a.x, a.y - size(a)[1], HEART, 7, { v: 1.1, g: -0.02 }); if (!a.prop && !a.spec.guide && !a.spec.stay && a.mode !== 'walk') act(a, HUMAN.has(a.who) ? pick(['wave', 'cheer', 'dance']) : 'groom', 46); },
    get held() { return held; },
  };
}
