// 从 src/scripts/sprites.js 的字符画生成 public/images 里的 PNG。改了素材后手动跑一次。
import sharp from 'sharp';
import { drawHead } from '../src/scripts/heads.js';
import { Doll } from '../src/scripts/rig.js';
import { PAL, SPRITES } from '../src/scripts/sprites.js';

const out = new URL('../public/images/', import.meta.url).pathname;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

async function save(rows, file, { scale = 1, flip = false, pal = PAL, pad = 0 } = {}) {
  const w = Math.max(...rows.map((r) => r.length));
  const buf = Buffer.alloc(w * rows.length * 4);
  rows.forEach((r, y) => [...r].forEach((c, i) => {
    if (c === '.') return;
    const x = flip ? w - 1 - i : i;
    buf.set([...hex(pal[c]), 255], (y * w + x) * 4);
  }));
  await sharp(buf, { raw: { width: w, height: rows.length, channels: 4 } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer()
    .then((b) => sharp(b).resize({ width: (w + pad * 2) * scale, kernel: 'nearest' }).png({ palette: true }).toFile(out + file));
}

const night = { ...PAL, l: '#8cc4f0' };
for (const [k, f] of Object.entries({ iconSun: 'sun', iconMoon: 'moon', iconRss: 'rss' })) {
  await save(SPRITES[k], `icon-${f}.png`);
  await save(SPRITES[k], `icon-${f}-night.png`, { pal: night });
}
await save(SPRITES.cursor, 'cursor.png', { scale: 2 });
await save(SPRITES.pointer, 'pointer.png', { scale: 2 });
await save(SPRITES.sardine, 'fish-right.png', { flip: true });

// 网站图标：角色的头
const doll = new Doll();
drawHead(doll, 'girl', 'F', 0, 0, '', 0, 'front');
const at = [...doll.px].map(([k, c]) => [...k.split(',').map(Number), c]).filter(([, y]) => y < 21); // 鬓角垂下来的一截不要
const [left, top] = [0, 1].map((i) => Math.min(...at.map((p) => p[i]))), side = Math.max(...[0, 1].map((i) => Math.max(...at.map((p) => p[i])))) - Math.min(left, top) + 1;
const icon = Buffer.alloc(side * side * 4);
for (const [x, y, c] of at) icon.set([...(c.startsWith('#') ? hex(c) : c.match(/\d+/g).map(Number)), 255], ((y - top) * side + x - left) * 4);
await sharp(icon, { raw: { width: side, height: side, channels: 4 } }).resize({ width: side * 4, kernel: 'nearest' }).png({ palette: true }).toFile(out + '../favicon.png');

// public/images/badge.png（88×31 友链徽章）是单独画好的，不由这里生成
