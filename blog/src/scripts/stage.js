// 横幅：负责画布、时间和碎屑；每个场景是 scenes/ 里的一个文件。
// 首页用 calm：点了才热闹。自己发生的事隔很久才有一次，也没有小道具和自言自语；小剧场（/play/）是完整版
import { box, paint, sheet } from './sprites.js';
import { makeFolk } from './folk.js';
import { hash, pick, rand } from './util.js';
import pier from './scenes/pier.js';
import iwashi from './scenes/iwashi.js';
import tuna from './scenes/tuna.js';
import hole from './scenes/hole.js';
import city from './scenes/city.js';
import station from './scenes/station.js';
import vow from './scenes/vow.js';
import stream from './scenes/stream.js';
import door from './scenes/door.js';

const SCENES = { pier, iwashi, tuna, hole, city, station, vow, stream, door };
export const SCENE_NAMES = Object.keys(SCENES);
/** 随机挑一个场景，不和上次重复；网址后面加 #tuna 这样的名字可以指定 */
export function pickScene() {
  let last = null;
  try { last = localStorage.getItem('scene'); } catch { /* 记不住就算了 */ }
  const asked = location.hash.slice(1), name = SCENE_NAMES.includes(asked) ? asked : pick(SCENE_NAMES.filter((n) => n !== last));
  try { localStorage.setItem('scene', name); } catch { /* 同上 */ }
  return name;
}
// 主要内容画在 0–96，上面多留 16 格天空给浮着的页头
const H = 96;
let TOP = -16; // 手机上欢迎的话写在人头顶上，天空要更高，见 layout
// 世界每秒走 12.5 步；画面每秒画 30 次，两步之间补上中间的位置，所以看起来是连着的
const STEP = 80, DRAW = 32;

export function startStage(canvas, { start, change, place, frame, shock, calm = false }) {
  const main = canvas.getContext('2d', { willReadFrequently: true });
  let ctx = main;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const month = new Date().getMonth() + 1;
  let scale = 4, crumbs = [], timer = 0, awake = 0, visible = true, scene, name, spot, ticks = 40, then = 0, owed = 0;
  const kept = new Map();

  const rect = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const env = {
    get ctx() { return ctx; },
    H, get TOP() { return TOP; }, rect, calm,
    /** 场景里自己发生的事：每 n 步一次，首页少四分之三 */
    every: (n, at) => ticks % (calm ? n * 4 : n) === at,
    W: 0, tick: 0, phase: 'day', mouse: null, a: 0,
    get scene() { return scene; },
    season: month === 12 || month <= 2 ? 'snow' : month <= 5 ? 'petal' : month <= 8 ? 'firefly' : 'leaf',
    paint: (n, x, y, o) => paint(ctx, n, x, y, o),
    blob(c, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * 0.6)); rect(c, cx - w, cy + y, w * 2 + 1); } },
    line(c, x0, y0, x1, y1, w = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) rect(c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w); },
    /** 多边形。画布自己的路径会把斜边磨糊，所以一行一行画；c 可以是函数 (x, y) => 颜色 */
    poly(c, pts) {
      const ys = pts.map((p) => p[1]);
      for (let y = Math.round(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const xs = [];
        pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]; if (y0 <= y !== y1 <= y) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)); });
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const l = Math.round(xs[i]), r = Math.max(l + 1, Math.round(xs[i + 1]));
          if (typeof c === 'function') for (let x = l; x < r; x++) { const k = c(x, y); if (k) rect(k, x, y); } else rect(c, l, y, r - l);
        }
      }
    },
    clip(x, y, w, h, draw) { ctx.save(); ctx.beginPath(); ctx.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.clip(); draw(); ctx.restore(); },
    /** 不动的背景只画一次存起来，纹理再细也不卡 */
    still(key, draw) {
      const id = `${key}|${env.phase}`;
      if (!kept.has(id)) {
        const c = box(env.W, H - TOP);
        ctx = c.getContext('2d'); ctx.translate(0, -TOP);
        draw(); ctx = main; kept.set(id, c);
      }
      ctx.drawImage(kept.get(id), 0, TOP);
    },
    /** 会反复用到的小图，比如菊石和灯光，画一次存起来 */
    piece: (key, w, h, draw) => sheet(`p|${key}|${env.phase}`, () => { const c = box(Math.ceil(w), Math.ceil(h)), was = ctx; ctx = c.getContext('2d'); draw(); ctx = was; return c; }),
    stillOf: (key) => kept.get(`${key}|${env.phase}`),
    /** 整个画面乘上一层颜色：傍晚和夜里用 */
    shade(c) { ctx.globalCompositeOperation = 'multiply'; rect(c, 0, TOP, env.W, H - TOP); ctx.globalCompositeOperation = 'source-over'; },
    text(s, x, y, c) { ctx.font = "12px 'Blog Pixel', monospace"; ctx.textBaseline = 'top'; ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y)); },
    /** 一层层的天空，交界处打散 */
    bands(colors, y0, y1) {
      const h = (y1 - y0) / colors.length;
      colors.forEach((c, i) => {
        const y = y0 + i * h;
        rect(c, 0, y, env.W, Math.ceil(h) + 1);
        if (i) for (let x = 0; x < env.W; x += 2) { rect(colors[i - 1], x, y); rect(colors[i - 1], x + 1 + (i % 2), y + 1 + (x % 4 ? 1 : 0)); }
      });
    },
    stars(y1, n = env.W / 4) { for (let i = 0; i < n; i++) if ((i + (env.tick >> 3)) % 9) rect(hash(i) > 0.8 ? '#fff1a8' : '#a9c6e4', hash(i + 5) * env.W, TOP + hash(i + 9) * (y1 - TOP)); },
    /** 碎屑：从一个点散开，慢慢落下 */
    puff(x, y, colors, n = 10, { v = 1.6, g = 0.12, life = 26, size = 1 } = {}) {
      for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(0.3, 1) * v; crumbs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.4, g, c: pick(colors), t: rand(0.6, 1) * life, size }); }
    },
  };

  const folk = env.folk = makeFolk(env);
  const cast = () => (scene.cast?.() ?? []).filter((c) => !calm || ['girl', 'yaya', 'xian', 'wang'].includes(c.who)).map((c) => {
    // 脚不低于第 83 行，免得站进云里；首页左边留给欢迎字，不走过去
    const low = c.who === 'xian' || c.who === 'wang' ? 83 : 82, y = typeof c.y === 'function' ? (x) => Math.min(low, c.y(x)) : Math.min(low, c.y);
    return { ...c, y, ...(calm && env.W > 260 && c.lo != null && { lo: Math.max(c.lo, Math.min(c.x, env.W * 0.46)) }) };
  });
  let sized = '';
  // 大小没变就什么都不做：手机上收起地址栏也会触发，每次都重画会卡
  const layout = () => {
    const css = canvas.clientWidth, tall = matchMedia('(pointer: coarse)').matches ? screen.height : innerHeight;
    const phone = matchMedia('(max-width: 720px)').matches;
    TOP = phone ? -40 : -16;
    const next = phone ? 2 : Math.max(3, Math.min(Math.round(css / 400), Math.floor((tall * 0.5) / (H - TOP)))), key = `${css}|${next}|${TOP}`;
    if (key === sized) return false;
    sized = key; scale = next;
    env.W = canvas.width = Math.ceil(css / scale);
    canvas.height = H - TOP;
    kept.clear();
    canvas.style.height = `${(H - TOP) * scale}px`;
    if (scene) folk.set(cast());
    return true;
  };
  const setPhase = () => {
    const h = new Date().getHours();
    env.phase = document.documentElement.dataset.theme === 'night' ? 'night' : h < 7 || h >= 17 ? 'dusk' : 'day';
  };

  function render() {
    env.tick = ticks + env.a;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(0, -TOP);
    scene.draw();
    folk.draw(env.a);
    scene.front?.();
    for (const c of crumbs) rect(c.c, c.x + c.vx * env.a, c.y + c.vy * env.a, c.size, c.size);
    const girl = folk.get('girl');
    if (girl && place) { const x = Math.round((girl.px + (girl.x - girl.px) * env.a) * scale), y = Math.round((girl.py + (girl.y - girl.py) * env.a - (girl.pose === 'edge' || girl.pose === 'floor' ? 25 : 35) - TOP) * scale), key = `${x},${y}`; if (key !== spot) { spot = key; place(x, y); } }
    frame?.(env, name);
    env.tick = ticks;
  }
  function step() {
    env.tick = ++ticks;
    if (awake) awake--;
    for (const c of crumbs) { c.x += c.vx; c.y += c.vy; c.vy += c.g; c.t--; }
    if (crumbs.length) crumbs = crumbs.filter((c) => c.t > 0);
    scene.step?.();
    folk.step();
  }
  // 系统设了“减少动态”时画面静止，点了才动一小会儿
  const live = () => visible && !document.hidden && (!quiet.matches || awake > 0 || folk.held);
  function beat(now) {
    timer = 0;
    // 日夜切换的那一秒停住不画，把力气让给切换动画
    if (document.documentElement.classList.contains('flip')) { then = now; timer = requestAnimationFrame(beat); return; }
    const past = now - then;
    if (past >= DRAW - 4) {
      then = now; owed = Math.min(owed + past, STEP * 3);
      while (owed >= STEP) { owed -= STEP; step(); }
      env.a = owed / STEP;
      render();
    }
    if (live()) timer = requestAnimationFrame(beat);
  }
  function loop() {
    if (timer) return;
    if (live()) { then = performance.now(); timer = requestAnimationFrame(beat); } else render();
  }
  function go(next) {
    name = next; ticks = env.tick = 40; crumbs = []; kept.clear();
    scene = SCENES[name](env);
    folk.set(cast());
    render();
    change(name, scene.tone(), env, scale);
    loop();
  }

  layout(); setPhase(); go(start);
  let later = 0;
  const relayout = () => { clearTimeout(later); later = setTimeout(() => { if (layout()) { render(); change(name, scene.tone(), env, scale); } }, 120); };
  new ResizeObserver(relayout).observe(canvas.parentElement);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(canvas);
  new MutationObserver(() => { setPhase(); kept.clear(); render(); change(name, scene.tone(), env, scale); loop(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', loop);
  // 站牌上的字体下好再画一次
  document.fonts.load("12px 'Blog Pixel'", '縫阪繧').then(() => { if (name === 'station') { kept.clear(); render(); } });

  const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale + TOP }; };
  let press = null;
  canvas.addEventListener('pointerdown', (e) => { const p = at(e), who = folk.find(p); press = { p, who, moved: false }; if (who) { canvas.setPointerCapture(e.pointerId); e.preventDefault(); } });
  canvas.addEventListener('pointermove', (e) => {
    const p = env.mouse = at(e);
    if (press?.who && !press.moved && Math.hypot(p.x - press.p.x, p.y - press.p.y) > 1.2) { press.moved = true; folk.grab(press.who, press.p); loop(); }
    if (press?.moved) folk.drag(p); else canvas.classList.toggle('grab', !!folk.find(p));
    canvas.classList.toggle('grabbing', !!press?.moved);
  });
  const up = (e) => {
    if (!press) return;
    const { p, who, moved } = press; press = null; awake = 60;
    canvas.classList.remove('grabbing');
    if (moved) folk.drop(); else if (e.type === 'pointerup') { if (who) folk.poke(who); else { scene.click(p.x, p.y); shock?.(p.x, p.y); } }
    loop();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!press) env.mouse = null; });
  // 手指按在角色身上时不滚动页面，按在别处照常滚
  canvas.addEventListener('touchstart', (e) => { const r = canvas.getBoundingClientRect(), q = e.touches[0]; if (folk.find({ x: (q.clientX - r.left) / scale, y: (q.clientY - r.top) / scale + TOP })) e.preventDefault(); }, { passive: false });
  return { go, rain() { if (name !== 'pier') go('pier'); awake = 120; scene.rain(); loop(); } };
}
