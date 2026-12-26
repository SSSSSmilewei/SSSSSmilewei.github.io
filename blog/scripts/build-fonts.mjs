// 每次构建前跑：把字体裁到只剩网站用得到的字，写进 src/fonts/（不进 git）。
// 像素字：缝合像素 Fusion Pixel 12px；正文：思源宋体。都是 SIL OFL 1.1，允许裁剪和转换。
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as fontkit from 'fontkit';
import { Converter } from 'opencc-js/cn2t';
import subset from 'subset-font';

const root = new URL('../', import.meta.url).pathname, out = `${root}src/fonts/`;
const all = globSync('src/**/*.{astro,md,mdx,json,js,ts}', { cwd: root }).sort().filter((f) => !f.startsWith('src/fonts/'));
const isNote = (f) => f.startsWith('src/content/notes/'), read = (fs) => fs.map((f) => readFileSync(root + f, 'utf8')).join('\n');
const site = read(all.filter((f) => !isNote(f))), text = site + read(all.filter(isNote));

const latin = [...Array(0x250 - 0x20).keys()].map((i) => i + 0x20).filter((c) => c < 0x7f || c > 0x9f).map((c) => String.fromCodePoint(c)).join('') + '–—‘’“”„…•·€™←→↑↓';
const used = new Set(text), base = new Set(site), cut = new Set(latin);
const chars = {
  latin, // 英文和世界语，几十 KB 以内，读者评论里也用得到，所以留全
  main: [...base].filter((c) => !cut.has(c) && c.codePointAt(0) > 0x9f).sort().join(''),
  notes: [...used].filter((c) => !base.has(c) && !cut.has(c) && c.codePointAt(0) > 0x9f).sort().join(''), // 只有猫爪印里用到的字，别的页面不用下载
  trad: [...new Set(Converter({ from: 'cn', to: 'tw' })(text))].filter((c) => !used.has(c) && !cut.has(c)).sort().join(''), // 切到繁体才会下载
};

// 同一个字依次在这些文件里找，先找到先用
const from = (pkg, sets, weight) => sets.map((s) => `${root}node_modules/@fontsource/${pkg}/files/${pkg}-${s}-${weight}-normal.woff2`);
const serif = (w) => [...from('noto-serif-sc', ['latin', 'chinese-simplified', 'extra'], w), ...from('source-serif-4', ['latin-ext'], w), ...from('noto-serif-tc', ['chinese-traditional', 'extra'], w), ...from('noto-serif-jp', ['japanese'], w)];
const families = [
  { name: 'Blog Pixel', slug: 'pixel', weight: 400, files: from('fusion-pixel-12px-proportional-sc', ['latin', 'extra'], 400) },
  { name: 'Blog Serif', slug: 'serif', weight: 400, files: serif(400) },
  { name: 'Blog Serif', slug: 'serif-bold', weight: 600, files: serif(600) } // 600 比 700 轻，中文加粗不会糊成一团,
];
// 内容没变就不用重新裁（改一次样式就等十几秒太烦）
const stamp = createHash('sha256').update(JSON.stringify(chars) + readFileSync(new URL(import.meta.url)) + readFileSync(`${root}package-lock.json`)).digest('hex');
if (existsSync(`${out}stamp`) && readFileSync(`${out}stamp`, 'utf8') === stamp) process.exit();

const range = (s) => {
  const list = [...s].map((c) => c.codePointAt(0)).sort((a, b) => a - b), runs = [];
  for (const c of list) { const last = runs.at(-1); if (last && c === last[1] + 1) last[1] = c; else runs.push([c, c]); }
  return runs.map(([a, b]) => `U+${a.toString(16)}${b > a ? `-${b.toString(16)}` : ''}`).join();
};
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
let css = '/* scripts/build-fonts.mjs 生成的，不要手改 */\n';
for (const { name, slug, weight, files } of families) {
  const fonts = files.map((f) => { const buf = readFileSync(f); return { buf, font: fontkit.create(buf) }; });
  for (const [set, want] of Object.entries(chars)) {
    let left = [...want], n = 0;
    for (const { buf, font } of fonts) {
      const has = left.filter((c) => font.hasGlyphForCodePoint(c.codePointAt(0)));
      if (!has.length) continue;
      left = left.filter((c) => !has.includes(c));
      const woff2 = await subset(buf, has.join(''), { targetFormat: 'woff2' }), file = `${slug}-${set}${n ? `-${n}` : ''}.woff2`;
      // 主文件直接认下所有汉字，省掉几十 KB 的清单；后面声明的小文件优先，缺的字会自己去找系统字体
      const covers = set === 'main' && !n ? `${range(has.filter((c) => c.codePointAt(0) < 0x2e80).join(''))},U+2e80-ffef` : range(has.join(''));
      n++;
      writeFileSync(out + file, woff2);
      css += `@font-face{font-family:'${name}';font-weight:${weight};font-display:swap;src:url(./${file}) format('woff2');unicode-range:${covers}}\n`;
      console.log(`${file}\t${has.length} 字\t${(woff2.length / 1024).toFixed(0)}KB`);
    }
    if (set === 'main') { const miss = left.filter((c) => /[\p{L}\p{N}]/u.test(c)); if (miss.length) console.warn(`${name} 里没有这些字，会用系统字体：${miss.join('')}`); }
  }
}
writeFileSync(`${out}fonts.css`, css);
writeFileSync(`${out}stamp`, stamp);
