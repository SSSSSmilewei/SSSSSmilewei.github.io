// npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './index.js';

const env = { DB: {}, SESSION_SECRET: 'test', GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret' };
const backTo = async (to) => {
  const r = await worker.fetch(new Request(`https://blog.test/api/login?to=${encodeURIComponent(to)}`), env);
  const state = new URL(r.headers.get('Location')).searchParams.get('state');
  return JSON.parse(Buffer.from(state.split('.')[0], 'base64url').toString()).to;
};

test('登录后回到原来的文章', async () => assert.equal(await backTo('/posts/mathway/'), '/posts/mathway/'));

test('登录后不会被带到别的网站', async () => {
  for (const to of ['https://evil.example/x', '//evil.example/x', '/.//evil.example/x', '/..//evil.example', '/\\evil.example', '/./\\evil.example', '/.///evil.example', 'javascript:alert(1)']) {
    const got = await backTo(to);
    assert.equal(new URL(got, 'https://blog.test').origin, 'https://blog.test', `${to} → ${got}`);
  }
});

test('改东西的请求只接受本站发来的，而且要先登录', async () => {
  const post = (origin) => worker.fetch(new Request('https://blog.test/api/comments', { method: 'POST', headers: { Origin: origin }, body: '{}' }), env);
  assert.equal((await post('https://evil.example')).status, 403);
  assert.equal((await post('https://blog.test')).status, 401);
});
