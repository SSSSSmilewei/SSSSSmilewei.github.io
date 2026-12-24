// 把写作后台 Sveltia CMS 从 node_modules 复制到 public/admin，跟着网站一起发布。
// 图标字体也换成本站的一份：原来从 jsDelivr 下载，连不上时图标会变成一串英文。
import { copyFileSync, cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const modules = new URL('../node_modules/', import.meta.url);
const to = new URL('../public/admin/cms/', import.meta.url);
rmSync(to, { recursive: true, force: true });
cpSync(new URL('@sveltia/cms/dist/', modules), to, { recursive: true, filter: (f) => !f.endsWith('.map') });

copyFileSync(
  new URL('@fontsource-variable/material-symbols-outlined/files/material-symbols-outlined-latin-wght-normal.woff2', modules),
  new URL('icons.woff2', to),
);
const main = new URL('sveltia-cms.js', to);
const before = readFileSync(main, 'utf8');
const after = before.replace(/https:\/\/cdn\.jsdelivr\.net\/fontsource\/fonts\/material-symbols-outlined[^)"']+\.woff2/, '/admin/cms/icons.woff2');
if (after === before) console.warn('没找到后台的图标字体地址，会继续从 jsDelivr 加载（多半是 Sveltia CMS 升级后改了写法）');
writeFileSync(main, after);
