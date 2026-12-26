// 评论、划线、GitHub 登录。只处理 /api/*，其他都是静态文件。
// 登录不要任何 GitHub 权限，只拿公开的编号和名字；身份放在签过名的 cookie 里，不存访问令牌。
const DAY = 864e5;
const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
class Oops extends Error { constructor(status, text) { super(text); this.status = status; } }

// ---- 签名 cookie ----
const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const unb64 = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const key = (env) => crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function seal(env, data) {
  const body = b64(enc.encode(JSON.stringify(data)));
  return `${body}.${b64(await crypto.subtle.sign('HMAC', await key(env), enc.encode(body)))}`;
}
async function open(env, value) {
  try {
    const [body, sig] = value.split('.');
    if (!(await crypto.subtle.verify('HMAC', await key(env), unb64(sig), enc.encode(body)))) return null;
    const data = JSON.parse(new TextDecoder().decode(unb64(body)));
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}
const cookie = (req, name) => (req.headers.get('Cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
const bake = (name, value, age) => `${name}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

// ---- 登录 ----
// 只允许回到本站的路径。开头连着两个斜杠会被浏览器当成别的网站，所以压成一个
const safePath = (to) => { try { const u = new URL(to, 'https://x.invalid'); return u.origin === 'https://x.invalid' ? u.pathname.replace(/^\/+/, '/') : '/'; } catch { return '/'; } };

async function login(req, env, url) {
  const state = await seal(env, { kind: 'state', n: crypto.randomUUID(), to: safePath(url.searchParams.get('to') ?? '/'), exp: Date.now() + 6e5 });
  const go = new URL('https://github.com/login/oauth/authorize');
  go.search = new URLSearchParams({ client_id: env.GITHUB_CLIENT_ID, redirect_uri: `${url.origin}/api/callback`, state });
  return new Response(null, { status: 302, headers: { Location: go.href, 'Set-Cookie': bake('oauth', state, 600) } });
}
async function callback(req, env, url) {
  const state = url.searchParams.get('state'), saved = state && state === cookie(req, 'oauth') ? await open(env, state) : null;
  if (saved?.kind !== 'state') throw new Oops(400, '登录过期了，请回到文章重新登录。');
  const headers = new Headers({ Location: `${saved.to}#comments` });
  headers.append('Set-Cookie', bake('oauth', '', 0));
  const code = url.searchParams.get('code');
  if (!code) return new Response(null, { status: 302, headers }); // 在 GitHub 那边点了取消
  const got = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
  }).then((r) => r.json());
  if (!got.access_token) throw new Oops(502, 'GitHub 没有让我们登录，请再试一次。');
  const u = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${got.access_token}`, 'User-Agent': 'blog-comments' } }).then((r) => r.json());
  if (!u.id) throw new Oops(502, '没拿到 GitHub 的名字，请再试一次。');
  headers.append('Set-Cookie', bake('me', await seal(env, { kind: 'me', uid: u.id, login: u.login, exp: Date.now() + 30 * DAY }), 30 * 86400));
  return new Response(null, { status: 302, headers });
}

// ---- 检查 ----
async function checkSlug(slug, env, url) {
  if (!/^[a-z0-9_-]{1,80}$/i.test(slug ?? '')) throw new Oops(400, '没有这篇文章。');
  const page = await env.ASSETS.fetch(new URL(`/posts/${slug}/`, url));
  if (page.status !== 200) throw new Oops(404, '没有这篇文章。');
}
const checkQuote = ({ quote, start }) => {
  if (typeof quote !== 'string' || quote.trim().length < 2 || quote.length > 500 || !Number.isInteger(start) || start < 0) throw new Oops(400, '这段文字划不了。');
};

// ---- 接口 ----
async function route(req, env, url) {
  const path = url.pathname.slice(5), go = `${req.method} ${path.replace(/\/\d+$/, '/:id')}`, id = Number(path.split('/')[1]);
  if (go === 'GET login') return login(req, env, url);
  if (go === 'GET callback') return callback(req, env, url);

  const raw = cookie(req, 'me'), found = raw ? await open(env, raw) : null;
  const me = found?.kind === 'me' ? { uid: found.uid, login: found.login } : null;
  const owner = !!me && String(me.uid) === String(env.OWNER_ID);
  const db = env.DB;

  if (go === 'GET post') {
    const slug = url.searchParams.get('slug');
    await checkSlug(slug, env, url);
    const [c, m] = await db.batch([
      db.prepare('SELECT id, uid, login, parent, body, quote, start, at, deleted FROM comments WHERE slug = ? ORDER BY at LIMIT 1000').bind(slug),
      db.prepare('SELECT quote, start, COUNT(*) AS count, MAX(CASE WHEN uid = ? THEN id END) AS mine FROM marks WHERE slug = ? GROUP BY start, quote ORDER BY start LIMIT 500').bind(me?.uid ?? 0, slug),
    ]);
    const comments = c.results.map((x) => (x.deleted ? { id: x.id, parent: x.parent, at: x.at, deleted: 1 } : x));
    return json({ me, owner, comments, marks: m.results });
  }
  if (req.method === 'GET') throw new Oops(404, '没有这个地址。');

  // 改东西的请求只接受本站发来的
  if (req.headers.get('Origin') !== url.origin) throw new Oops(403, '请求不是从本站发出的。');
  if (go === 'POST logout') return json({}, 200, { 'Set-Cookie': bake('me', '', 0) });
  if (!me) throw new Oops(401, '要先登录。');
  const now = Date.now();

  if (go === 'DELETE comments/:id') {
    const r = await db.prepare("UPDATE comments SET deleted = 1, body = '', quote = NULL WHERE id = ? AND (uid = ? OR ?)").bind(id, me.uid, owner ? 1 : 0).run();
    if (!r.meta.changes) throw new Oops(404, '没有这条评论。');
    return json({});
  }
  if (go === 'DELETE marks/:id') { await db.prepare('DELETE FROM marks WHERE id = ? AND uid = ?').bind(id, me.uid).run(); return json({}); }

  const data = await req.json().catch(() => null);
  if (!data || typeof data !== 'object') throw new Oops(400, '内容不对。');
  if (go === 'POST comments') {
    await checkSlug(data.slug, env, url);
    const body = typeof data.body === 'string' ? data.body.trim() : '';
    if (!body || body.length > 2000) throw new Oops(400, '评论要写 1 到 2000 个字。');
    if (data.quote != null) checkQuote(data);
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM comments WHERE uid = ? AND at > ?').bind(me.uid, now - 6e4).first();
    if (n >= 5) throw new Oops(429, '发得太快了，过一分钟再来。');
    if (data.parent != null) {
      const p = await db.prepare('SELECT parent FROM comments WHERE id = ? AND slug = ? AND deleted = 0').bind(Number(data.parent), data.slug).first();
      if (!p || p.parent) throw new Oops(400, '要回复的评论不在了。');
    }
    const r = await db.prepare('INSERT INTO comments (slug, uid, login, parent, body, quote, start, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(data.slug, me.uid, me.login, data.parent ?? null, body, data.quote ?? null, data.quote != null ? data.start : null, now).run();
    return json({ id: r.meta.last_row_id });
  }
  if (go === 'POST marks') {
    await checkSlug(data.slug, env, url);
    checkQuote(data);
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM marks WHERE uid = ? AND slug = ?').bind(me.uid, data.slug).first();
    if (n >= 100) throw new Oops(429, '这篇已经划了 100 处了。');
    await db.prepare('INSERT OR IGNORE INTO marks (slug, uid, quote, start, at) VALUES (?, ?, ?, ?, ?)').bind(data.slug, me.uid, data.quote, data.start, now).run();
    return json({});
  }
  throw new Oops(404, '没有这个地址。');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (!env.DB || !env.SESSION_SECRET || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return json({ error: '评论还没配置好。' }, 503);
    try { return await route(req, env, url); } catch (e) {
      if (!(e instanceof Oops)) console.error(e);
      return json({ error: e instanceof Oops ? e.message : '出错了，请稍后再试。' }, e.status ?? 500);
    }
  },
};
