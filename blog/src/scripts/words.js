// 小剧场的标题：一个词是一块，可以拖到任何地方，放哪儿就留在哪儿。
// 两层动作分开：整个词负责位置，词里的字只做很小的起伏，所以怎么动都读得出来
import { rand } from './util.js';

const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** 一个波从第一个字走到最后一个字，每隔 every 拍走一遍 */
const pass = (i, t, every, slow = 2.4, len = 8) => { const k = ((t - i * slow) % every) / len; return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };

// word 是整个词的位移，char 是单个字的；单位是画面里的一格
const MOOD = {
  // 浮在水面上，跟着同一道浪起伏
  pier: { char: (c, t) => ({ y: Math.sin(t / 9 - c.sx / 16) * 1.3 }) },
  // 像沙丁鱼从土里冒头：一个接一个往上跳一下
  iwashi: { char: (c, t) => ({ y: -pass(c.i, t, 120) * 5 }) },
  // 屋里很静，等金枪鱼来撞
  tuna: {},
  // 按节拍一个词一个词反白，和洞里的方块同一个拍子
  hole: { word: (w, t, n) => ({ inv: Math.floor(t / 24) % (n + 2) === w.i }) },
  // 灯从左到右一盏盏亮起来，再一盏盏灭掉
  city: { char: (c, t, n) => { const k = (t / 3) % (n * 2 + 30); return { lit: k > c.i && k < c.i + n + 10 }; } },
  station: {},
  // 没有重量，每个词慢慢地飘
  vow: { word: (w, t) => ({ x: Math.sin(t / 38 + w.i * 1.9) * 2.4, y: Math.sin(t / 29 + w.i * 1.3) * 2.6, r: Math.sin(t / 44 + w.i * 2.1) * 5 }) },
  // 顺着水往下流的波纹，走得比海浪细
  stream: { word: (w, t) => ({ x: Math.sin(t / 30 + w.i) * 1.6 }), char: (c, t) => ({ y: Math.sin(t / 5 - c.sx / 6) * 0.7 }) },
  // 风从左边吹过来，再被门吸走一个词
  door: { char: (c, t) => ({ y: -pass(c.i, t, 90, 1.4, 14) * 1.6 }) },
};

// 首页：每个词像浮在空中，各自慢慢地上下左右晃；隔一阵有一道很轻的波从第一个字走到最后一个字
const FLOAT = { word: (w, t) => ({ x: Math.sin(t / 46 + w.i * 1.9) * 1.1, y: Math.sin(t / 24 + w.i * 1.1) * 1.5 }), char: (c, t) => ({ y: -pass(c.i, t, 170, 1.2, 12) * 1.2 }) };

/** calm：首页用。位置固定，平时浮着，场景里的动法照样有 */
export function makeWords(title, hero, quiet, calm = false) {
  const h1 = title.querySelector('h1'), words = [], chars = [];
  h1.setAttribute('aria-label', [...h1.querySelectorAll('.hi')].map((s) => s.textContent.trim()).join(' '));
  for (const line of h1.querySelectorAll('.hi')) for (const node of line.querySelectorAll('span, small')) {
    node.setAttribute('aria-hidden', 'true');
    const parts = node.textContent.split(' ').map((text) => {
      const el = Object.assign(document.createElement('span'), { className: 'word' }), w = { el, i: words.length, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, slide: 0, poke: 99, list: [] };
      w.list = [...text].map((ch, j) => { const c = { el: Object.assign(document.createElement('i'), { textContent: ch }), w, j, i: chars.length }; chars.push(c); el.append(c.el); return c; });
      words.push(w); return el;
    });
    node.replaceChildren(...parts.flatMap((el, i) => (i ? ['\u00a0', el] : [el])));
  }
  const spot = [Math.random(), Math.random()];
  let held = null, from = null, trail = [], scale = 5, ready = false, born = null, prey = null;

  // 每次刷新换一个位置，但不压到页头，也不出画面
  function layout(s, height) {
    scale = s; ready = false;
    if (calm || innerWidth < 900) { title.style.transform = ''; return; }
    const room = Math.max(0, hero.clientWidth * 0.54 - h1.offsetWidth - 36), top = 180, down = Math.max(0, height * 0.58 - top - h1.offsetHeight);
    title.style.transform = `translate(${Math.round(36 + spot[0] * room)}px, ${Math.round(top + spot[1] * down)}px)`;
  }
  // 原本的位置只在排版变了时量一次
  function measure() {
    const h = hero.getBoundingClientRect();
    for (const q of [...words, ...chars]) { q.el.style.transform = ''; q.v = ''; }
    for (const w of words) { const r = w.el.getBoundingClientRect(); w.bx = r.left - h.left; w.by = r.top - h.top; w.w = r.width; w.h = r.height; }
    for (const c of chars) { const r = c.el.getBoundingClientRect(); c.cx = r.left - h.left - c.w.bx + r.width / 2; c.sx = (r.left - h.left) / scale; }
    ready = true;
  }
  const put = (q, x, y, r = 0, s = 1, o = 1) => {
    const v = `translate(${Math.round(x)}px,${Math.round(y)}px)${Math.abs(r) > 0.6 ? ` rotate(${r.toFixed(1)}deg)` : ''}${s < 0.99 ? ` scale(${s.toFixed(2)})` : ''}`;
    if (q.v !== v) q.el.style.transform = q.v = v; if (q.o !== o) q.el.style.opacity = q.o = o;
  };
  const flag = (q, name, on) => { if (q[name] !== on) { q[name] = on; q.el.classList.toggle(name, on); } };
  function push(w, x, y, r, p) {
    const dx = (w.bx + w.x + w.w / 2) / scale - x, dy = (w.by + w.y + w.h / 2) / scale - 16 - y, d = Math.hypot(dx, dy) || 1, reach = r + w.w / scale / 3;
    if (d < reach) { const f = (1 - d / reach) * p; w.vx += (dx / d) * f; w.vy += (dy / d) * f; w.spin = (w.spin ?? 0) + (dx > 0 ? 1 : -1) * f * 0.35; }
  }
  const keep = (w) => { const minX = 6 - w.bx, maxX = hero.clientWidth - w.w - 6 - w.bx, minY = 6 - w.by, maxY = hero.clientHeight - w.h - 6 - w.by; for (const [k, v, lo, hi] of [['x', 'vx', minX, maxX], ['y', 'vy', minY, maxY]]) if (w[k] < lo || w[k] > hi) { w[k] = Math.max(lo, Math.min(hi, w[k])); w[v] *= -0.5; } };

  function frame(env, name) {
    if (quiet) return;
    if (!ready) measure();
    const t = env.tick, mood = MOOD[name] ?? {}, wide = innerWidth >= 900, hits = calm && !wide ? [] : env.scene.hits?.() ?? [], rest = calm ? 390 : 260;
    // 首页上，每个场景自己的动法叠在轻轻的漂浮上面
    const both = (kind, q, ...a) => { const m = mood[kind]?.(q, ...a) ?? {}; if (!calm) return m; const f = FLOAT[kind](q, a[0]); return { ...m, x: (m.x ?? 0) + (f.x ?? 0), y: (m.y ?? 0) + (f.y ?? 0) }; };
    born ??= t; if (t < born) born = t;
    // 黑门：挑一个词，字一个跟一个被吸进去，过一会儿再按原来的顺序吐出来
    if (name !== 'door') prey = null; else if (!prey && wide && t % rest > 80 && t % rest < 84) { const w = words[Math.floor(rand(0, words.length))]; if (w !== held) prey = { w, t0: t }; }
    if (prey && (prey.w === held || t - prey.t0 > 150)) prey = null;

    for (const w of words) {
      const m = both('word', w, t, words.length);
      if (w === held) w.r *= 0.8;
      else if (w.slide > 0) { w.slide--; w.x += w.vx; w.y += w.vy; w.vx *= 0.9; w.vy *= 0.9; keep(w); w.hx = w.x; w.hy = w.y; }
      else {
        for (const q of hits) push(w, q.x, q.y, q.r, q.p);
        w.vx += (w.hx + (m.x ?? 0) * scale - w.x) * 0.06; w.vy += (w.hy + (m.y ?? 0) * scale - w.y) * 0.06; w.vx *= 0.82; w.vy *= 0.82; w.x += w.vx; w.y += w.vy;
        w.spin = ((w.spin ?? 0) + ((m.r ?? 0) - w.r) * 0.05) * 0.84; w.r += w.spin;
      }
      put(w, w.x, w.y, w.r); flag(w, 'inv', !!m.inv);
      w.poke += 0.4;
    }
    for (const c of chars) {
      const w = c.w, m = both('char', c, t, chars.length), warp = env.scene.warp?.(c.sx + w.x / scale, (w.by + w.y) / scale + env.TOP);
      let x = warp ? warp[0] * scale : 0, y = (warp ? warp[1] : m.y ?? 0) * scale, s = 1, o = 1;
      // 按一下：这个词从头到尾弹一遍
      const k = (w.poke - c.j * 0.7) / 4; if (k > 0 && k < 1) y -= Math.sin(k * Math.PI) * 3 * scale;
      // 出场：从下面升上来，过一点再落回去
      const b = (t - born - 2 - c.i * (calm ? 0.28 : 0.6)) / 8; if (b < 1) { o = b <= 0 ? 0 : 1; y += b <= 0 ? 0 : (1 - ease(b)) * 5 * scale - Math.sin(b * Math.PI) * 1.6 * scale; }
      if (prey?.w === w) {
        const age = t - prey.t0, last = w.list.length * 3, into = ease((age - c.j * 3) / 26) ** 1.6, back = ease((age - 78 - c.j * 3) / 26), g = age < 78 ? into : 1 - back, [mx, my] = env.scene.mouth();
        x += (mx * scale - w.bx - w.x - c.cx) * g; y += ((my - env.TOP) * scale - w.by - w.y - w.h / 2) * g - Math.sin(g * Math.PI) * 7 * scale; s = 1 - g * 0.75; o = g > 0.97 ? 0 : o; if (age > 78 + last + 26 && back >= 1) o = 1;
      }
      put(c, x, y, 0, s, o); flag(c, 'lit', !!m.lit);
    }
  }

  h1.addEventListener('pointerdown', (e) => { const w = words.find((q) => q.el === e.target.closest('.word')); if (!w) return; if (!ready) measure(); held = w; w.slide = 0; w.vx = w.vy = w.spin = 0; from = [e.clientX - w.x, e.clientY - w.y, e.clientX, e.clientY]; trail = []; w.el.setPointerCapture(e.pointerId); w.el.classList.add('held'); e.preventDefault(); });
  h1.addEventListener('pointermove', (e) => { if (!held) return; held.x = e.clientX - from[0]; held.y = e.clientY - from[1]; trail.push([held.x, held.y]); if (trail.length > 5) trail.shift(); put(held, held.x, held.y, held.r); });
  const release = (e) => {
    if (!held) return;
    const w = held, [x, y] = trail[0] ?? [w.x, w.y]; held = null; w.el.classList.remove('held');
    if (Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 4) { w.poke = 0; return; }
    const clamp = (v) => Math.max(-9, Math.min(9, v * 0.1)); w.vx = clamp(w.x - x); w.vy = clamp(w.y - y); w.slide = 26; w.hx = w.x; w.hy = w.y; keep(w); if (quiet) put(w, w.x, w.y);
  };
  h1.addEventListener('pointerup', release); h1.addEventListener('pointercancel', release);
  /** replay：换场时重新出场一次，词回到原来的地方 */
  return { layout, frame, reset(replay) { ready = false; if (replay) { born = null; prey = null; for (const w of words) Object.assign(w, { hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r: 0, spin: 0, slide: 0 }); } }, shock: (x, y) => { if (ready && !(calm && innerWidth < 900)) for (const w of words) push(w, x, y, 34, 12); } };
}
