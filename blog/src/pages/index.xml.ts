import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import site from '../data/site.json';
import { getArticles, plain } from '../lib';
export const GET = async (ctx: APIContext) =>
  rss({
    title: site.title,
    description: site.description,
    site: ctx.site!,
    items: (await getArticles()).map((p) => ({
      title: p.data.title, pubDate: p.data.date, link: `/posts/${p.id}/`, categories: p.data.tags,
      description: p.data.summary ?? plain(p.body).slice(0, 120),
    })),
  });
