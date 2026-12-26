// 文章页的登录、评论、划线。数据来自 /api（worker/index.js）
const $ = (s) => document.querySelector(s);
const box = $('#comments'), prose = $('.prose'), pen = $('#pen'), slug = box.dataset.slug;
const trad = (t) => window.__trad?.(t) ?? t;
let me = null, owner = false, comments = [], marks = [], quoting = null, replying = null;

const api = async (path, method = 'GET', data) => {
  const r = await fetch(`/api/${path}`, { method, headers: data ? { 'Content-Type': 'application/json' } : {}, body: data && JSON.stringify(data) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  return j;
};
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---- 文字定位：记下在正文里的起止位置和原文，文章改过就按原文找最近的一处 ----
const nodes = () => {
  const w = document.createTreeWalker(prose, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) }), out = [];
  while (w.nextNode()) out.push(w.currentNode);
  return out;
};
const textNow = () => nodes().map((n) => n.data).join('');
const origin = textNow(); // 转繁体之前的原文

function nearest(text, quote, start) {
  let best = -1;
  for (let i = text.indexOf(quote); i >= 0; i = text.indexOf(quote, i + 1)) if (best < 0 || Math.abs(i - start) < Math.abs(best - start)) best = i;
  return best;
}
function locate({ start, quote }) {
  const now = textNow(), same = now.length === origin.length;
  const q = same ? quote : trad(quote), at = nearest(same ? origin : now, q, start);
  return at < 0 ? null : [at, at + q.length];
}
function wrap([from, to], cls, run) {
  let pos = 0;
  for (const n of nodes()) {
    const a = Math.max(from, pos), b = Math.min(to, pos + n.length), base = pos;
    pos += n.length;
    if (a >= b || !n.data.slice(a - base, b - base).trim()) continue;
    const r = document.createRange(), m = el('mark', { className: `line ${cls}` });
    r.setStart(n, a - base); r.setEnd(n, b - base);
    r.surroundContents(m);
    m.addEventListener('click', (e) => { if (e.target.closest('a') || !getSelection().isCollapsed) return; e.stopPropagation(); run(m); });
  }
}
function drawLines() {
  prose.querySelectorAll('mark.line').forEach((m) => m.replaceWith(...m.childNodes));
  prose.normalize();
  for (const m of marks) { const at = locate(m); if (at) wrap(at, m.mine ? 'mine' : '', (e) => menu(e, m)); }
  for (const c of comments) if (c.quote) { const at = locate(c); if (at) wrap(at, `said c${c.id}`, () => jump($(`#c${c.id}`))); }
}
function jump(target) {
  if (!target) return;
  target.scrollIntoView({ block: 'center' });
  target.classList.add('on'); setTimeout(() => target.classList.remove('on'), 2000);
}

// ---- 选中文字后冒出来的小工具 ----
function showPen(rect, ...items) {
  pen.replaceChildren(...items);
  pen.hidden = false;
  const x = Math.max(12, Math.min(innerWidth - pen.offsetWidth - 15, rect.left + rect.width / 2 - pen.offsetWidth / 2));
  // 手机系统自己的菜单在上面，所以触屏时放下面
  const below = matchMedia('(pointer: coarse)').matches || rect.top < pen.offsetHeight + 90;
  pen.style.left = `${x + scrollX}px`;
  pen.style.top = `${scrollY + (below ? rect.bottom + 15 : rect.top - pen.offsetHeight - 12)}px`;
}
const button = (label, run) => { const b = el('button', { type: 'button', textContent: trad(label) }); b.addEventListener('mousedown', (e) => e.preventDefault()); b.addEventListener('click', run); return b; };
const note = (text) => el('span', { textContent: trad(text) });

function picked() {
  const s = getSelection();
  if (!s.rangeCount || s.isCollapsed) return null;
  const r = s.getRangeAt(0);
  if (!prose.contains(r.commonAncestorContainer)) return null;
  let pos = 0, from = -1, to = -1;
  for (const n of nodes()) {
    if (r.intersectsNode(n)) {
      const a = n === r.startContainer ? r.startOffset : 0, b = n === r.endContainer ? r.endOffset : n.length;
      if (a < b) { if (from < 0) from = pos + a; to = pos + b; }
    }
    pos += n.length;
  }
  const now = textNow(), src = now.length === origin.length ? origin : now;
  while (from < to && /\s/.test(src[from])) from++;
  while (to > from && /\s/.test(src[to - 1])) to--;
  return to - from < 2 ? null : { start: from, quote: src.slice(from, to), rect: r.getBoundingClientRect() };
}
function offer() {
  const p = picked();
  if (!p) return;
  if (p.quote.length > 500) return showPen(p.rect, note('太长了，一次最多 500 字'));
  showPen(p.rect, button('划线', () => act('mark', p)), button('评论', () => act('talk', p)));
}
async function act(kind, { start, quote, rect }) {
  if (!me) {
    // 先记下来，登录回来接着做
    try { sessionStorage.setItem('pending', JSON.stringify({ slug, kind, start, quote })); } catch { /* 记不住就重新选一次 */ }
    return showPen(rect, note('要先登录'), el('a', { href: $('#login-box a').href, textContent: trad('用 GitHub 登录') }));
  }
  pen.hidden = true;
  getSelection().removeAllRanges();
  if (kind === 'talk') return compose({ start, quote });
  try { await api('marks', 'POST', { slug, start, quote }); await refresh(); } catch (e) { showPen(rect, note(e.message)); }
}
function menu(target, m) {
  const items = [note(`${m.count} 人划过`)];
  if (m.mine) items.push(button('取消划线', async () => { pen.hidden = true; await api(`marks/${m.mine}`, 'DELETE').catch(() => {}); refresh(); }));
  else items.push(button('我也划', () => act('mark', { ...m, rect: target.getBoundingClientRect() })));
  items.push(button('评论', () => act('talk', { ...m, rect: target.getBoundingClientRect() })));
  showPen(target.getBoundingClientRect(), ...items);
}

// ---- 评论 ----
const form = $('#talk-form'), field = $('#talk-text');
function compose({ quote = null, start = 0, parent = null } = {}) {
  quoting = quote ? { quote, start } : null; replying = parent;
  $('#talk-quote').hidden = !quote; $('#talk-quote').textContent = quote ? trad(quote) : '';
  $('#talk-me').textContent = parent ? trad(`回复 @${parent.login}`) : `@${me.login}`;
  $('#talk-cancel').hidden = !quote && !parent;
  $('#talk-error').textContent = '';
  if (quote || parent) { form.scrollIntoView({ block: 'center' }); field.focus({ preventScroll: true }); }
}
$('#talk-cancel').addEventListener('click', () => compose());
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const send = form.querySelector('.send button');
  send.disabled = true;
  try {
    const { id } = await api('comments', 'POST', { slug, body: field.value, parent: replying?.id, ...quoting });
    field.value = ''; compose(); await refresh(); jump($(`#c${id}`));
  } catch (err) { $('#talk-error').textContent = trad(err.message); }
  send.disabled = false;
});
$('#logout').addEventListener('click', async () => { await api('logout', 'POST'); location.reload(); });

const when = (t) => new Date(t).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replaceAll('/', '.');
function card(c) {
  const acts = el('span', { className: 'acts' });
  if (me && !c.deleted) acts.append(button('回复', () => compose({ parent: { id: c.parent ?? c.id, login: c.login } })));
  if (me && !c.deleted && (owner || c.login === me.login)) acts.append(button('删除', async (e) => {
    const b = e.currentTarget;
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = trad('确定删除？'); setTimeout(() => { delete b.dataset.sure; b.textContent = trad('删除'); }, 3000); return; }
    await api(`comments/${c.id}`, 'DELETE').catch(() => {}); refresh();
  }));
  const bar = c.deleted
    ? el('div', { className: 'bar' }, el('span', { textContent: trad('已删除') }))
    : el('div', { className: 'bar' }, el('img', { src: `https://avatars.githubusercontent.com/u/${c.uid}?s=48`, alt: '', loading: 'lazy' }), el('a', { href: `https://github.com/${c.login}`, rel: 'nofollow noopener', textContent: `@${c.login}` }), el('time', { textContent: when(c.at) }), acts);
  const art = el('article', { className: 'talk-card box', id: `c${c.id}` }, bar);
  if (c.quote) { const q = el('blockquote', { textContent: trad(c.quote) }); q.addEventListener('click', () => jump(prose.querySelector(`.c${c.id}`))); art.append(q); }
  if (!c.deleted) art.append(el('p', { className: 'talk-body', textContent: c.body }));
  const li = el('li', {}, art), kids = comments.filter((k) => k.parent === c.id);
  if (kids.length) li.append(el('ol', {}, ...kids.map(card)));
  return li;
}
async function refresh() {
  ({ me, owner, comments, marks } = await api(`post?slug=${encodeURIComponent(slug)}`));
  $('#login-box').hidden = !!me; form.hidden = !me; $('#logout').hidden = !me;
  $('#talk-count').textContent = comments.filter((c) => !c.deleted).length || '';
  // 删掉的评论只有还带着回复时才留个空位
  $('#talk-list').replaceChildren(...comments.filter((c) => !c.parent && (!c.deleted || comments.some((k) => k.parent === c.id))).map(card));
  drawLines();
}

refresh().then(() => {
  box.hidden = false;
  if (me) compose();
  let timer;
  document.addEventListener('mouseup', (e) => { if (!pen.contains(e.target)) setTimeout(offer); });
  document.addEventListener('keyup', (e) => { if (e.shiftKey || e.key === 'Shift') offer(); });
  document.addEventListener('selectionchange', () => { clearTimeout(timer); if (matchMedia('(pointer: coarse)').matches) timer = setTimeout(offer, 500); });
  document.addEventListener('mousedown', (e) => { if (!pen.contains(e.target)) pen.hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pen.hidden = true; });
  let todo = null;
  try { todo = JSON.parse(sessionStorage.getItem('pending')); if (me) sessionStorage.removeItem('pending'); } catch { /* 没有就算了 */ }
  if (me && todo?.slug === slug) act(todo.kind, { ...todo, rect: prose.getBoundingClientRect() });
}).catch(() => { /* 后端没开：文章照常看，评论区不出现 */ });
