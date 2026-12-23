import { CATCHES, spriteUrl, startScene } from './scene.js';

const $ = (s) => document.querySelector(s);
const en = $('.hero').dataset.lang === 'en';
const lines = JSON.parse($('#lines').textContent);
const line = $('#line'), sub = $('#line-sub'), fishLabel = $('#fish span:last-child');
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const trad = (t) => window.__trad?.(t) ?? t;
let at = 0, typing;

// 对话框：逐字打出来。完整句子放在 aria-label 里，读屏不会一个字一个字念
function say(text, small = '', ja = false) {
  clearInterval(typing);
  const t = [...(ja ? text : trad(text))];
  line.lang = ja ? 'ja' : '';
  const full = document.createElement('span'), shown = document.createElement('span');
  full.textContent = t.join(''); full.className = 'sr'; shown.setAttribute('aria-hidden', 'true');
  line.replaceChildren(full, shown);
  sub.textContent = trad(small);
  if (quiet.matches) { shown.textContent = t.join(''); return; }
  let i = 0;
  typing = setInterval(() => { shown.textContent = t.slice(0, ++i).join(''); if (i >= t.length) clearInterval(typing); }, 45);
}
$('#next').addEventListener('click', () => { at = (at + 1) % lines.length; const l = lines[at]; say(l.t, l.sub, l.ja); });

const load = () => { try { return JSON.parse(localStorage.getItem('basket')) ?? {}; } catch { return {}; } };
const TEXT = en
  ? { cast: 'Waiting for a bite… pull when you see the "!"', bite: 'A bite! Pull!', miss: 'It got away.', early: 'Too early, nothing on the hook.', got: 'Caught: ', fresh: ' (new!)', btn: ['Cast', 'Pull'] }
  : { cast: '等鱼上钩……看到「！」就收竿。', bite: '上钩了，快收竿！', miss: '跑掉了。', early: '收早了，钩上什么都没有。', got: '钓到了：', fresh: '（第一次！）', btn: ['抛竿', '收竿'] };
const EN = { sardine: 'Sardine', goldfish: 'Pixel goldfish', puffer: 'Angry puffer', coin: 'Arcade token', fries: 'Fries', bottle: 'Message in a bottle', ipod: 'Old iPod', moon: "The moon's reflection" };
const nameOf = (c) => (en ? EN[c.id] : c.name);

function drawBasket() {
  const got = load();
  $('#count').textContent = `${CATCHES.filter((c) => got[c.id]).length}/${CATCHES.length}`;
  $('#catches').replaceChildren(...CATCHES.map((c) => {
    const li = document.createElement('li'), img = new Image(), div = document.createElement('div'), b = document.createElement('b');
    const s = spriteUrl(c.id), n = got[c.id];
    Object.assign(img, { src: s.src, width: s.w * 4, height: s.h * 4, alt: '' });
    li.className = n ? '' : 'none';
    b.textContent = n ? trad(`${nameOf(c)} ×${n}`) : '？？？';
    div.append(b, n ? (en ? '' : trad(c.text)) : en ? 'Not caught yet' : trad('还没钓到'));
    li.append(img, div);
    return li;
  }));
}
drawBasket();

const scene = startScene($('#scene'), {
  onFish(event, item) {
    fishLabel.textContent = TEXT.btn[event === 'cast' || event === 'bite' ? 1 : 0];
    if (event !== 'catch') return say(TEXT[event]);
    const got = load(), fresh = !got[item.id];
    got[item.id] = (got[item.id] ?? 0) + 1;
    try { localStorage.setItem('basket', JSON.stringify(got)); } catch { /* 存不了也能玩 */ }
    say(TEXT.got + nameOf(item) + (fresh ? TEXT.fresh : ''), en ? '' : item.text);
    drawBasket();
  },
});
$('#fish').addEventListener('click', () => scene.pull());

// ↑↑↓↓←→←→BA：沙丁鱼大丰收
const code = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';
let keys = [];
addEventListener('keydown', (e) => { keys = [...keys, e.key].slice(-10); if (keys.join() === code) { keys = []; scene.rain(); say(en ? 'Sardines everywhere!' : 'イワシが つちから はえてくるんだ！', '', !en); } });
