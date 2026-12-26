// 页头下面的像素液态玻璃。样式在 styles/glass.css
// Firefox 的 backdrop-filter 不认 feDisplacementMap，但认 feOffset。像素风的折射本来就该一格一格地跳，
// 所以每一格用一个 feOffset 平移就够了，不需要位移贴图；马赛克也是用平移拼出来的。
const root = document.documentElement, bar = document.querySelector('.top');
const CELL = 6; // 玻璃上一格的边长（css px），实际会取整到物理像素
const RINGS = [[1, 2], [0, 5]]; // [从边缘数第几格, 往里取几格远的画面]，越靠边弯得越厉害
let glass, key, shine;

const el = (tag, cls = '') => Object.assign(document.createElement(tag), { className: cls });
const move = (dx, dy) => `<feOffset in="SourceGraphic" dx="${dx}" dy="${dy}"/>`;
const only = (row, name) => `<feColorMatrix values="${[0, 1, 2].map((r) => [0, 1, 2].map((c) => +(r === row && c === row)).join(' ') + ' 0 0').join(' ')} 0 0 0 1 0" result="${name}"/>`;
// 色散：红往左、蓝往右错开一格，绿不动
const split = (c) => move(-c, 0) + only(0, 'r') + move(c, 0) + only(2, 'b') + move(0, 0) + only(1, 'g')
  + '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>';

function build() {
  const d = devicePixelRatio;
  if (key === (key = d)) return;
  const n = Math.max(2, Math.round(CELL * d)), c = n / d, layers = [], defs = [];
  // 每层都是「把背后的画面平移一下」+「用 mask 只留下该换的格子」，后一层看得到前一层的结果
  const layer = (filter, mask = '', box = {}) => {
    const i = el('i');
    if (filter[0] === '<') { defs.push(`<filter id="glass${defs.length}" x="0" y="0" width="100%" height="100%">${filter}</filter>`); filter = `url(#glass${defs.length - 1})`; }
    i.style.backdropFilter = filter; i.style.mask = mask; Object.assign(i.style, box);
    layers.push(i);
  };
  const strip = (to, a, b) => `linear-gradient(to ${to}, #0000 ${a * c}px, #000 ${a * c}px ${b * c}px, #0000 ${b * c}px)`;
  layer('blur(1.5px)'); // 先糊一点点，后面取样时字不会碎成噪点
  for (const [k, by] of RINGS) {
    const reach = (k + by + 1) * c + 'px'; // 层只开到够取样的大小，越小越省
    layer(move(0, -by * c), strip('bottom', k, k + 1), { bottom: 'auto', height: reach });
    layer(move(0, by * c), strip('top', k, k + 1), { top: 'auto', height: reach });
    layer(move(-by * c, 0), strip('right', k, k + 1), { right: 'auto', width: reach });
    layer(move(by * c, 0), strip('left', k, k + 1), { left: 'auto', width: reach });
  }
  layer(split(c), ['bottom', 'top', 'right', 'left'].map((to) => `${strip(to, 0, 3)} center / calc(100% - ${4 * c}px) 100% no-repeat`).join()); // 左右各让出两格，错位后那里会缺颜色
  // 马赛克：每格的第 1 个像素抄给第 2 个，前 2 个抄给后 2 个，再 4 个……横竖各做 log2(n) 次，整格就成了一个颜色
  for (const v of [0, 1]) for (let l = 1; l < n; l *= 2) {
    const a = l / d, b = Math.min(2 * l, n) / d;
    layer(v ? move(0, a) : move(a, 0), `repeating-linear-gradient(${v ? 180 : 90}deg, #0000 0 ${a}px, #000 ${a}px ${b}px, #0000 ${b}px ${c}px)`);
  }
  glass.querySelectorAll('i, svg').forEach((e) => e.remove());
  glass.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" color-interpolation-filters="sRGB">${defs.join('')}</svg>`);
  glass.querySelector('svg').after(...layers);
}
// 格子要和物理像素对齐，不然边会发虚
function snap() {
  glass.style.translate = '';
  const d = devicePixelRatio, { left, top } = (glass.querySelector('i') || glass).getBoundingClientRect(), fix = (v) => (Math.round(v * d) / d - v).toFixed(4) + 'px';
  if (root.classList.contains('away')) glass.style.translate = `${fix(left)} ${fix(top)}`;
}
// 高光跟着滚动走，也是一格一格地走
function gleam() {
  const x = Math.round(scrollY / 24) * CELL;
  if (x !== shine) glass.style.setProperty('--gleam-x', (shine = x) + 'px');
}
// 没有显卡加速的机器会很吃力：玻璃出来时数一数帧，连着两次低于 30 帧就换成不透光的简单版
let slow = 0;
function probe() {
  if (!root.classList.contains('away') || root.classList.contains('glass-lite') || slow < 0) return;
  let n = 0; const t = performance.now();
  const tick = () => {
    if (document.hidden || root.classList.contains('flip')) return; // 切到别的页面、日夜切换时的帧数不算数
    n++;
    const ms = performance.now() - t;
    if (ms < 700) return requestAnimationFrame(tick);
    if (n / ms * 1000 >= 30) { slow = -1; return; }
    if (++slow > 1) lite(); else probe();
  };
  requestAnimationFrame(tick);
}
function lite() {
  root.classList.add('glass-lite');
  glass.querySelectorAll('i, svg').forEach((e) => e.remove());
  try { sessionStorage.setItem('glass', 'lite'); } catch { /* 存不了就每页重新数 */ }
}

if (bar) {
  glass = el('div', 'glass');
  glass.setAttribute('aria-hidden', 'true');
  glass.append(el('b', 'water'), el('b', 'gleam'), el('b', 'rim'), el('b', 'cast'));
  bar.prepend(glass);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let saved; try { saved = sessionStorage.getItem('glass'); } catch { /* 隐私模式 */ }
  // Safari 没测过，查到的资料说 backdrop-filter 里的 url() 不可靠，先直接用简单版
  if (saved || 'GestureEvent' in window || !CSS.supports('backdrop-filter', 'url(#a)') || matchMedia('(prefers-reduced-transparency: reduce)').matches) lite();
  const fit = () => { if (!root.classList.contains('glass-lite')) build(); snap(); };
  fit(); gleam();
  if (!still) addEventListener('scroll', () => requestAnimationFrame(gleam), { passive: true });
  addEventListener('resize', fit);
  // 收拢的动画走完再对齐一次；第一次出来时顺便数帧
  let timer; const start = () => {
    let was = root.classList.contains('away');
    new MutationObserver(() => { const now = root.classList.contains('away'); if (now === was) return; was = now; clearTimeout(timer); timer = setTimeout(snap, 1200); probe(); }).observe(root, { attributeFilter: ['class'] });
    timer = setTimeout(() => { snap(); probe(); }, 1200);
  };
  document.readyState === 'complete' ? start() : addEventListener('load', start);
}
