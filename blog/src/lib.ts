import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const getPosts = async () =>
  (await getCollection('posts', (p) => !p.data.draft)).sort((a, b) => +b.data.date - +a.data.date);

/** 归档分两类。第二类的名字要改就改这里，后台的在 public/admin/config.yml */
export const NOTES = '猫爪印';
export const getArticles = async () => (await getPosts()).filter((p) => p.data.kind === 'post');
export const getNotes = async () => (await getPosts()).filter((p) => p.data.kind === 'note');

export const getTags = async () => {
  const count = new Map<string, number>();
  for (const p of await getPosts()) for (const t of p.data.tags) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh'));
};

/** 标签地址沿用旧站规则：转小写 */
export const tagSlug = (t: string) => t.toLowerCase().replace(/\s+/g, '-');
export const tagUrl = (t: string) => `/tags/${tagSlug(t)}/`;

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(d)
    .replaceAll('/', '.');

export const plain = (md = '') =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_~`#>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** 中日文按字数，西文按词数 */
export const countWords = (md?: string) => {
  const t = plain(md);
  const cjk = t.match(/[\u3040-\u30ff\u3400-\u9fff]/g)?.length ?? 0;
  const latin = t.match(/[A-Za-zÀ-ž0-9]+/g)?.length ?? 0;
  return cjk + latin;
};
export const readMinutes = (words: number) => Math.max(1, Math.round(words / 400));
