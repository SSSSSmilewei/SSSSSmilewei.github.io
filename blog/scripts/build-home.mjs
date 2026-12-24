// 根域名主页（../home）的插画：暴风雨、门、猫堆、站台、海百合。改完跑 node scripts/build-home.mjs
import sharp from 'sharp';
import { PAL, SPRITES } from '../src/scripts/sprites.js';

const out = new URL('../../home/', import.meta.url).pathname;
const NIGHT = { ...PAL, q: '#ff9ddb', '#': '#a8d6fa', '+': '#5b93c9', '-': '#2f5686', '_': '#1b3a68', u: '#ffd97a', U: '#d89c3c', x: '#0f2342' };

const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill('.'));
const dot = (g, c, x, y) => { x = Math.round(x); y = Math.round(y); if (g[y]?.[x] !== undefined) g[y][x] = c; };
const ring = (g, c, cx, cy, r, keep = () => true) => {
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d >= r - 0.5 && d < r + 0.5 && keep((Math.atan2(y - cy, x - cx) / Math.PI / 2 + 1) % 1)) g[y][x] = c;
  }
};
const disc = (g, c, cx, cy, r) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (Math.hypot(x - cx, y - cy) < r) g[y][x] = c; };
const line = (g, c, x0, y0, x1, y1, gap = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i += gap) dot(g, c, x0 + (x1 - x0) * (i / n), y0 + (y1 - y0) * (i / n)); };
const put = (g, rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') dot(g, c, x + i, y + j); }));
const STAR = ['..#..', '..#..', '##u##', '..#..', '..#..'], DOT = ['.#.', '#u#', '.#.'];

async function save(g, name, pal = NIGHT) {
  {
    const w = g[0].length, buf = Buffer.alloc(w * g.length * 4);
    g.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') buf.set([...[1, 3, 5].map((i) => parseInt(pal[c].slice(i, i + 2), 16)), 255], (y * w + x) * 4); }));
    await sharp(buf, { raw: { width: w, height: g.length, channels: 4 } }).png({ palette: true }).toFile(`${out}${name}.png`);
  }
}

// —— 像小孩在课本边上画的符号 ——
const scribble = (w, h, f) => { const g = grid(w, h); f(g); return g.map((r) => r.join('')); };
const poly = (g, c, ...p) => p.slice(1).forEach((q, i) => line(g, c, ...p[i], ...q));
const D = {
  // 一笔画的五角星，收笔没对齐
  star: scribble(17, 17, (g) => poly(g, 'u', [3, 16], [8, 0], [13, 15], [0, 5], [16, 6], [2, 15])),
  spiral: scribble(17, 17, (g) => { for (let a = 0; a < 17; a += 0.05) dot(g, '+', 8 + Math.cos(a) * a * 0.48, 8 + Math.sin(a) * a * 0.48); }),
  eye: scribble(21, 15, (g) => { for (let x = 0; x < 21; x++) { const k = Math.sin((x / 20) * Math.PI) * 5; dot(g, '_', x, 8 - k); dot(g, '_', x, 8 + k); } ring(g, '+', 10, 8, 3); put(g, ['##', '##'], 10, 8); for (const [x, y, X, Y] of [[10, 0, 10, 1], [4, 1, 5, 3], [16, 1, 15, 3]]) line(g, '_', x, y, X, Y); }),
  moon: ['....###..', '..##..#..', '.#...#...', '#..#.#...', '#....#...', '#....##..', '#.q...#..', '#..#.#...', '.#..##..#', '..#....#.', '...####..'],
  sun: ['.......#.......', '..#....#....#..', '...#.......#...', '.....#####.....', '....#uuuuu#....', '...#uuuuuuu#...', '...#u#uuu#u#...', '##.#uuuuuuu#.##', '...#u#uuu#u#...', '...#uu###uu#...', '....#uuuuu#....', '.....#####.....', '...#.......#...', '..#....#....#..', '.......#.......'],
  bolt: ['....uuu', '...uuu.', '..uuu..', '.uuuuuu', '....uu.', '...uu..', '..uu...', '.uu....', 'uu.....', 'u......'],
  fire: scribble(13, 12, (g) => poly(g, 'q', [6, 0], [12, 11], [0, 11], [6, 0])),
  air: scribble(13, 12, (g) => { poly(g, '#', [6, 11], [12, 0], [0, 0], [6, 11]); line(g, '#', 1, 6, 11, 6); }),
  key: ['.###.....', '#...#....', '#...#####', '#...#.#.#', '.###..#.#'],
  rabbit: ['.__...__.', '.__...__.', '.__...__.', '.__...__.', '..__.__..', '.#######.'.replaceAll('#', '_'), '_________', '__r___r__', '____q____', '_________', '.#######.'.replaceAll('#', '_')],
  cup: ['..#..#.....', '...#..#....', '..#..#.....', '_________..', '________#__', '_q_q_q_#._.', '_______.__.', '.______....', '..____.....'].map((r) => r.replaceAll('#', '+')),
  clock: scribble(13, 15, (g) => { ring(g, '_', 6, 8, 6); poly(g, 'q', [6, 4], [6, 8], [9, 9]); put(g, ['_____'], 4, 0); }),
  heart: ['.qq.qq.', 'qqqqqqq', 'qqqqqqq', '.qqqqq.', '..qqq..', '...q...'],
  mercury: ['..#...#..', '...###...', '..#...#..', '..#...#..', '...###...', '....#....', '..#####..', '....#....', '....#....'],
  saturn: ['..#......', '.#####...', '..#......', '..#.##...', '..##..#..', '..#...#..', '..#..#...', '.....#..#', '......##.'],
  jupiter: ['..###....', '.#...#...', '.....#.#.', '....#..#.', '...#...#.', '..#....#.', '.########', '.......#.', '.......#.'],
};
const marks = grid(63, 17);
put(marks, D.moon, 3, 3); put(marks, D.star, 23, 0); put(marks, D.sun, 48, 1);
await save(marks.map((r) => r.map((c) => (c === '+' ? '#' : c))), 'marks');

// —— 被暴風雨般偏執與奇詭的景觀侵襲：越往下越稀，最后化成纸面 ——
// 横向平铺；正中间留空给字。背景色 z、雨 i 单独配
Object.assign(NIGHT, { z: '#071430', i: '#1f3f70' });
const SW = 320, SH = 124, storm = grid(SW, SH);
let seed = 19; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
  const edge = 7 - Math.abs(Math.sin((x / SW) * Math.PI * 13)) * 6 + Math.sin((x / SW) * Math.PI * 6) * 2;
  if (y > edge && (y - 96) / 28 < (BAYER[y % 4][x % 4] + 0.5) / 16) storm[y][x] = 'z';
}
const wet = (c, x, y) => { x = ((Math.round(x) % SW) + SW) % SW; if (storm[Math.round(y)]?.[x] === 'z') storm[Math.round(y)][x] = c; };
for (let n = 0; n < 260; n++) { const x = rnd() * SW, y = 8 + rnd() * 104, l = 4 + rnd() * 9; for (let k = 0; k < l; k++) wet('i', x - k / 3, y + k); }
const names = Object.keys(D), boxes = [[SW / 2 - 60, 47, 120, 24]]; let turnNo = 0;
for (let n = 0; n < 6000; n++) {
  const s = D[names[turnNo % names.length]], w = s[0].length, h = s.length, x = Math.floor(rnd() * SW), y = 12 + Math.floor(rnd() ** 1.35 * 88);
  if (x + w > SW - 2 || y + h > 108 || rnd() < (y - 40) / 90) continue;
  const gap = 2 + y / 16, same = turnNo % names.length;
  if (boxes.some(([X, Y, , , k]) => k === same && Math.min(Math.abs(X - x), SW - Math.abs(X - x)) < 70)) { if (rnd() < 0.05) turnNo++; continue; }
  if (boxes.some(([X, Y, W, H]) => x < X + W + gap && X < x + w + gap && y < Y + H + gap && Y < y + h + gap)) continue;
  boxes.push([x, y, w, h, same]); turnNo++;
  // 深色底上，描线换成浅色
  s.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') dot(storm, c === '#' ? '-' : c, x + i, y + j); }));
}
await save(storm, 'storm', { ...NIGHT, '-': '#a9d3f2', '_': '#ffffff' });

// —— 鏡花水月：天上一个，水里一个，水里的是碎的 ——
const mirror = grid(48, 44);
disc(mirror, '#', 24, 10, 10); disc(mirror, 'u', 24, 10, 9); disc(mirror, 'U', 21, 8, 2); disc(mirror, 'U', 27, 13, 1.6);
for (let x = 0; x < 48; x++) if (x % 9 > 1) dot(mirror, '#', x, 24);
for (let y = 0; y < 19; y++) { const half = Math.sqrt(Math.max(0, 81 - (y - 9) ** 2)), off = [0, 2, 0, -2][Math.floor(y / 2) % 4]; if (y % 4 !== 3) for (let x = -half; x <= half; x++) dot(mirror, y > 11 && Math.round(x) % 3 === 0 ? '.' : 'u', 24 + x + off, 26 + y); }
for (const [x, y, w] of [[2, 29, 7], [38, 31, 8], [5, 37, 6], [36, 40, 6]]) line(mirror, '+', x, y, x + w, y);
await save(mirror, 'mirror');

// —— 纸面的星点 ——
const paper = grid(96, 96);
for (const [x, y] of [[10, 14], [58, 40], [30, 78]]) put(paper, ['.-.', '---', '.-.'], x, y);
for (const [x, y] of [[40, 10], [80, 22], [22, 44], [70, 70], [88, 88], [6, 66], [50, 60]]) dot(paper, '-', x, y);
await save(paper, 'paper');

// —— 山貓堆，圍笑从里面钻出来 ——
const pile = grid(84, 44);
const FUR = [{}, { h: 'o' }, { h: 'W' }, { h: 'm' }, { h: 'E' }, { h: 'n' }];
const cat = (x, y, i, flip) => put(pile, SPRITES.cat.map((r) => { const s = r.replace(/h/g, FUR[i].h ?? 'h'); return flip ? [...s].reverse().join('') : s; }), x, y);
cat(25, 14, 2); cat(46, 14, 1, true);
put(pile, SPRITES.girl.slice(0, 20), 32, 4);
cat(14, 23, 3); cat(56, 23, 4, true); cat(28, 21, 0); cat(43, 22, 5, true);
cat(3, 33, 1); cat(68, 33, 2, true); cat(17, 33, 5); cat(54, 33, 0, true); cat(30, 32, 4); cat(42, 33, 3, true);
put(pile, ['.r.', 'rrr', '.r.'], 70, 8); put(pile, D.heart, 12, 8);
await save(pile, 'pile');

// —— 如月車站的月臺：伸进海里，前面没有轨道 ——
const stop = grid(120, 58);
for (let x = 0; x < 120; x++) { stop[42][x] = 'W'; stop[43][x] = x % 4 < 2 ? 'y' : 'Y'; for (let y = 44; y < 48; y++) stop[y][x] = y === 47 || x % 15 === 0 ? 'N' : 'n'; }
for (const x of [8, 40, 76, 108]) for (let y = 48; y < 58; y++) for (let k = 0; k < 4; k++) stop[y][x + k] = k === 3 ? 'N' : 'n';
for (const x of [17, 53]) for (let y = 34; y < 42; y++) stop[y][x] = stop[y][x + 1] = 'N';
for (let y = 12; y < 36; y++) for (let x = 12; x < 60; x++) stop[y][x] = y === 12 || y === 35 || x === 12 || x === 59 ? 'N' : y > 27 && y < 32 ? (x > 32 && x < 39 ? 'r' : 'b') : 'w';
put(stop, ['..#........', '..#........', '#####.#####', '.#..#.#...#', '.#..#.#...#', '.#.#..#...#', '#..#..#...#', '.##...#...#', '..#...#...#', '.#.#..#####', '#...#.#...#'].map((r) => r.replaceAll('#', 'k')), 22, 15);
put(stop, ['..#######', '..#.....#', '..#.....#', '..#######', '..#.....#', '..#.....#', '..#######', '..#.....#', '.#......#', '.#......#', '#.....##.'].map((r) => r.replaceAll('#', 'k')), 38, 15);
put(stop, SPRITES.girl, 72, 13);
for (let y = 6; y < 42; y++) stop[y][104] = stop[y][105] = 'N';
put(stop, ['...NN...', '..NNNN..', '.yyyyyy.', 'yywwwwyy', '.yyyyyy.', '..yyyy..'], 101, 2);
await save(stop, 'platform');

// —— 栈桥：下面的云就是海 ——
const pier = grid(64, 40);
for (let x = 14; x < 64; x++) { pier[27][x] = pier[28][x] = x % 6 ? 't' : 'T'; pier[29][x] = 'T'; }
for (const x of [28, 42, 56]) for (let y = 30; y < 40; y++) pier[y][x] = pier[y][x + 1] = 'T';
for (let i = 0; i <= 13; i++) pier[21 - Math.round(i * 1.3)][13 - i] = 't';
for (let y = 5; y < 28; y++) pier[y][0] = 'W';
put(pier, SPRITES.bobber, 0, 28); put(pier, SPRITES.girl, 13, 3); put(pier, SPRITES.cat, 36, 16);
await save(pier, 'pier');

// —— 挂在天上的月亮 ——
const moon = grid(76, 72);
disc(moon, '_', 40, 40, 29);
disc(moon, '.', 52, 36, 24);
for (let y = 0; y < 72; y++) for (let x = 0; x < 76; x++) if (moon[y][x] === '_' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => (moon[y + j]?.[x + i] ?? '.') === '.')) moon[y][x] = '#';
put(moon, ['.###', '#...', '....', '.qq.', '.qq.'], 18, 36); put(moon, ['#..', '.##'], 21, 50);
put(moon, STAR, 46, 30); put(moon, DOT, 60, 22); put(moon, DOT, 58, 44); put(moon, STAR, 4, 6); put(moon, DOT, 66, 60);
line(moon, '+', 48, 0, 48, 28, 3);
await save(moon, 'moon');

// —— 鱼座：连成一条沙丁鱼的星 ——
const fish = grid(96, 72);
const P = [[8, 34], [24, 22], [46, 18], [64, 28], [84, 14], [80, 34], [86, 54], [64, 42], [44, 50], [22, 46]];
P.forEach((p, i) => line(fish, '+', ...p, ...P[(i + 1) % P.length], 2));
line(fish, '-', 24, 22, 28, 34, 2); line(fish, '-', 28, 34, 22, 46, 2); line(fish, '-', 46, 18, 44, 50, 3);
P.forEach(([x, y], i) => (i % 3 ? put(fish, DOT, x - 1, y - 1) : put(fish, STAR, x - 2, y - 2)));
put(fish, ['###', '#u#', '###'], 17, 32); put(fish, DOT, 38, 4); put(fish, DOT, 72, 64); put(fish, STAR, 6, 58);
await save(fish, 'fish');

// —— 月相：过了一年 ——
const phases = grid(107, 11);
for (let i = 0; i < 7; i++) for (let y = 0; y < 11; y++) for (let x = -5; x <= 5; x++) {
  const k = i - 3, d = Math.hypot(x, y - 5), edge = Math.sqrt(Math.max(0, 27 - (y - 5) ** 2)), lim = edge * (1 - Math.abs(k) * 0.66);
  if (d <= 5.2) phases[y][5 + i * 16 + x] = d > 4.4 ? '#' : k === 0 ? 'u' : (k < 0 ? x > -lim : x < lim) ? '#' : '-';
}
await save(phases, 'phases');

// —— 一群沙丁鱼；两层夜色之间的过渡点阵 ——
const school = grid(66, 34);
for (const [x, y] of [[0, 12], [18, 2], [22, 19], [40, 9], [52, 24]]) put(school, SPRITES.sardine, x, y);
await save(school, 'sardines');
const dither = grid(4, 16);
for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) if (y / 16 < (BAYER[y % 4][x] + 0.5) / 16) dither[y][x] = 'k';
await save(dither, 'dither');

// —— 最后一扇门：开了一条缝，光从里面漏出来 ——
const door = grid(44, 46);
for (let y = 6; y < 42; y++) for (let x = 10; x < 34; x++) door[y][x] = x === 10 || x === 33 || y === 6 ? '#' : 'u';
for (let y = 9; y < 42; y++) for (let x = 13; x < 20; x++) door[y][x] = (x + y) % 7 === 0 ? 'w' : 'u';
for (let x = 20; x < 33; x++) { const k = Math.round((32 - x) * 0.25); for (let y = 7 + k; y < 42 + k; y++) door[y] && (door[y][x] = x === 20 || y === 7 + k || y === 41 + k ? '#' : (y - k > 11 && y - k < 22) || (y - k > 26 && y - k < 37) ? (x > 22 && x < 30 ? '_' : '+') : '+'); }
put(door, ['.#.', '#u#', '.#.'], 21, 24);
for (let y = 42; y < 46; y++) for (let x = 10 - (y - 41) * 2; x < 20; x++) if ((x + y) % 2) door[y][x] = 'u';
put(door, DOT, 2, 14); put(door, DOT, 39, 8); put(door, ['.#.', '###', '.#.'], 20, 0);
await save(door, 'door');

// —— 只是山猫猫在吃麦片而已 ——
const meal = grid(46, 30);
put(meal, SPRITES.girl.slice(0, 22), 13, 0);
put(meal, ['lll', 'lWl', '.l.', '.l.', '.l.', '..l', '..l'], 10, 11);
put(meal, ['..yYyoyYyyoyYy...', '.llllllllllllll..', '.lwwwwwwwwwwWWl..', '.lwcwwcwwcwwcWl..', '..lwwwwwwwwWWl...', '...llwwwwwWll....', '.....llllll......'], 13, 17);
for (let x = 2; x < 44; x++) { meal[24][x] = 't'; meal[25][x] = 'T'; }
for (const x of [5, 39]) for (let y = 26; y < 30; y++) meal[y][x] = meal[y][x + 1] = 'T';
put(meal, ['.yy', 'yYy', 'yy.'], 34, 21); put(meal, ['yo'], 7, 23);
await save(meal, 'cereal');

// —— 海百合，中间空着的地方站着那扇门：一节一节的茎，羽毛一样的腕。其中一朵戴着圍笑的红发卡 ——
const lilies = grid(120, 70);
const lily = (x, base, h, main, tip, sway, pin) => {
  let cx = x;
  for (let i = 0; i < h; i++) { cx = x + Math.sin((i / h) * 3) * sway; dot(lilies, i % 3 ? 'e' : 'E', cx, base - i); dot(lilies, i % 3 ? 'e' : 'E', cx + 1, base - i); if (i % 11 === 8) { dot(lilies, 'E', cx - 1, base - i); dot(lilies, 'E', cx + 2, base - i); } }
  const top = base - h;
  put(lilies, ['.##.', '####', '.##.'].map((r) => r.replaceAll('#', main)), cx - 1, top - 1);
  for (let a = -4; a <= 4; a++) for (let i = 0; i < 17 - Math.abs(a); i += 0.5) {
    const px = cx + 0.5 + a * 0.5 + Math.sign(a) * Math.pow(i / 16, 1.7) * Math.abs(a) * 3.4, py = top - i * (1 - Math.abs(a) * 0.09);
    dot(lilies, i > 12 ? tip : main, px, py);
    if (Math.round(i) % 3 === 1) { dot(lilies, tip, px - 1, py - 1); dot(lilies, tip, px + 1, py - 1); }
  }
  if (pin) put(lilies, ['.r.', 'rrr', '.r.'], cx + 3, top - 4);
};
lily(17, 66, 26, 'c', 'w', 3); lily(33, 67, 44, 'p', 'w', -3, true); lily(89, 67, 36, 'v', 'w', 3); lily(106, 66, 20, 'y', 'w', 2);
for (let x = 0; x < 120; x++) { const t = Math.round(66 + Math.sin(x / 9) * 1.5); for (let y = t; y < 70; y++) lilies[y][x] = y === t && x % 5 ? 'e' : 'E'; }
await save(lilies, 'lilies');
const seabed = grid(120, 4);
for (let x = 0; x < 120; x++) { const t = Math.round(66 + Math.sin(x / 9) * 1.5) - 66; for (let y = Math.max(0, t); y < 4; y++) seabed[y][x] = y === t && x % 5 ? 'e' : 'E'; }
await save(seabed, 'seabed');
