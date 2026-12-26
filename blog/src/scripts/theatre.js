// 小剧场（/play/）：角色、会动的字和自言自语的气泡都在这里
import { pickScene, startStage } from './stage.js';
import { makeWords } from './words.js';

const $ = (s) => document.querySelector(s);
const hero = $('.hero'), bubble = $('#bubble'), line = $('#line'), sub = $('#line-sub');
const { mood, lines } = JSON.parse($('#lines').textContent);
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
const trad = (t) => window.__trad?.(t) ?? t;
let at = Math.floor(Math.random() * lines.length), typing = 0, fading = 0, waiting = 0;

// 慢慢打出来，停很久，再淡掉
function talk({ t, sub: small = '', ja = false }) {
  clearInterval(typing); clearTimeout(fading); clearTimeout(waiting);
  const text = [...(ja ? t : trad(t))];
  line.lang = ja ? 'ja' : '';
  sub.textContent = trad(small);
  bubble.classList.add('on');
  if (quiet) { line.textContent = text.join(''); return; }
  let i = 0;
  line.textContent = '';
  typing = setInterval(() => { line.textContent = text.slice(0, ++i).join(''); if (i >= text.length) clearInterval(typing); }, 90);
  fading = setTimeout(() => { bubble.classList.remove('on'); waiting = setTimeout(next, 9000); }, 12000 + text.length * 150);
}
function next() { if (document.hidden) { waiting = setTimeout(next, 4000); return; } talk(lines[at++ % lines.length]); }

let start = pickScene();
const words = makeWords($('.title'), hero, quiet);
const stage = startStage($('#scene'), {
  start,
  change(name, tone, env, scale) {
    hero.dataset.tone = tone;
    words.layout(scale, (env.H - env.TOP) * scale);
    import('./drift.js').then((d) => d.drift(name, env, scale));
  },
  frame: words.frame,
  shock: (x, y) => words.shock(x, y),
  place(x, y) { const half = Math.min(126, hero.clientWidth / 2); bubble.style.transform = `translate(${Math.max(half, Math.min(hero.clientWidth - half, x))}px, ${y}px) translate(-50%, -100%)`; },
});
document.fonts.ready.then(words.reset);
setTimeout(() => talk({ t: mood[start] }), 2000);

const picks = [...document.querySelectorAll('#picks button')], mark = () => picks.forEach((b) => b.setAttribute('aria-pressed', b.dataset.scene === start));
for (const b of picks) b.addEventListener('click', () => { start = b.dataset.scene; mark(); stage.go(start); words.reset(true); history.replaceState(null, '', `#${start}`); talk({ t: mood[start] }); });
mark();

// ↑↑↓↓←→←→BA：沙丁鱼大丰收
const code = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';
let keys = [];
addEventListener('keydown', (e) => { keys = [...keys, e.key].slice(-10); if (keys.join() === code) { keys = []; stage.rain(); } });
