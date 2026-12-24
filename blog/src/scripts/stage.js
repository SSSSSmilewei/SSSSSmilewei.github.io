// 首页的小舞台：负责画布、时间、季节、声音；每个场景是 scenes/ 里的一个文件
import { PAL, paint } from './sprites.js';
import pier from './scenes/pier.js';
import tuna from './scenes/tuna.js';
import hole from './scenes/hole.js';
import city from './scenes/city.js';
import station from './scenes/station.js';
import vow from './scenes/vow.js';
import stream from './scenes/stream.js';
import door from './scenes/door.js';

const SCENES = { pier, tuna, hole, city, station, vow, stream, door };
const H = 96;

export const rand = (a, b) => a + Math.random() * (b - a);
export const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

let audio;
/** 现场合成的小声音，没有用任何歌曲素材 */
export function tone(freq, len = 0.12, { type = 'square', vol = 0.05 } = {}) {
  audio ??= new AudioContext();
  audio.resume();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + 0.01;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}

export function startStage(canvas, { say, win, change, sound }) {
  const ctx = canvas.getContext('2d');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const month = new Date().getMonth() + 1;
  let scale = 4, bits = [], timer = 0, visible = true, scene, name;

  const rect = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const env = {
    ctx, H, rect, W: 0, tick: 0, phase: 'day',
    season: month === 12 || month <= 2 ? 'snow' : month <= 5 ? 'petal' : month <= 8 ? 'firefly' : 'leaf',
    get still() { return quiet.matches; },
    paint: (n, x, y, o) => paint(ctx, n, x, y, o),
    blob(c, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y + r * 0.6)); rect(c, cx - w, cy + y, w * 2 + 1); } },
    text(s, x, y, c) { ctx.font = "12px 'Mizu Pixel', monospace"; ctx.textBaseline = 'top'; ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y)); },
    /** 角色隔一阵眨一次眼 */
    girl(x, y, o = {}) {
      paint(ctx, 'girl', x, y, o);
      if (env.tick % 45 < 2) for (const e of o.flip ? [8, 13] : [3, 8]) { rect(PAL.s, x + e, y + 10, 3, 2); rect(PAL.k, x + e, y + 11, 3); }
    },
    say, win,
    beep: (f, len, o) => sound() && tone(f, len, o),
  };

  const layout = () => {
    const css = canvas.clientWidth;
    scale = css < 720 ? 3 : 4;
    env.W = canvas.width = Math.ceil(css / scale);
    canvas.height = H;
    bits = Array.from({ length: Math.round(env.W / 9) }, () => ({ x: rand(0, env.W), y: rand(0, H), v: rand(0.3, 0.9), s: Math.random() }));
  };
  const setPhase = () => {
    const h = new Date().getHours();
    env.phase = document.documentElement.dataset.theme === 'night' ? 'night' : h < 7 || h >= 17 ? 'dusk' : 'day';
  };

  function drawBits() {
    const { season, phase, tick, W } = env;
    if (season === 'firefly' && phase !== 'night') return;
    for (const b of bits) {
      if (season === 'firefly') { if ((tick + b.s * 40) % 24 < 12) rect('#fff1a8', b.x + Math.sin(tick / 9 + b.s * 9) * 4, 20 + b.y * 0.5); continue; }
      b.y += b.v; b.x -= season === 'snow' ? 0.15 : 0.45;
      if (b.y > H) { b.y = -2; b.x = rand(0, W + 20); }
      const c = { snow: phase === 'night' ? '#dcecff' : '#ffffff', petal: '#ff9ddb', leaf: '#ff9d57' }[season];
      rect(c, b.x + Math.sin(tick / 6 + b.s * 9) * 2, b.y, b.s > 0.6 ? 2 : 1, b.s > 0.8 ? 2 : 1);
    }
  }
  function render() {
    ctx.clearRect(0, 0, env.W, H);
    scene.draw();
    if (scene.bits) drawBits();
  }
  const live = () => visible && !document.hidden && (!env.still || scene.busy());
  function loop() {
    clearInterval(timer);
    render();
    // 系统设了“减少动态”时，只在玩的时候才动
    if (live()) timer = setInterval(() => {
      env.tick++;
      scene.step?.();
      render();
      if (!live()) loop();
    }, scene.rate);
  }
  const refresh = () => { change(name, scene); loop(); };
  env.refresh = refresh;

  function go(next) {
    scene?.leave?.();
    name = next in SCENES ? next : 'pier';
    env.tick = 0;
    scene = SCENES[name](env);
    refresh();
  }

  layout(); setPhase(); go('pier');
  new ResizeObserver(() => { layout(); render(); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(canvas);
  new MutationObserver(() => { setPhase(); refresh(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', loop);
  // 站牌上的字体按需下载，下好再画一次
  document.fonts.load("12px 'Mizu Pixel'", '圍笑').then(render);

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    scene.click?.((e.clientX - r.left) / scale, (e.clientY - r.top) / scale);
    refresh();
  });
  return {
    go,
    act: () => { scene.act(); refresh(); },
    extra: (i) => { scene.extra[i].run(); refresh(); },
    /** 返回 true 表示这个键被场景用掉了 */
    key(dx) { if (!scene.move || !scene.busy()) return false; scene.move(dx); refresh(); return true; },
    rain: () => { if (name !== 'pier') go('pier'); scene.rain(); loop(); },
  };
}
