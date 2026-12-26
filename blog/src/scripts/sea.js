// 每一页的底栏：水面上她们在划船，水底下住着各个场景里掉下来的东西。点水里会撒鱼食，鱼会游过来
import { actor } from './rig.js';
import { PAL, box, paint } from './sprites.js';
import { hash, noise, rand, tint } from './util.js';

const canvas = document.querySelector('#sea'), foot = document.querySelector('.foot'), words = foot.querySelector('.wrap');
const ctx = canvas.getContext('2d', { willReadFrequently: true }), quiet = matchMedia('(prefers-reduced-motion: reduce)');
const TOP = 40; // 水面在第 40 格
let PX = 3; // 一格几个像素。手机上小一号，和 global.css 里 #sea 的高度对应
const LOOK = {
  day: { water: ['#6eaad6', '#5f9ccb', '#4f8bbd', '#3f79ad', '#336a9d'], foam: '#e9f8ff', ray: '#86bde3', sand: ['#c9a878', '#dabd8e', '#e8d0a4', '#f4e2bd'], weed: ['#2f7d62', '#4ba36d', '#7ccf8f'], far: '#4f8bbd' },
  night: { water: ['#2c5a8f', '#244d7e', '#1c406c', '#15335a', '#10294b'], foam: '#8cc4f0', ray: '#346699', sand: ['#4a4f6e', '#5a5f7e', '#6b708d', '#7d829c'], weed: ['#174a4a', '#23665a', '#39846a'], far: '#1c406c' },
};
let W = 0, H = 0, deep = 0, tick = 0, back = null, fish = [], bubbles = [], food = [], timer = 0, seen = false, ticks = 0, then = 0, owed = 0, a = 0, ray = null, sized = '';

const rect = (c, x, y, w = 1, h = 1, on = ctx) => { on.fillStyle = c; on.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const look = () => LOOK[document.documentElement.dataset.theme === 'night' ? 'night' : 'day'];
const swell = (x) => Math.sin(x / 13 + tick / 9) * 1.4 + Math.sin(x / 31 - tick / 15) * 1.6;
const floor = (x) => H - 13 + Math.sin(x / 41) * 3 + Math.sin(x / 13) * 1.2;

// 不动的部分：水色、沙地、珊瑚
function build() {
  const c = look();
  back = box(W, H);
  const b = back.getContext('2d'), put = (...a) => rect(...a, b);
  for (let y = TOP + 4; y < H; y++) for (let x = 0; x < W; x++) put(tint(c.water, y < deep - 6 ? 0 : ((y - deep + 6) / (H - deep + 6)) * 0.95 + (noise(x / 30, y / 6) - 0.5) * 0.12, x, y), x, y, 1, 1);
  for (let x = 0; x < W; x++) { const f = floor(x), hill = f - 9 - noise(x / 26, 5) * 17; for (let y = hill; y < f; y++) put(c.water[3 + ((x + Math.round(y)) & 1 && y < hill + 3 ? 0 : 1)], x, y, 1, 1); for (let y = Math.round(f); y < H; y++) put(tint(c.sand, 0.85 - (y - f) / 22 + (noise(x / 5, y / 3) - 0.5) * 0.7, x, y), x, y, 1, 1); }
  for (let i = 0; i < W / 26; i++) { const x = hash(i + 6) * W, f = floor(x), r = 3 + (i % 3) * 2; for (let y = -r; y <= 0; y++) for (let k = -r; k <= r; k++) if (Math.hypot(k, y) <= r) put(tint(['#5a6478', '#76819a', '#929db4'], 0.7 + y / 20 - k / 14 + hash(k * 3 + y) * 0.2, k, y), x + k, f + y + 1, 1, 1); }
  // 一束光，画一次反复贴
  const tall = H - 6 - deep; ray = box(20 + tall * 0.5, tall); const q = ray.getContext('2d'); for (let y = 0; y < tall; y++) for (let i = 0; i < 12; i += 2) if (hash(i * 3 + 1) > y / tall) rect(c.ray, tall * 0.5 - y * 0.5 + i + (y & 1), y, 1, 1, q);
  // 珊瑚
  const branch = (x, y, a, l, col) => { for (let i = 0; i < l; i++) { x += Math.cos(a) * 0.9; y += Math.sin(a) * 0.9; put(col, x, y, 2, 1); } if (l > 4) { branch(x, y, a - 0.55, l * 0.66, col); branch(x, y, a + 0.5, l * 0.66, col); } };
  for (let i = 0; i < W / 74; i++) { const x = (i + 0.2 + hash(i + 70) * 0.6) * 74; branch(x, floor(x) + 1, -1.57, 7 + hash(i) * 4, ['#e8798f', '#ff9d57', '#b79be8'][i % 3]); }
}
function layout() {
  PX = matchMedia('(max-width: 720px)').matches ? 2 : 3;
  const key = `${canvas.clientWidth}|${canvas.clientHeight}|${PX}`; if (key === sized) return; sized = key; // 大小没变就不重画
  W = canvas.width = Math.ceil(canvas.clientWidth / PX); H = canvas.height = Math.ceil(canvas.clientHeight / PX);
  deep = TOP + Math.ceil((words.offsetTop + words.offsetHeight) / PX) + 4;
  const n = Math.round(W / 58);
  fish = Array.from({ length: n }, (_, i) => ({ kind: ['sardine', 'sardine', 'goldfish', 'sardine', 'puffer', 'goldfish'][i % 6], x: rand(0, W), y: rand(deep, H - 32), v: rand(0.25, 0.7) * (i % 2 ? 1 : -1), s: rand(0, 6) }));
  bubbles = []; food = []; build(); draw();
}

const DECOR = [ // [位置, 东西, 埋进沙里几格]
  [0.12, 'star', 3], [0.32, 'chest', 2], [0.53, 'shell', 2], [0.9, 'bottle', 3],
];
function draw() {
  const c = look(), night = c === LOOK.night;
  ctx.clearRect(0, 0, W, H); ctx.drawImage(back, 0, 0);
  // 水面下斜着的光
  for (let k = 0; k < W / 70; k++) ctx.drawImage(ray, Math.round(k * 74 - 30 + Math.sin(tick / 40 + k) * 5), deep - 10);
  // 海草
  for (let i = 0; i < W / 13; i++) { const x = hash(i + 200) * W, h = 6 + hash(i + 230) * 13, f = floor(x); for (let y = 0; y < h; y++) rect(c.weed[(i + (y >> 2)) % 3], x + Math.sin(tick / 13 + y / 5 + i) * (y / h) * 3, f - y, 2); }
  const small = W < 240;
  DECOR.forEach(([k, what, sunk], i) => { if (small && i % 2) return; const x = Math.round(W * k), rows = { cone: 16, tv: 11, star: 9, chest: 10, shell: 7, radio: 10, bottle: 10 }[what]; paint(ctx, what, x, floor(x + 5) - rows + sunk); });
  // 沉下来的那扇黑门，偶尔睁眼
  const d = Math.round(W * 0.74), df = floor(d + 8) + 3; rect('#ffffff', d - 1, df - 25, 18, 25); rect('#000000', d, df - 24, 16, 24);
  if (tick % 150 > 40) { const s = tick % 50 < 2 ? 1 : 4; rect('#ffffff', d + 3, df - 17, 4, s); rect('#ffffff', d + 9, df - 17, 4, s); if (s > 1) { const e = Math.sin(tick / 25) > 0 ? 1 : 0; rect('#000000', d + 4 + e, df - 16, 2, 2); rect('#000000', d + 10 + e, df - 16, 2, 2); } }
  const cx = Math.round(W * 0.5 + Math.sin(tick / 70) * W * 0.09); paint(ctx, 'crab', cx, floor(cx + 6) - 7 - (tick % 6 < 3 ? 1 : 0));
  for (let i = 0; i < (small ? 1 : 2); i++) { const x = W * (0.13 + i * 0.35) + Math.sin(tick / 50 + i) * 9, y = deep + 12 + i * 5 + Math.sin(tick / 16 + i * 2) * 5; paint(ctx, 'jelly', x, y); }
  for (const f of fish) paint(ctx, f.kind, f.x + f.v * a, f.y + Math.sin(tick / 10 + f.s) * 2, { flip: f.v > 0 });
  for (const p of food) rect('#ffc94d', p.x, p.y + 0.3 * a, 2, 2);
  for (const b of bubbles) { rect(c.foam, b.x, b.y - b.r, b.r * 2 - 1); rect(c.foam, b.x, b.y + b.r, b.r * 2 - 1); rect(c.foam, b.x - 1, b.y - b.r + 1, 1, b.r * 2 - 1); rect(c.foam, b.x + b.r * 2 - 1, b.y - b.r + 1, 1, b.r * 2 - 1); }

  // 水面和船。先画人，再画船身，最后画浪，船就吃在水里
  const at = Math.round(W * (small ? 0.24 : 0.57) + Math.sin(tick / 130) * W * 0.06), y = Math.round(TOP - 2 + swell(at + 38));
  // 人和猫坐在船舱里：船沿以下的部分不画，脚就不会从船底漏出来
  const rock = Math.sin(tick / 9) * 0.5; ctx.save(); ctx.beginPath(); ctx.rect(0, y - 80, W, 77); ctx.clip(); actor(ctx, 'xian', (tick / 300) % 1 < 0.3 ? 'groom' : 'sit', tick / 46, at + 6, y - 3 + rock); actor(ctx, 'yaya', (tick / 420) % 1 < 0.16 ? 'cheer' : 'floor', tick / ((tick / 420) % 1 < 0.16 ? 16 : 60), at + 58, y + ((tick / 420) % 1 < 0.16 ? 5 : 0) + rock); actor(ctx, 'girl', 'give', tick / 40, at + 29, y + 5 + rock, { face: tick % 58 < 2 ? 'blink' : '' }); ctx.restore();
  for (let j = 0; j < 9; j++) { const cut = j * 1.3 + (j > 6 ? 3 : 0); rect(PAL.k, at - 4 + cut, y - 5 + j, 88 - cut * 2); rect(j < 2 ? '#c89062' : j % 3 ? '#a97548' : '#8c5d3a', at - 3 + cut, y - 5 + j, 86 - cut * 2); }
  // 旺旺坐在茶杯里，漂在后面
  const tx = at + (small ? -26 : 104), ty = Math.round(TOP - 3 + swell(tx + 6)); actor(ctx, 'wang', (tick / 260) % 1 < 0.35 ? 'nap' : 'sit', tick / 46, tx + 7, ty - 1);
  for (let j = 0; j < 7; j++) { const cut = j > 4 ? (j - 4) * 2 : 0; rect(PAL.k, tx - 1 + cut, ty - 3 + j, 16 - cut * 2); rect(j === 1 ? '#6eaad6' : '#ffffff', tx + cut, ty - 3 + j, 14 - cut * 2); } rect(PAL.k, tx + 15, ty - 2, 3); rect(PAL.k, tx + 17, ty - 1, 1, 3); rect(PAL.k, tx + 14, ty + 1, 3);
  for (let x = 0; x < W; x++) { const s = Math.round(TOP + swell(x)); rect(c.water[0], x, s, 1, TOP + 6 - s); rect(c.foam, x, s); if (Math.sin(x / 5 + tick / 11) > 0.75) rect(c.foam, x, s + 2); }
  // 船桨划到水里，水下那一截颜色淡一点
  const oar = Math.sin(tick / 9) * 5; for (let i = 0; i < 20; i++) rect(i > 11 ? '#8d8f98' : PAL.T, at + 34 - i * 0.7 + oar * (i / 20), y - 9 + i); rect('#a9a6a0', at + 18 + oar, y + 9, 5, 4);
  if (night) for (let i = 0; i < W / 18; i++) if ((i + (tick >> 3)) % 5) rect('#bff4ff', hash(i + 400) * W + Math.sin(tick / 20 + i) * 4, deep + hash(i + 430) * (H - deep - 16));
}
function step() {
  tick = ++ticks;
  for (const f of fish) {
    const p = food.find((q) => Math.hypot(q.x - f.x, q.y - f.y) < 70);
    if (p) { const dx = p.x - f.x - 6, dy = p.y - f.y - 3; f.v = Math.sign(dx || 1) * Math.max(0.3, Math.min(1.4, Math.abs(dx) / 8)); f.y += Math.sign(dy) * 0.6; if (Math.hypot(dx, dy) < 7) p.gone = true; } else if (Math.abs(f.v) > 0.8) f.v *= 0.97;
    f.x += f.v; if (f.x < -16) f.x = W + 2; if (f.x > W + 2) f.x = -15;
  }
  for (const p of food) p.y += 0.3;
  food = food.filter((p) => !p.gone && p.y < floor(p.x));
  for (const b of bubbles) { b.y -= 0.7; b.x += Math.sin(tick / 6 + b.y) * 0.3; }
  bubbles = bubbles.filter((b) => b.y > TOP + 6);
  if (tick % 22 === 0) { const x = [0.32, 0.53, 0.74][(tick / 22) % 3 | 0] * W + 6; bubbles.push({ x, y: floor(x) - 10, r: rand(1, 3) | 0 }); }
}
// 每秒走 12.5 步、画 30 次，看不见的时候完全停下
function beat(now) {
  timer = 0; const past = now - then;
  if (past >= 28) { then = now; owed = Math.min(owed + past, 240); while (owed >= 80) { owed -= 80; step(); } a = owed / 80; tick = ticks + a; draw(); tick = ticks; }
  run();
}
function run() { if (timer || !seen || document.hidden || quiet.matches) return; timer = requestAnimationFrame(beat); }

layout();
new ResizeObserver(layout).observe(foot);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; then = performance.now(); run(); }).observe(canvas);
document.addEventListener('visibilitychange', run);
new MutationObserver(() => { build(); draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
foot.addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / PX, y = (e.clientY - r.top) / PX;
  for (let i = 0; i < 5; i++) { food.push({ x: x + rand(-8, 8), y: y + rand(-4, 4) }); bubbles.push({ x: x + rand(-6, 6), y, r: rand(1, 4) | 0 }); }
});
