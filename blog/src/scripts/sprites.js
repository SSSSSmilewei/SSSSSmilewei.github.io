// 全部像素素材：一个字符一个像素，'.' 透明。改图直接改字符画，再跑 node scripts/build-sprites.mjs
export const PAL = {
  k: '#2a2838', h: '#6a5257', H: '#4a383f', r: '#e84a5f', R: '#b42f48', s: '#ffe5d6', S: '#f3bda9',
  p: '#ff9aa8', y: '#ffc94d', Y: '#d9962b', w: '#ffffff', W: '#d6e4f2', n: '#4b5f86', N: '#33446a',
  b: '#4f9bd8', B: '#2c6cab', c: '#a6d8f7', g: '#7ccf8f', G: '#4ba36d', t: '#a97548', T: '#7a4f33',
  l: '#215697', m: '#6eaad6', v: '#b79be8', o: '#ff9d57', e: '#e9e2c0', E: '#c4b98a',
  q: '#ffb9c6', Q: '#ee8fa6', j: '#f0596c', a: '#7352a3', x: '#57413f', u: '#f6e9d5', U: '#dcc3a6', i: '#45aef5',
};

export const SPRITES = {
  // 人的头：正面、转过去的侧面（朝左，两只眼睛都看得见）、背面
  xianHead: [
    '..k......k..',
    '.kxk....kxk.',
    '.kpxk..kxpk.',
    '.kxxkkkkxxk.',
    'kuuxxxxxxuuk',
    'kuxxxxxxxxuk',
    'kxiwxxxxiwxk',
    'kxiixxxxiixk',
    'kuxxxppxxxuk',
    '.kuuxkkxuuk.',
    '..kkuuuukk..',
  ],
  wangHead: [
    '.kk.....kk.',
    'kwpk...kpwk',
    'kwwwkkkwwwk',
    'kwwwwwwwwwk',
    'kwckwwwckwk',
    'kwkkwwwkkwk',
    'kpwwwpwwwpk',
    '.kwwwwwwwk.',
    '..kkkkkkk..',
  ],
  bat: [
    'a.....a.....a',
    'aa...aaa...aa',
    'aaaaayayaaaaa',
    '.aaaaaaaaaaa.',
    '..a.aaaaa.a..',
    '......a......',
  ],
  batUp: [
    '.a.........a.',
    '.aa..aaa..aa.',
    '..aaayayaaa..',
    '...aaaaaaa...',
    '....aaaaa....',
    '......a......',
  ],
  shoes: [
    'kkk.kkk.',
    'kNk.kNk.',
    'kNkkkNkk',
    'kNNkkNNk',
    'kkkkkkkk',
  ],
  sardine: [
    '....kkkkk....',
    '..kkbbbbbk.kk',
    '.kbbbbbbbbkbk',
    'kwkwcccccbbbk',
    '.kwwwcwcwkkbk',
    '..kkwwwwk..kk',
    '....kkkk.....',
  ],
  goldfish: [
    '....kkkkk....',
    '..kkooookk.kk',
    '.koooooookkok',
    'kwkoorooooook',
    '.koooooookkok',
    '..kkooookk.kk',
    '....kkkk.....',
  ],
  puffer: [
    '....k.k.k....',
    '..kkkkkkkk...',
    '.kyyyyyyyyk.k',
    'kwkyyyyYyyykk',
    'kyyyyyyyyyyyk',
    'krwwwwwwwwykk',
    '.kwwwwwwwwk.k',
    '..kkkkkkkk...',
    '....k.k.k....',
  ],
  bottle: [
    '....kkk....',
    '....ktk....',
    '....kck....',
    '...kcwck...',
    '..kcweeck..',
    '..kceEEck..',
    '..kceeeck..',
    '..kceEEck..',
    '..kcceeck..',
    '...kkkkk...',
  ],
  moon: [
    '....yyyy...',
    '..yyyy.....',
    '.yyyy......',
    '.yyy.......',
    'yyyy.......',
    'yyyy.......',
    'yyyyy......',
    '.yyyyy...y.',
    '.yyyyyyyyy.',
    '..yyyyyyy..',
    '....yyy....',
  ],
  sun: [
    '...yyyyy...',
    '.yyyyyyyyy.',
    '.yywwyyyyy.',
    'yywwyyyyyyy',
    'yywyyyyyyyy',
    'yyyyyyyyyyy',
    'yyyyyyyyyyy',
    'yyyyyyyyyYy',
    '.yyyyyyyYy.',
    '.yyyyyYYyy.',
    '...yyyyy...',
  ],
  cloud: [
    '........wwwww...........',
    '......wwwwwwwww..www....',
    '..www.wwwwwwwwwwwwwwww..',
    '.wwwwwwwwwwwwwwwwwwwwww.',
    'wwwwwwwwwwwwwwwwwwwwwwww',
    '.WWWWWWwwwWWWWWWWwwWWWW.',
  ],
  tuna: [
    '..............kk............',
    '.............kNNk...........',
    '.......kkkkkkkNNNkkk......kk',
    '....kkkNNNNNNNNNNNNNkkk..kNk',
    '..kkNNNNNNNNNNNNNNNNNyNkkNNk',
    '.kNNwkNNNNNNNNNNNNNNNNNNNNk.',
    'kNNNkkNnnnnnnnnnnnnnnnnNNk..',
    'kkkNNnnWWWWWWWWWWWWnnnkkNNk.',
    '.kWWWWWWWwwwwwwWWWWkkk..kNNk',
    '..kkWWwwwwwwwwWkkkkyk....kNk',
    '....kkkkkkkkkkkNNk........kk',
    '............kNNk............',
    '.............kk.............',
  ],
  lamprey: [
    '........................kkk...',
    '....kkkkkkkkkkkkkkkkkkkkmmmkk.',
    '..kkmmmmmmmmmmmmmmmmmmmmmmmmmk',
    '.kSmmkwkmkmkmkmkmkmkmkmmmmmmk.',
    'kSrSmkkkmkmkmkmkmkmkmkmmmkkk..',
    'krwrSmccccccccccccccccckk.....',
    'kSrSkkkkkkkkkkkkkkkkkkk.......',
    '.kkk..........................',
  ],
  cone: [
    '.....oo.....',
    '....korr....',
    '....orrr....',
    '....orrR....',
    '...korrR....',
    '...oorrR....',
    '...orrrRk...',
    '..korrrRR...',
    '..oorrrRR...',
    '..orrrrRRk..',
    '.korrrrRRR..',
    '.oorrrrRRR..',
    '.orrrrrRRRk.',
    'oorrrrrRRRRk',
    'koorrrrRRRRk',
    '.kkRRRRRkkk.',
  ],
  radio: ['.........k', '........k.', '.......k..', 'kkkkkkkkkk', 'krrrrrrrrk', 'krkkkrwwrk', 'krkWkrrrrk', 'krkkkrwrwk', 'kRRRRRRRRk', 'kkkkkkkkkk'],
  pudding: ['...kkkk...', '..kTTTTk..', '.kyTyyTyk.', '.kyyyyyyk.', 'kyyyyyyyyk', 'kWWWWWWWWk', '.kkkkkkkk.'],
  tv: ['..k.....k..', '...k...k...', '....k.k....', 'kkkkkkkkkkk', 'knnnnnnnNNk', 'kncccccnyNk', 'knccwccnNNk', 'kncccccnrNk', 'knnnnnnnNNk', 'kkkkkkkkkkk', '.kk.....kk.'],
  bead: ['..kkkk..', '.kccccBk.', 'kcwwccbBk', 'kcwccpbBk', 'kccccpbBk', 'kcbccbbBk', '.kBbbbBk.', '..kkkkk..'],
  bouquet: ['....yy.....', '.vvyooyrr..', 'vvyvyyrryr.', '.vvgyy.rrg.', 'gg.yooyggg.', '.gggyygg...', '...ggGg....', '...sGGs....', '....GG.....'],
  flower: ['.pp.', 'pyyp', '.pp.'],
  bobber: ['.r.', 'rrr', 'www'],
  crab: [
    '.kk.......kk.',
    'kooo.....oook',
    'koo..k.k..ook',
    '.kk.kwkwk.kk.',
    '..k.kkkkk.k..',
    '...korrrok...',
    '..koorrrook..',
    '.k.kooooo.k..',
    'k..k.k.k.k.k.',
  ],
  jelly: [
    '....kkkk....',
    '..kkvvvvkk..',
    '.kvvwwvvvvk.',
    'kvvwwvvvvvvk',
    'kvvvvvvvvvvk',
    'kvkvvkkvvkvk',
    '.kkppppppkk.',
    '..p.v.p.v...',
    '..p.v.p.v...',
    '.p..v..p.v..',
    '.p.v...p..v.',
  ],
  chest: [
    '..kkkkkkkkkk..',
    '.kttttttttttk.',
    'kttTttyyttTttk',
    'kttTttyyttTttk',
    'kkkkkkkkkkkkkk',
    'kyyyyykkyyyyyk',
    'kttTttkkttTttk',
    'kttTttttttTttk',
    'kttTttttttTttk',
    'kkkkkkkkkkkkkk',
  ],
  star: [
    '....o....',
    '....o....',
    '...ooo...',
    'ooooooooo',
    '.ooyoyoo.',
    '..ooooo..',
    '.oooooooo',
    '.oo...oo.',
    'oo.....oo',
  ],
  shell: [
    '..kkkkk..',
    '.kpwpwpk.',
    'kpwpwpwpk',
    'kpwpwpwpk',
    '.kpwpwpk.',
    '..kpppk..',
    '...kkk...',
  ],
  stool: ['kkkkkkkkkkkkkkk', 'kttttttttttttTk', 'kTTTTTTTTTTTTTk', 'kkkkkkkkkkkkkkk', '..kTk.....kTk..', '..kTk.....kTk..', '..kTkkkkkkkTk..', '..kTTTTTTTTTk..', '..kTkkkkkkkTk..', '..kTk.....kTk..', '..kTk.....kTk..', '..kTk.....kTk..', '..kkk.....kkk..'],
  // 界面图标 12×12
  iconSun: ['.....l......', '.l...l...l..', '..l.....l...', '....lll.....', '...lyyyl....', 'll.lyyyl.ll.', '...lyyyl....', '....lll.....', '..l.....l...', '.l...l...l..', '.....l......', '............'],
  iconMoon: ['....lll.....', '..llyyl.....', '..lyyl......', '.lyyl.......', '.lyyl.......', '.lyyl.......', '.lyyyl...l..', '..lyyylllyl.', '..llyyyyyl..', '....lllll...', '............', '............'],
  iconRss: ['............', '.ooooo......', '.oooooooo...', '......oooo..', '.oooo...ooo.', '.oooooo..oo.', '.....ooo.ooo', '......oo..oo', '.ooo..ooo.oo', '.ooo...oo.oo', '.ooo...oo.oo', '............'],
  cursor: ['kk..........', 'kwk.........', 'kwwk........', 'kwwwk.......', 'kwwwwk......', 'kwwwwwk.....', 'kwwwwwwk....', 'kwwwkkkk....', 'kwkwwk......', 'kk.kwwk.....', '...kwwk.....', '....kk......'],
  pointer: ['....kk......', '...kwwk.....', '...kwwk.....', '...kwwkkk...', '...kwwkwkkk.', '.kkkwwwwwwwk', 'kwwkwwwwwwwk', '.kwwwwwwwwwk', '..kwwwwwwwwk', '..kwwwwwwwk.', '...krrrrrrk.', '...kkkkkkkk.'],
};

/* ---- 画图。每种画法只拼一次，之后直接贴，贴图总数有上限 ---- */
/** 不用显卡的小画布：这种尺寸放在内存里画更快，也不占显存 */
export const box = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }); return c; };
const kept = new Map();
export function sheet(key, make) {
  let c = kept.get(key);
  if (!c) { c = make(); kept.set(key, c); if (kept.size > 420) kept.delete(kept.keys().next().value); }
  return c;
}
const part = (h, i) => parseInt(h.slice(i, i + 2), 16);
export const mix = (a, b, k) => `#${[1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * k).toString(16).padStart(2, '0')).join('')}`;
/** 打光：靠上的边亮一点，靠下靠右的边暗一点，最外圈的黑线带一点旁边的颜色 */
const FLAT = new Set(['#ffffff', PAL.k, PAL.y, PAL.j, PAL.i, PAL.r].filter((c) => c !== '#ffffff'));
export function refine(px) {
  const at = (x, y) => px.get(`${x},${y}`), dark = (c) => !c || part(c, 1) + part(c, 3) + part(c, 5) < 210, out = [];
  for (const [key, c] of px) {
    const [x, y] = key.split(',').map(Number);
    if (c === PAL.k) { const near = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]; if (near.includes(undefined)) { const n = near.find((v) => v && !dark(v)); if (n) out.push([key, mix(PAL.k, n, 0.3)]); } continue; }
    if (dark(c) || FLAT.has(c)) continue;
    if (dark(at(x, y - 1))) out.push([key, mix(c, '#ffffff', 0.2)]); else if (dark(at(x, y + 1))) out.push([key, mix(c, '#3a2a58', 0.17)]); else if (dark(at(x + 1, y))) out.push([key, mix(c, '#3a2a58', 0.1)]);
  }
  for (const [k, c] of out) px.set(k, c);
}
const ids = new WeakMap(); let next = 1;
const idOf = (o) => { if (!ids.has(o)) ids.set(o, next++); return ids.get(o); };
/** 把一张字符画变成贴图 */
export const raster = (name, pal = PAL) => sheet(`${name}|${pal === PAL ? 0 : idOf(pal)}`, () => {
  const rows = SPRITES[name], c = box(rows[0].length, rows.length), g = c.getContext('2d'), px = new Map();
  rows.forEach((r, y) => [...r].forEach((k, x) => { if (k !== '.') px.set(`${x},${y}`, pal[k] ?? PAL[k]); }));
  if (pal === PAL) refine(px);
  for (const [k, v] of px) { const [x, y] = k.split(','); g.fillStyle = v; g.fillRect(+x, +y, 1, 1); }
  return c;
});
/** 画一张图。turn：竖着画（'up' 头朝上，'down' 头朝下）；size：放大缩小 */
export function paint(ctx, name, x, y, { flip = false, turn = false, pal = PAL, size = 1 } = {}) {
  const c = raster(name, pal), w = c.width, h = c.height;
  x = Math.round(x); y = Math.round(y);
  if (!flip && !turn) { if (size !== 1) ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x, y, Math.round(w * size), Math.round(h * size)); return; }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (turn === 'up') ctx.transform(0, 1, 1, 0, x, y); else if (turn) ctx.transform(0, -1, 1, 0, x, y + w); else ctx.transform(-1, 0, 0, 1, x + Math.round(w * size), y);
  ctx.drawImage(c, 0, 0, Math.round(w * size), Math.round(h * size)); ctx.restore();
}
