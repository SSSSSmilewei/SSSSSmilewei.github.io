// 全站共用：主题、字体、简繁、弹窗、搜索
const root = document.documentElement;
const $ = (s) => document.querySelector(s);
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* 隐私模式下存不了就算了 */ } };
const load = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

$('#theme')?.addEventListener('click', () => save('theme', (root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night')));
$('#font')?.addEventListener('click', () => save('font', (root.dataset.font = root.dataset.font === 'pixel' ? 'sans' : 'pixel')));

// 简 → 繁：字典较大，点了才下载；还原直接刷新
async function toTrad() {
  const { Converter } = await import('opencc-js/cn2t');
  const convert = Converter({ from: 'cn', to: 'tw' });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('script,style,pre,code,[lang="ja"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) { const t = convert(walker.currentNode.data); if (t !== walker.currentNode.data) walker.currentNode.data = t; }
  root.lang = 'zh-TW';
  window.__trad = convert;
  $('#trad').textContent = '简';
}
if ($('#trad')) {
  $('#trad').addEventListener('click', () => {
    if (load('trad') === '1') { save('trad', '0'); location.reload(); } else { save('trad', '1'); toTrad(); }
  });
  if (load('trad') === '1') toTrad();
}

// 头像
const setAvatar = (src) => window.__setAvatar?.(src);
setAvatar(load('avatar')); // 页头以下的头像也换上
document.querySelectorAll('[data-avatar]').forEach((b) => b.addEventListener('click', () => { save('avatar', b.dataset.avatar); setAvatar(b.dataset.avatar); }));

// 弹窗
document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) { $(`#${open.dataset.open}`).showModal(); if (open.dataset.open === 'search') loadIndex(); }
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  if (e.target.tagName === 'DIALOG') e.target.close();
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !e.target.closest('input,textarea,dialog') && $('#search')) { e.preventDefault(); $('#search').showModal(); loadIndex(); }
});

// 搜索：按字面匹配，标题 > 标签 > 正文
let index;
const loadIndex = async () => { index ??= await fetch('/search.json').then((r) => r.json()).catch(() => null); search(); };
const input = $('#search input');
function search() {
  const list = $('#search .results');
  const q = input.value.trim().toLowerCase();
  list.replaceChildren();
  const say = (t) => { const li = document.createElement('li'); li.className = 'sub'; li.textContent = t; list.append(li); };
  if (!q) return;
  if (!index) return say('搜索没加载出来，刷新页面再试一次。');
  const words = q.split(/\s+/);
  const hits = index
    .map((p) => {
      const t = p.title.toLowerCase(), g = p.tags.join(' ').toLowerCase(), b = p.text.toLowerCase();
      if (!words.every((w) => t.includes(w) || g.includes(w) || b.includes(w))) return null;
      return { ...p, score: words.reduce((a, w) => a + (t.includes(w) ? 10 : 0) + (g.includes(w) ? 5 : 0) + (b.includes(w) ? 1 : 0), 0) };
    })
    .filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
  if (!hits.length) return say('没找到，换个词试试。');
  for (const h of hits) {
    const at = Math.max(0, h.text.toLowerCase().indexOf(words[0]));
    const cut = h.text.slice(Math.max(0, at - 24), at + 70);
    const li = document.createElement('li'), a = document.createElement('a'), small = document.createElement('small');
    a.href = h.url; a.textContent = h.title;
    const i = cut.toLowerCase().indexOf(words[0]);
    if (i < 0) small.textContent = cut;
    else { const m = document.createElement('mark'); m.textContent = cut.slice(i, i + words[0].length); small.append(cut.slice(0, i), m, cut.slice(i + words[0].length)); }
    a.append(small); li.append(a); list.append(li);
  }
}
input?.addEventListener('input', search);
