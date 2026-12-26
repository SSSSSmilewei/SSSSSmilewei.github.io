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
    cover: optional,
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: md('pages'),
  schema: z.object({ title: z.string(), summary: optional, lang: z.enum(['zh', 'en']).default('zh') }),
});

const notes = defineCollection({
  loader: md('notes'),
  // source：原文地址；refs：当时引用或回复的是哪一条；pics：原文带了几张图（图没搬过来）
  schema: z.object({ date: z.coerce.date(), tags, source: optional, pics: z.number().nullish(), refs: z.array(z.object({ label: z.string(), url: z.string() })).nullish().transform((v) => v ?? []) }),
});

export const collections = { posts, pages, notes };
