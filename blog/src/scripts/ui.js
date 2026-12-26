// 全站共用：主题、语言橱窗、简繁
import { setupLang } from './globe.js';
const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* 隐私模式下存不了就算了 */ } };
const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

// 日夜切换：新的颜色从按钮那里一格一格漫开，边缘是大像素。不支持的浏览器直接换
const flip = () => save('theme', (root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night'));
function blot(x, y, radius, cell, step) {
  const rows = Math.ceil(radius / cell), left = [], right = [], wide = (j) => { const w = Math.sqrt(Math.max(0, rows * rows - j * j)), h = Math.sin(j * 12.9 + step * 78.2) * 43758.5; return Math.max(0, Math.round(w + (h - Math.floor(h) - 0.5) * 2.4)) * cell; };
  for (let j = -rows; j <= rows; j++) { const a = y + j * cell, b = a + cell, w = wide(j); right.push(`${x + w}px ${a}px`, `${x + w}px ${b}px`); left.unshift(`${x - w}px ${b}px`, `${x - w}px ${a}px`); }
  return `polygon(${[...right, ...left].join()})`;
}
$('#theme')?.addEventListener('click', async (e) => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip();
  const b = e.currentTarget.getBoundingClientRect(), x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2), far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 60, cell = innerWidth < 721 ? 18 : 24, n = 30;
  root.classList.add('flip');
  const change = document.startViewTransition(flip);
  try {
    await change.ready;
    root.animate(Array.from({ length: n + 1 }, (_, i) => ({ clipPath: blot(x, y, far * (i / n) ** 1.5, cell, i), easing: 'steps(1, end)' })), { duration: 900, fill: 'both', pseudoElement: '::view-transition-new(root)' });
    await change.finished;
  } catch { /* 连点两下时前一次会被打断，颜色照样换好了 */ }
  root.classList.remove('flip');
});

// 简 → 繁：字典较大，点了才下载；还原直接刷新
async function toTrad() {
  const { Converter } = await import('opencc-js/cn2t');
  const convert = Converter({ from: 'cn', to: 'tw' });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('script,style,pre,code,[lang="ja"],[data-keep]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) { const t = convert(walker.currentNode.data); if (t !== walker.currentNode.data) walker.currentNode.data = t; }
  root.lang = 'zh-TW';
  window.__trad = convert;
}
// 往下翻的时候页头收小一点
// 手机上读文章时，往下滑页头让开，往回滑一点就回来；语言菜单开着、键盘焦点在页头里时不收
let lastY = scrollY;
const reading = $('.article') && matchMedia('(max-width: 720px)');
const away = () => {
  root.classList.toggle('away', scrollY > 40);
  if (!reading) return;
  const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight)), d = y - lastY; // 减掉回弹
  if (!reading.matches || y < 240 || $('.top [aria-expanded="true"]') || $('.top :focus-visible')) root.classList.remove('down');
  else if (Math.abs(d) > 6) root.classList.toggle('down', d > 0);
  if (Math.abs(d) > 6 || y < 240) lastY = y;
};
$('.top')?.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) root.classList.remove('down'); });
addEventListener('scroll', away, { passive: true }); away();

const shop = $('#shop'), globe = setupLang();

const zh = root.lang.startsWith('zh');
function mark(trad) {
  shop.querySelectorAll('[data-trad]').forEach((a) => (a.dataset.trad === (trad ? '1' : '0') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  globe.refresh();
}
shop.querySelectorAll('[data-trad]').forEach((a) => a.addEventListener('click', (e) => {
  const was = load('trad') === '1', want = a.dataset.trad === '1';
  save('trad', a.dataset.trad);
  if (!zh) return; // 从别的语言过来，直接打开中文页
  e.preventDefault();
  globe.close();
  if (want && !was) { mark(true); toTrad(); } else if (!want && was) location.reload();
}));
if (zh && load('trad') === '1') { mark(true); toTrad(); }
