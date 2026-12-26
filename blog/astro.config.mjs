import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import cjk from 'remark-cjk-friendly';
import cjkStrike from 'remark-cjk-friendly-gfm-strikethrough';
import reading from './src/remark-reading.mjs';

// 换域名只改这一行（public/admin/config.yml 里的 site_url 也顺手改掉）
const site = 'https://blog.shanmoew-denied.win';

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/admin') })],
  markdown: {
    // 默认解析器不认「**重点：**后面」这种紧挨中文的加粗
    processor: unified({ smartypants: false, remarkPlugins: [cjk, cjkStrike, reading] }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark-default' }, defaultColor: false },
  },
  // 旧博客的地址都还能打开
  redirects: {
    '/zh-cn': '/',
    '/categories': '/tags/',
    '/page/2': '/posts/',
    '/page/3': '/posts/',
    '/_introduction': '/posts/introduction/',
    '/_introduction_wiki': '/posts/introduction/',
    '/_contact': '/posts/contact/',
    '/_friends': '/posts/friends/',
    '/_2026planning': '/posts/2026planning/',
    '/posts/_introduction': '/posts/introduction/',
    '/posts/introduction_wiki': '/posts/introduction/',
    '/posts/_introduction_wiki': '/posts/introduction/',
    '/posts/_contact': '/posts/contact/',
    '/posts/_friends': '/posts/friends/',
    '/hamasushi_protactspirituality': '/posts/weekwrite1/',
    '/posts/hamasushi_protactspirituality': '/posts/weekwrite1/',
    '/posts/weekwrite1_26': '/posts/weekwrite1/',
  },
});
