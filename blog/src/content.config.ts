import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const md = (dir: string) => glob({ pattern: '**/*.md', base: `./src/content/${dir}` });
// 后台留空的字段会存成空字符串或 null，这里一律当作没填
const optional = z.string().nullish().transform((v) => v || undefined);

const tags = z.array(z.string().nullable()).nullish().transform((v) => (v ?? []).flatMap((t) => t?.trim() || []));

const posts = defineCollection({
  loader: md('posts'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: optional,
    summary: optional,
    tags,
    kind: z.string().nullish().transform((v) => (v === 'note' || v === 'pick' ? v : 'post')), // 归档分三类：文章 post、猫爪印 note、安利墙 pick
    cover: optional,
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: md('pages'),
  schema: z.object({ title: z.string(), summary: optional, lang: z.enum(['zh', 'en']).default('zh') }),
});

export const collections = { posts, pages };
