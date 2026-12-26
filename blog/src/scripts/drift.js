// 横幅和下面页面之间的过渡：一条起伏的线，上面疏疏落落压着几朵整的云。
// 页面两边再漂几座小岛。都只画一次；云由浏览器慢慢平移，不用重画
import { PAL, box, paint, raster } from './sprites.js';
import { hash, noise, tint } from './util.js';

const SOIL = {
  pier: ['#7ccf8f', '#4ba36d', ['#7a4f33', '#8c5d3a', '#a97548']], iwashi: ['#8fa049', '#5f7a3a', ['#5b5538', '#7c7550', '#968f66']], tuna: ['#e8d0a4', '#c9a878', ['#5c4033', '#74595b', '#8d7071']],
  hole: ['#e8e8e8', '#8a8a8a', ['#0b0b0c', '#1c1c20', '#2e2e34']], city: ['#6066dc', '#3a3fa0', ['#1b1b2a', '#2c2c3e', '#404056']], station: ['#dfe6f5', '#8797c4', ['#17100d', '#2a1c15', '#443024']],
  vow: ['#dfecf8', '#a9c0de', ['#24396a', '#4b689a', '#7f97bf']], stream: ['#a5c63e', '#527022', ['#2a2a1c', '#3c3a28', '#57584a']], door: ['#a9d165', '#5f9a30', ['#5a3f28', '#75543a', '#94704e']],
};
const THINGS = {
  pier: ['tree', 'chest', 'bottle', 'shell', 'star'], iwashi: ['fence', 'crop', 'bush', 'crop', 'sign'], tuna: ['stool', 'tv', 'pudding', 'lamp', 'radio'], hole: ['cone', 'sign', 'square', 'cone', 'lamp'], city: ['lamp', 'radio', 'tower', 'tv', 'lamp'],
  station: ['lamp', 'sign', 'cone', 'lamp', 'fence'], vow: ['bouquet', 'window', 'bead', 'tree', 'bouquet'], stream: ['bush', 'tree', 'shoes', 'bouquet', 'bush'], door: ['door', 'tree', 'pudding', 'fence', 'bush'],
};
const main = document.querySelector('#main'), hero = document.querySelector('.hero');
let layer, last = '';

function scenery(name, env, S) {
  const W = env.W, H = Math.min(1500, Math.ceil((layer.offsetHeight) / S)), c = box(W, H), g = c.getContext('2d'), night = document.documentElement.dataset.theme === 'night';
  const put = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const wrap = document.querySelector('.hero ~ .wrap'), r = wrap.getBoundingClientRect(), gut = [r.left / S, (innerWidth - r.right) / S], [top, under, dirt] = SOIL[name];

  const things = {
    tree(x, y) { put(PAL.T, x - 1, y - 16, 3, 16); put(PAL.t, x - 1, y - 16, 1, 16); for (const [dx, dy, rad, col] of [[0, -20, 9, under], [-7, -16, 6, under], [7, -16, 6, under], [-1, -22, 6, top], [-7, -18, 3, top], [6, -18, 3, top]]) for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad + 1) put(noise((x + i) / 3, (y + j) / 3) > 0.56 ? under : col, x + dx + i, y + dy + j); },
    bush(x, y) { for (const [dx, rad] of [[-5, 4], [0, 6], [5, 4]]) for (let j = -rad; j <= 0; j++) for (let i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad) put(hash(i * 3 + j * 7 + x) > 0.4 ? top : under, x + dx + i, y + j); },
    lamp(x, y) { put(PAL.k, x, y - 26, 2, 26); put(PAL.k, x - 4, y - 27, 9, 2); put('#fff1a8', x - 5, y - 25, 4, 4); for (let j = 0; j < 22; j++) for (let i = -j * 0.4; i < j * 0.4; i += 2) if (hash(i * 5 + j * 11) > 0.55) put('#fff1a8', x - 3 + i, y - 20 + j); },
    fence(x, y) { for (let i = -12; i <= 12; i += 6) { put(PAL.T, x + i, y - 9, 2, 9); put(PAL.t, x + i, y - 9, 1, 9); } put(PAL.t, x - 13, y - 7, 28, 2); put(PAL.T, x - 13, y - 3, 28, 1); },
    crop(x, y) { for (const [d, h] of [[-9, 7], [0, 11], [9, 5]]) { g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); paint(g, 'sardine', x + d - 3, y - h, { turn: 'up' }); g.restore(); put(PAL.T, x + d - 5, y - 1, 11, 2); } },
    sign(x, y) { for (let i = 0; i < 16; i++) put('#6a5f62', x, y - i, 1); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.abs(i) + Math.abs(j); if (d <= 6) put(d === 6 ? '#5a4413' : d === 5 ? '#d9b23c' : '#c39a2c', x + i, y - 20 + j); } put('#3a2210', x, y - 24, 1, 5); put('#3a2210', x, y - 17); },
    square(x, y) { for (const [h, col] of [[14, '#ffffff'], [11, '#000000'], [10, '#ffffff'], [8, '#000000'], [7, '#ffffff'], [6, '#000000']]) put(col, x - h, y - 15 - h, h * 2, h * 2); },
    tower(x, y) { for (const [d, w, h] of [[-10, 8, 18], [-1, 9, 30], [9, 7, 14]]) { put('#0a0e2c', x + d, y - h, w, h); for (let j = 2; j < h - 1; j += 3) for (let i = 1; i < w - 1; i += 2) if (hash(i * 7 + j * 13 + d) > 0.45) put(hash(i + j + d) > 0.5 ? '#ffd97a' : '#9aa0ff', x + d + i, y - h + j); } },
    window(x, y) { put(PAL.N, x - 11, y - 28, 22, 28); for (let j = 0; j < 24; j++) for (let i = 0; i < 18; i++) put((i + j) % 11 < 3 ? '#ffffff' : '#a9d0f2', x - 9 + i, y - 26 + j); put(PAL.N, x - 1, y - 28, 2, 28); put(PAL.N, x - 11, y - 15, 22, 2); },
    door(x, y) { put('#ffffff', x - 11, y - 29, 22, 29); put('#000000', x - 10, y - 28, 20, 28); put('#ffffff', x - 6, y - 21, 5, 5); put('#ffffff', x + 2, y - 21, 5, 5); put('#000000', x - 4, y - 20, 2, 3); put('#000000', x + 4, y - 20, 2, 3); },
  };
  function island(x, y, w, what, key) {
    const deep = w * 0.52;
    for (let i = -w / 2; i <= w / 2; i++) {
      const e = 1 - Math.pow((2 * i) / w, 2), h = Math.max(3, Math.pow(e, 0.8) * deep * (0.55 + noise((i + key * 40) / 5, key) * 0.8)), bump = Math.round(Math.sin((i + key * 9) / 6) * 1.2);
      for (let j = 0; j < h; j++) put(tint(dirt, 0.95 - (j / h) * 0.75 + (noise((x + i) / 4, (y + j) / 3) - 0.5) * 0.6, i, j), x + i, y + bump + j);
      put(top, x + i, y + bump - 1, 1, 2); put(under, x + i, y + bump + 1, 1, 1 + Math.round(hash(i + key * 50) * 2)); if (hash(i * 3 + key) > 0.72) put(top, x + i, y + bump - 2);
      if (hash(i * 7 + key) > 0.93) for (let j = 0; j < 9 + hash(i) * 12; j++) put(j % 3 ? under : top, x + i + Math.round(Math.sin(j / 3) * 0.7), y + h - 1 + j);
    }
    for (let i = 0; i < 6; i++) { const s = 1 + Math.round(hash(i + key) * 2); put(dirt[1], x + (hash(i + key * 3) - 0.5) * w * 0.8, y + deep + 4 + hash(i + key * 8) * 14, s, s); }
    if (things[what]) things[what](Math.round(x), Math.round(y) - 1); else { const s = raster(what); paint(g, what, x - s.width / 2, y - s.height); }
    if (w > 34) paint(g, 'flower', x + w * 0.3, y - 3); if (w > 44) paint(g, 'flower', x - w * 0.36, y - 3);
  }
  // 两座小岛之间挂一串小彩灯，从卡片后面穿过去，只在空隙里露出来
  const rope = (x0, y0, x1, y1) => { const n = Math.abs(x1 - x0); for (let i = 0; i <= n; i++) { const k = i / n, y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 13; put(night ? '#4f7fb5' : '#4b7fae', x0 + (x1 - x0) * k, y); if (i % 12 === 6) { const col = ['#ff9ddb', '#ffc94d', '#7ccf8f', '#b79be8'][(i / 12) & 3]; put(col, x0 + (x1 - x0) * k - 1, y + 1, 3, 2); put(col, x0 + (x1 - x0) * k, y + 3); } } };

  const wide = Math.min(...gut) > 20, list = THINGS[name];
  for (let y = 52, i = 0; y < H - 20; y += wide ? 62 : 120, i++) { const x = hash(i + 11) * W; paint(g, 'cloud', x - 12, y + hash(i) * 30, { pal: night ? { w: '#234a78', W: '#1b3c66' } : { w: '#ffffff', W: '#b9dcf5' } }); }
  if (wide) {
    let before = null;
    for (let y = 78, i = 0; y < H - 44; y += 74 + hash(i + 3) * 18, i++) {
      const side = i % 2, w = Math.min(58, gut[side] * 0.74) * (0.8 + hash(i + 21) * 0.2), x = side ? W - gut[1] * 0.46 : gut[0] * 0.46;
      if (before) rope(before[0], before[1], x, y); before = [x, y + 1]; island(Math.round(x), Math.round(y), Math.round(w), list[i % list.length], i + 1);
    }
  }
  if (night) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgb(16 30 74 / .34)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  c.style.cssText = `position:absolute;left:0;top:0;width:${W * S}px;height:${H * S}px;image-rendering:pixelated`;
  return c;
}

// ---- 云海 ----
const WIDE = 480, DEEP = 38, LINE = 18; // 一段云有多宽（首尾相接）、多高；横幅的底边在第 LINE 行
// 从远到近三层。云是 [亮边, 受光, 本色, 云底]；第一层是分界线：[页面底色, 上沿, 不用, 下沿]
const SKYLIKE = {
  day: [['#ceeaff', '#ffffff', '', '#a3cdec'], ['#ffffff', '#e4f3fe', '#bfe0f7', '#97c6ea'], ['#ffffff', '#f7fcff', '#d3eafa', '#a3cdec']],
  night: [['#0f2342', '#6a90c4', '', '#2f5184'], ['#5f87bd', '#41689f', '#2d5082', '#203c68'], ['#a3c2e8', '#6a90c4', '#446a9f', '#2c4e80']],
};
/** 一整朵云：一堆圆球。上面的球大小不一，鼓得高高低低；底下一排小球，差不多平 */
function cloudPuffs(cx, cy, w, h, key) {
  const out = [], base = cy + h * 0.42, n = Math.max(3, Math.round(w / (h * 0.42)));
  for (let i = 0; i <= n; i++) { const k = i / n, r = h * (0.17 + hash(key + i * 7) * 0.09); out.push([cx + (k - 0.5) * (w - r * 2), base - r + hash(key + i * 3) * 1.6, r]); }
  const m = Math.max(2, Math.round(w / (h * 0.5)));
  for (let i = 0; i < m; i++) { const k = (i + 0.5) / m, swell = Math.sin(Math.PI * k), r = h * (0.2 + swell * 0.16 + hash(key + i * 13) * 0.12); out.push([cx + (k - 0.5) * w * 0.8, base - h * 0.16 - r * 0.7 - swell * h * (0.12 + hash(key + i * 5) * 0.26), r]); }
  return out;
}
function bank(n, colors) {
  const c = box(WIDE, DEEP), g = c.getContext('2d');
  const draw = (cx, cy, w, h, key) => {
    const own = new Map();
    for (const [x, y, r] of cloudPuffs(cx, cy, w, h, key)) for (let Y = Math.max(0, Math.round(y - r)); Y <= Math.min(DEEP - 1, y + r); Y++) for (let X = Math.round(x - r); X <= x + r; X++) {
      const i = (X - x) / r, j = (Y - y) / r, q = 1 - i * i - j * j; if (q < 0) continue;
      const z = Math.sqrt(q), high = z * r + (Y - cy) * 0.35, id = `${X},${Y}`; // 哪个球离我们最近就看到哪个
      if (!own.has(id) || own.get(id)[0] < high) own.set(id, [high, z * 0.45 - j * 0.72 - i * 0.42 - ((Y - cy) / h) * 0.55 + ((X + Y) & 1 ? 0.05 : -0.05)]);
    }
    for (const [k, [, v]] of own) { const [X, Y] = k.split(',').map(Number), x = ((X % WIDE) + WIDE) % WIDE; g.fillStyle = colors[v > 0.92 ? 0 : v > 0.42 ? 1 : v > -0.12 ? 2 : 3]; g.fillRect(x, Y, 1, 1); }
  };
  // 最远一层只是一条微微起伏的分界线：线以下就是页面底色
  if (n === 0) for (let x = 0; x < WIDE; x++) { const t = (x / WIDE) * Math.PI * 2, y = LINE - 3 + Math.round(Math.sin(t * 5) * 1.1 + Math.sin(t * 13 + 2) * 0.9); g.fillStyle = colors[1]; g.fillRect(x, y - 1, 1, 1); g.fillStyle = colors[3]; g.fillRect(x, y, 1, 1); g.fillStyle = colors[0]; g.fillRect(x, y + 1, 1, LINE - y); }
  // 前面疏疏落落几朵整的云，压在线上
  if (n === 1) for (let i = 0; i < 4; i++) draw(i * 120 + 30 + hash(i + 40) * 44, LINE - 1 + (hash(i + 23) - 0.5) * 5, 34 + hash(i + 71) * 26, 14 + hash(i + 12) * 6, i * 17 + 400);
  if (n === 2) for (let i = 0; i < 3; i++) draw(i * 160 + 70 + hash(i + 60) * 60, LINE + 4 + hash(i + 81) * 6, 18 + hash(i + 5) * 14, 9 + hash(i + 8) * 3, i * 53 + 1700);
  return c;
}
function mist(S) {
  const el = hero.querySelector('.mist') ?? hero.appendChild(Object.assign(document.createElement('div'), { className: 'mist' })), look = SKYLIKE[document.documentElement.dataset.theme === 'night' ? 'night' : 'day'];
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `height:${DEEP * S}px;bottom:${-(DEEP - LINE) * S}px;--span:${WIDE * S}px;--steps:${WIDE}`;
  el.replaceChildren(...look.map((colors, n) => { const i = document.createElement('i'); i.style.cssText = `background:url(${bank(n, colors).toDataURL()}) 0 0 / ${WIDE * S}px ${DEEP * S}px repeat-x;--t:${[760, 560, 380][n]}s;right:${-WIDE * S}px`; return i; }));
}

export function drift(name, env, scale) {
  const key = [name, env.phase, innerWidth, scale].join();
  if (key === last) return; last = key;
  if (!layer) { layer = Object.assign(document.createElement('div'), { id: 'drift' }); layer.setAttribute('aria-hidden', 'true'); main.append(layer); }
  layer.style.top = `${hero.offsetTop + hero.offsetHeight}px`;
  mist(scale);
  layer.replaceChildren(scenery(name, env, scale));
}
