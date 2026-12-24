import { getPosts, plain } from '../lib';
export const GET = async () =>
  Response.json((await getPosts()).map((p) => ({ title: p.data.title, url: `/posts/${p.id}/`, tags: p.data.tags, text: `${p.data.summary ?? ''} ${plain(p.body)}` })));
