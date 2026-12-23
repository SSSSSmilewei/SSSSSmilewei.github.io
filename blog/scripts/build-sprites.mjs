// 从 src/scripts/sprites.js 的字符画生成 public/images 里的 PNG。改了素材后手动跑一次。
import sharp from 'sharp';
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
for (const [k, f] of Object.entries({ iconSun: 'sun', iconMoon: 'moon', iconSearch: 'search', iconFont: 'font', iconRod: 'rod', iconBasket: 'basket' })) {
  await save(SPRITES[k], `icon-${f}.png`);
  await save(SPRITES[k], `icon-${f}-night.png`, { pal: night });
}
await save(SPRITES.cursor, 'cursor.png', { scale: 2 });
await save(SPRITES.pointer, 'pointer.png', { scale: 2 });
await save(SPRITES.sardine, 'fish-right.png', { flip: true });
await save(SPRITES.cat, 'cat.png');

// 波浪：32×8 一个周期，放大三倍用
const waveRows = (c) => Array.from({ length: 8 }, (_, y) =>
  Array.from({ length: 32 }, (_, x) => (y >= Math.round(3 + 2.6 * Math.sin((x / 32) * Math.PI * 2)) ? c : '.')).join(''));
await save(waveRows('m'), 'wave.png');
await save(waveRows('m'), 'wave-night.png', { pal: { ...PAL, m: '#2c5a8f' } });

// 网站图标：角色的头
const head = SPRITES.girl.slice(0, 16).map((r) => r.slice(0, 18));
await save(head, '../favicon.png', { scale: 4 });

// 根域名主页（../home）用的插画：栈桥、角色和猫
const pier = Array.from({ length: 40 }, () => Array(64).fill('.'));
const put = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.' && pier[y + j]?.[x + i] !== undefined) pier[y + j][x + i] = c; }));
for (let x = 14; x < 64; x++) { pier[27][x] = x % 6 ? 't' : 'T'; pier[28][x] = x % 6 ? 't' : 'T'; pier[29][x] = 'T'; }
for (const x of [28, 42, 56]) for (let y = 30; y < 40; y++) pier[y][x] = pier[y][x + 1] = 'T';
for (let i = 0; i <= 13; i++) pier[21 - Math.round(i * 1.3)][13 - i] = 'T';
for (let y = 5; y < 28; y++) pier[y][0] = 'W';
put(SPRITES.bobber, 0, 28);
put(SPRITES.girl, 13, 3);
put(SPRITES.cat, 36, 16);
await save(pier.map((r) => r.join('')), '../../../home/pier.png');

// public/images/badge.png（88×31 友链徽章）是单独画好的，不由这里生成
