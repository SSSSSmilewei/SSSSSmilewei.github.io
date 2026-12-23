// 文章页：阅读进度、目录高亮、复制代码、看大图
const swim = document.querySelector('.swim');
const article = document.querySelector('.article');
const progress = () => {
  const r = article.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  swim.style.setProperty('--p', Math.round(p * 200) / 200);
  swim.hidden = p === 0;
};
addEventListener('scroll', progress, { passive: true });
progress();

const links = new Map([...document.querySelectorAll('.toc a')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
const spy = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { links.forEach((a) => a.classList.remove('on')); links.get(e.target.id)?.classList.add('on'); }
}, { rootMargin: '0px 0px -70% 0px' });
document.querySelectorAll('.prose h2, .prose h3').forEach((h) => spy.observe(h));

document.querySelectorAll('.prose pre').forEach((pre) => {
  const wrap = document.createElement('div'), b = document.createElement('button');
  wrap.className = 'codewrap'; b.className = 'chip copy'; b.type = 'button'; b.textContent = '复制';
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pre.innerText); b.textContent = '好了'; } catch { b.textContent = '复制失败'; }
    setTimeout(() => (b.textContent = '复制'), 1500);
  });
  pre.replaceWith(wrap); wrap.append(pre, b);
});

const zoom = document.querySelector('#zoom');
document.querySelectorAll('.prose img').forEach((img) => {
  const show = () => { const big = zoom.firstElementChild; big.referrerPolicy = 'no-referrer'; big.src = img.src; big.alt = img.alt; zoom.showModal(); };
  img.tabIndex = 0; img.setAttribute('role', 'button');
  img.addEventListener('click', show);
  img.addEventListener('keydown', (e) => { if (e.key === 'Enter') show(); });
});
zoom.addEventListener('click', () => zoom.close());
