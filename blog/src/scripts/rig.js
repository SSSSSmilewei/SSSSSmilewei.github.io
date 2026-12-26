// 角色：脸和头发在 heads.js，这里画身体、衣服和两只猫。身体是整块的像素画，按姿势换，再自动描边。
// 人有正面 F、侧面 S、背面 B 三个角度。画好的每一帧都会存着重复用。坐标原点在脚底正中，往上是负数，脸朝左
import { drawHead } from './heads.js';
import { PAL, SPRITES, box, mix, refine, sheet } from './sprites.js';

const SKIN = '#fff1e4';
const LEG = 17; // 站着时胸口离地几格：头 13 格、上身 10 格、腿露出 7 格
const W = 60, H = 68, OX = 30, OY = 54;
const CLOTHES = {
  // 照着原图：圍笑是深色短袖水手服、白领子红线、红领结；婭婭是白色长袖、蓝线、蓝领结。short：短袖，露着胳膊
  girl: { short: true, sleeve: '#5f5858', cuff: '#5f5858', shirt: '#5f5858', shirt2: '#514a4c', collar: '#fffdf8', trim: '#d9827c', scarf: '#ec5a50', scarf2: '#bf3c40', skirt: '#5a5254', skirt2: '#443d42', sock: '#514a4c', shoe: '#79565a' },
  yaya: { short: false, sleeve: '#fffdfa', cuff: '#7c9ad2', shirt: '#fffdfa', shirt2: '#e9e6ef', collar: '#fffdfa', trim: '#7c9ad2', scarf: '#4767ad', scarf2: '#33498a', skirt: '#5674b8', skirt2: '#40599c', sock: '#fffdfa', shoe: '#5a5568' },
  jacket: { short: false, sleeve: '#7b8259', cuff: '#626946', shirt: '#7b8259', shirt2: '#69704b', collar: '#626946', trim: '#9aa177', scarf: '#d4545c', scarf2: '#a33a46', skirt: '#6a714c', skirt2: '#555b3b', sock: SKIN, shoe: SKIN },
  barefoot: { sock: SKIN, shoe: SKIN },
  bride: { short: false, sleeve: '#fffdfa', cuff: '#dfe6f2', shirt: '#fffdfa', shirt2: '#e6eaf4', collar: '#eef2fa', trim: '#d3ddee', scarf: '#ffc9d2', scarf2: '#f2a3b3', skirt: '#fffdfa', skirt2: '#dfe6f2', sock: '#fffdfa', shoe: '#fffdfa', long: true },
};
const hex = (c) => PAL[c] ?? c;

/** 一张小画布，零件一件件盖上去，每件自带一圈深色的边 */
export class Doll {
  px = new Map();
  rim = (c) => mix(c, '#2a2030', 0.74); // 边线的颜色
  /** soft：落在已经画过的地方的边线淡一些，免得头发把脸勒黑 */
  put(list, line = true, soft = false) {
    const own = new Map(list.map(([x, y, c]) => [`${Math.round(x)},${Math.round(y)}`, c]));
    if (line) for (const [k, c] of own) {
      if (c === 'k') continue;
      const [x, y] = k.split(',').map(Number);
      for (const n of [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`]) if (!own.has(n)) this.px.set(n, soft && this.px.has(n) ? mix(hex(c), '#a85a62', 0.4) : this.rim(hex(c)));
    }
    for (const [k, c] of own) this.px.set(k, hex(c));
  }
  art(rows, x, y, line) { this.put(rows.flatMap((r, j) => [...r].flatMap((c, i) => (c === '.' ? [] : [[x + i, y + j, c]]))), line); }
  /** 手脚和尾巴：沿着一串点走，按走过的比例换颜色 */
  limb(points, colors, wide = 2) {
    const out = [], len = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), all = len.reduce((a, b) => a + b, 0) || 1;
    let done = 0;
    len.forEach((l, i) => { const [a, b] = [points[i], points[i + 1]], n = Math.max(1, Math.ceil(l * 1.6)); for (let s = 0; s <= n; s++) { const k = s / n, at = (done + l * k) / all, c = colors.find(([f]) => at <= f + 0.001)?.[1] ?? colors.at(-1)[1]; for (let w = 0; w < wide; w++) out.push([a[0] + (b[0] - a[0]) * k + w - (wide - 1) / 2, a[1] + (b[1] - a[1]) * k, c]); } done += l; });
    this.put(out);
  }
  done(light = true) { const c = box(W, H), g = c.getContext('2d'); if (light) refine(this.px); for (const [k, v] of this.px) { const [x, y] = k.split(',').map(Number); g.fillStyle = v; g.fillRect(x + OX, y + OY, 1, 1); } return c; }
}

const wave = (k, n = 1) => Math.sin(k * Math.PI * 2 * n);
/** 走路时一只脚的位置。贴地时跟着地面往后退，抬起来才往前迈；朝左是前 */
const gait = (k, stride, lift, ground = 0.5) => {
  k = ((k % 1) + 1) % 1;
  if (k < ground) return [-stride + (2 * stride * k) / ground, 0, 0];
  const u = (k - ground) / (1 - ground);
  return [stride - 2 * stride * u * u * (3 - 2 * u), -Math.sin(u * Math.PI) * lift, u < 0.45 ? 1 : 0]; // 刚离地时脚跟先起来
};
export const STRIDE = { walk: { human: 2.8, xian: 3.5, wang: 2.5 }, run: { human: 4.5, xian: 5, wang: 4 } };
/**
 * 人的身体。像掌机游戏里的小人一样，每个姿势是一整块逐格画好的小钟形，胳膊贴着裙边，不是骨架拼的。
 * c 领子 t 领子上的线 r R 领巾 h H 上衣 l 袖子 a 小臂 u 袖口 s 皮肤 m 分界线 k K 裙子
 */
const UPPER = {
  F: ['....ccscc....', '....ccscc....', '...ccrrrcc...', '...hhrrrhh...', '...hhhrhhh...', '...kkkkkkk...', '..kkKkkkKkk..', '..kkKkkkKkk..', '..kkKkkkKkk..', '.kkkKkkkKkkk.'],
  B: ['....ccccc....', '....ccccc....', '...ccccccc...', '...ttttttt...', '...hhhhhhh...', '...kkkkkkk...', '..kkKkkkKkk..', '..kkKkkkKkk..', '..kkKkkkKkk..', '.kkkKkkkKkkk.'],
  S: ['....csccc....', '....ccccc....', '....rrccc....', '...rrrhcc....', '....hhhhh....', '....kkkkk....', '...kkKkkKk...', '...kkKkkKk...', '...kkKkkKk...', '..kkkKkkKkk..'],
  sit: ['....csccc....', '....ccccc....', '....rrccc....', '...rrrhcc....', '....hhhhh....', '...kkkkkk....', '..kkKkkKkk...', '..kkKkkKkkk..'],
};
// 左边的胳膊，从胸口第二行画起，右边照镜子；第一格在 x = -6。肩膀要比头窄两格、往下斜，胳膊贴着身子，不然显得端着
const ARM = {
  rest: ['...l', '..ll', '..lm', '..am', '..um', '..sm'],
  clasp: ['...l..', '..ll..', '..ll..', '..aaa.', '...uss'],
  behind: ['...l', '..ll', '..lm', '...m'], // 手背在身后，只看得见袖子
};
/**
 * 姿势：k 是 0–1 的进度，原点在脚底。feet 先近后远（正面是先左后右）；reach 是侧面时手在身前多远；
 * open 是站松一点，腿从胯往外撇到脚的位置；tilt 歪头，头往旁边挪几格；
 * down 整个人放低，breath 只有上半身起伏，lean 上身前倾，up 是举起来的手（相对胸口）
 */
const calm = (k) => (k > 0.5 ? 1 : 0), flat = [[-2, 0], [2, 0]], side = [[-1, 0, 0], [2, 0, 0]];
const POSE = {
  // 平时站着：重心放在一条腿上，另一只脚往外撇，头歪一点。婭婭背着手，圍笑两手在身前握着，左右不对称才不像立正
  stand: (k, who) => ({ view: 'F', open: true, ...(who === 'yaya' ? { feet: [[-3, 0], [1, 0]], arm: 'behind', tilt: 1 } : { feet: [[-1, 0], [3, 0]], arm: 'clasp', tilt: -1 }), breath: calm(k), hair: wave(k) * 0.4 }),
  walk: (k) => { const c = Math.cos(k * Math.PI * 2); return { view: 'S', feet: [gait(k, 3, 2), gait(k + 0.5, 3, 2)], reach: [c * 2.2, -c * 2.2], breath: Math.abs(c) > 0.7 ? 1 : 0, hair: 0.8 + Math.abs(c) * 0.6 }; },
  run: (k) => { const c = Math.cos(k * Math.PI * 2); return { view: 'S', feet: [gait(k, 5, 3, 0.4), gait(k + 0.5, 5, 3, 0.4)], reach: [c * 3, -c * 3], down: Math.abs(c) > 0.7 ? 0 : -1, lean: -1, hair: 2.4 + c * 0.5 }; },
  wave: (k) => ({ view: 'F', feet: flat, arm: 'rest', up: [[-10 + Math.round(wave(k, 2)), -3], null], breath: calm(k), hair: wave(k) * 0.5 }),
  cheer: (k) => { const h = Math.round(Math.max(0, wave(k)) * 3); return { view: 'F', feet: h ? [[-2, -h], [2, -h + 1]] : flat, up: [[-10, -4], [10, -4]], down: k > 0.5 ? 1 : -h, face: 'happy', hair: h * 0.4 }; },
  jump: () => ({ view: 'F', feet: [[-2, -3], [2, -2]], up: [[-10, -4], [10, -4]], down: -3, face: 'happy', hair: 1.2 }),
  leap: () => ({ view: 'S', feet: [[-5, -2, 0], [4, -2, 1]], reach: [-4.4, 4], down: -2, lean: -1, hair: 2.2 }),
  crouch: () => ({ view: 'F', feet: [[-3, 0], [3, 0]], arm: 'rest', down: 2, face: 'shut' }),
  held: (k) => ({ view: 'F', feet: [[-2 + Math.round(wave(k)), 0], [2 + Math.round(wave(k)), 0]], up: [[-9, -4], [9, -4]], face: 'oh', hair: wave(k) * 1.2 }),
  edge: (k) => ({ view: 'S', sit: 'edge', swing: wave(k), reach: [-3], breath: calm(k), hair: wave(k) * 0.3 }),
  floor: (k) => ({ view: 'S', sit: 'floor', reach: [-3], breath: calm(k), hair: wave(k) * 0.3 }),
  nap: (k) => ({ view: 'S', sit: 'floor', reach: [-2], breath: calm(k), nod: 1, face: 'shut' }),
  give: (k) => ({ view: 'S', feet: side, reach: [-5, -5], breath: calm(k), hair: wave(k) * 0.4 }),
  hold: (k) => ({ view: 'S', feet: side, reach: [-3, -3], breath: calm(k), face: 'shut', hair: wave(k) * 0.4 }),
  hips: (k) => ({ view: 'F', feet: flat, arm: 'clasp', breath: calm(k), hair: wave(k) * 0.4 }),
  look: (k) => ({ view: 'B', feet: flat, arm: 'rest', breath: calm(k), hair: wave(k) * 0.6 }),
  // 原地转一圈：正面、侧面、背面、另一侧
  dance: (k) => { const q = Math.floor(k * 4) % 4, up = Math.floor(k * 8) % 2; return { view: 'FSBS'[q], mirror: q === 3, feet: q % 2 ? [[-1, 0, 0], [2, -1, 1]] : [[-2, up ? -1 : 0], [2, up ? 0 : -1]], arm: 'rest', reach: [-3, 3], breath: up ? 0 : 1, face: 'happy', hair: q % 2 ? 1.6 : up ? 0.8 : -0.8 }; },
};
const FRAMES = { stand: 6, walk: 12, run: 8, wave: 8, cheer: 8, jump: 1, leap: 1, crouch: 1, held: 8, edge: 10, floor: 6, nap: 4, give: 4, hold: 4, hips: 4, look: 6, dance: 8 };

function person(who, pose, k, face, wear) {
  const d = new Doll(), p = POSE[pose](k, who), c = { ...CLOTHES[who], ...CLOTHES[wear] }, S = p.view === 'S', B = p.view === 'B', look = face || p.face || '';
  const base = p.sit ? -7 : -LEG, up = (p.down ?? 0) + (p.breath ?? 0), chest = base + up, bx = p.lean ?? 0;
  const dim = (v, far) => (far ? mix(hex(v), '#6a5070', 0.18) : hex(v)), head = (layer) => drawHead(d, who, p.view, bx + (p.tilt ?? 0), chest - 12 + (p.nod ?? 0), look, p.hair ?? 0, layer);
  const pal = { c: c.collar, t: c.trim, r: c.scarf, R: c.scarf2, h: c.shirt, H: c.shirt2, l: c.sleeve, a: c.short ? SKIN : c.sleeve, u: c.short ? SKIN : c.cuff, s: SKIN, m: mix(hex(c.skirt2), '#8a6a78', 0.55), k: c.skirt, K: c.skirt2 };
  d.rim = (v) => mix(v, '#4a2c3c', 0.62); // 线条软一点，不用黑边
  const cells = (rows, x, y, flip) => rows.flatMap((r, j) => [...r].flatMap((q, i) => (q === '.' ? [] : [[flip ? -x - i : x + i, y + j, pal[q]]])));

  // 腿短短的，两只脚并着
  const leg = (i, far) => {
    const [fx, fy, tilt] = p.feet[i], x0 = S ? (i ? 1 : -1) : p.open ? (i ? 2 : -2) : fx, y0 = 9 - LEG + Math.min(0, p.down ?? 0), out = [], n = Math.max(1, fy - 1 - y0);
    for (let j = 0; j <= n; j++) for (const w of [-0.5, 0.5]) out.push([x0 + (fx - x0) * (j / n) + w + (S ? 0 : i ? -0.5 : 0.5), y0 + j, dim(j < 4 ? SKIN : c.sock, far)]);
    const at = S ? fx : fx + (i ? -0.5 : 0.5), shoe = tilt ? [[-0.5, 0], [-0.5, -1], [0.5, -1], [1.5, -1], [1.5, -2]] : S ? [[-1.5, 0], [-0.5, 0], [0.5, 0], [-0.5, -1], [0.5, -1]] : [[-0.5, 0], [0.5, 0], [i ? 1.5 : -1.5, 0], [-0.5, -1], [0.5, -1]];
    return [...out, ...shoe.map(([x, y]) => [at + x, fy + y, dim(c.shoe, far)])];
  };
  // 侧面的胳膊：短短一截，手刚好到裙边
  const sleeve = (i) => { if (p.reach?.[i] == null) return; const r = p.reach[i], y = chest + 2, end = [bx + 0.5 + r, chest + 6.5 - Math.abs(r) * 0.4], tone = c.short ? [[0.4, c.sleeve], [1, SKIN]] : [[0.55, c.sleeve], [0.72, c.cuff], [1, SKIN]]; d.limb([[bx + 0.5, y], end], tone.map(([f, v]) => [f, dim(v, i)]), 2); };
  const raise = () => p.up?.forEach((h, i) => { if (h) d.limb([[bx + (i ? 3 : -3), chest + 2.5], [bx + (i ? 6.5 : -6.5), chest + 1.5], [bx + h[0], chest + h[1]]], c.short ? [[0.4, c.sleeve], [1, SKIN]] : [[0.6, c.sleeve], [0.74, c.cuff], [1, SKIN]], 2); });
  const upper = () => {
    let rows = UPPER[p.sit ? 'sit' : p.view]; if (c.long) rows = [...rows.slice(0, 5), '...KKKKKKK...', '...kkkkKkk...', '..kkkkKkkkk..', '..kkKkkkkKk..', '.kkkkkKkkkkk.', '.kkKkkkkkKkk.', '.kkkkkKkkkkk.', '.kkKkkkkkKkk.', 'kkkkkkKkkkkkk', 'kkKkkkkkkKkkk', 'kkkkkkKkkkkkk', 'kkkkkkKkkkkkk'];
    const list = cells(rows, -6, chest).map(([x, y, v]) => [x + (y < chest + 5 ? bx : 0), y, v]);
    if (!S) for (const flip of [false, true]) if (!p.up?.[flip ? 1 : 0]) list.push(...cells(ARM[p.arm ?? 'rest'], -6, chest + 1, flip));
    if (p.arm === 'clasp') list.push([0, chest + 5, SKIN], [0, chest + 6, SKIN]);
    return list;
  };

  head('back');
  if (p.sit) {
    const legs = p.sit === 'floor' ? cells(['b......', 'bbooss.', 'bbooss.'].map((r) => r), -12, -2) : [];
    for (const [x, y, v] of legs) if (v) d.put([[x, y, v]]);
    if (p.sit === 'floor') { d.put([[-10, -3], [-10, -2], [-9, -2], [-10, -1], [-9, -1], [-10, 0], [-9, 0]].map((q) => [...q, dim(c.shoe, 1)])); d.put([[-11, -2], [-11, -1], [-10, -1], [-11, 0], [-10, 0]].map((q) => [...q, c.shoe]).concat([-9, -8].flatMap((x) => [[x, -1, c.sock], [x, 0, c.sock]]), [-7, -6, -5].flatMap((x) => [[x, -1, SKIN], [x, 0, SKIN]]))); }
    else for (const i of [1, 0]) { const q = p.swing * (i ? -1 : 1), x = -5 + i * 2, end = [x + q * 1.2, 5]; d.limb([[x, 0], end], [[0.35, dim(SKIN, i)], [1, dim(c.sock, i)]], 2); d.put([[-1, 5], [0, 5], [-1, 6], [0, 6], [-2, 6]].map(([a, b]) => [Math.round(end[0]) + a, b, dim(c.shoe, i)])); }
    d.put(upper()); head('front'); sleeve(0);
  } else if (S) {
    if (!c.long) d.put(leg(1, true)); sleeve(1); if (!c.long) d.put(leg(0)); d.put(upper()); head('front'); sleeve(0);
  } else {
    if (!c.long) { d.put(leg(0)); d.put(leg(1)); } d.put(upper()); if (B) head('back'); head('front'); raise();
  }
  const art = d.done(false); if (!p.mirror) return art;
  const out = box(W, H), g = out.getContext('2d'); g.translate(OX * 2, 0); g.scale(-1, 1); g.drawImage(art, 0, 0); return out;
}

/** 猫：身体也是整块画好的。坐着像水滴，胸在前、屁股在后，尾巴贴着地；f F 毛 e 脚 m 腿之间的线 */
const CAT = {
  xian: {
    fur: 'u', fur2: 'U', leg: 'x', line: '#a98d74', eye: [[2, 6], [8, 6]], wide: 2, w: 3, my: -5, a: -4, b: 6,
    sit: [-6, ['..ffffff.......', '..fffffff......', '..ffffffff.....', '..fffffffff....', '..ffffffffFf...', '..ffffffffFff..', '..efmffffFffff.', '..eemeffFfffff.', '..eemefFfffffF.', '..eemeeFffffFF.', '.eeemeeeeeFFF..']],
    body: [-5, ['..fffffffff...', '.ffffffffffff.', 'ffffffffffffff', 'ffffffffffffff', 'fffffffffffffF', '.fffFFFFFFFFF.']],
    nap: [-6, ['.....fffffff......', '...fffffffffff....', '..ffffffffffffff..', '.ffffffffffffffff.', '.fffffffffffffffF.', '.ffffffffffffffFF.', '..ffffffffffFFeee.', '..eeffffeeeeeeee..']],
    head: { sit: [-9, -20], walk: [-13, -18], nap: [-13, -11], bow: [-14, -12] }, bow: [-9, -5],
  },
  wang: {
    fur: 'w', fur2: 'W', leg: 'w', line: '#aab2c8', eye: [[2, 4], [7, 4]], wide: 2, w: 2, my: -3, a: -3, b: 4,
    sit: [-4, ['.fffff....', '.ffffff...', '.fffffff..', '.ffmffFff.', '.ffmfFffff', '.ffmfFfffF', 'fffmffffF.']],
    body: [-4, ['.fffffff..', 'fffffffff.', 'ffffffffff', '.fffffFFF.']],
    nap: [-4, ['...fffff...', '.ffffffff..', '.fffffffff.', '.ffffffffF.', '..ffffFFF..']],
    head: { sit: [-7, -14], walk: [-10, -12], nap: [-10, -8], bow: [-11, -8] }, bow: [-6, -3],
  },
};
function cat(who, pose, k, face) {
  const d = new Doll(), c = CAT[who], s = wave(k), co = Math.cos(k * Math.PI * 2), big = who === 'xian', { a, b, my } = c;
  const pal = { f: c.fur, F: c.fur2, e: c.leg, m: c.line }, dim = (v) => mix(hex(v), '#6a5878', big ? 0.2 : 0.16);
  const block = ([x, rows], bottom = 0) => d.put(rows.flatMap((r, j) => [...r].flatMap((q, i) => (q === '.' ? [] : [[x + i, bottom - rows.length + 1 + j, pal[q]]]))));
  const tail = (pts) => d.limb(pts, [[1, c.leg]], big ? 2.4 : 2);
  const head = (at, dx = 0, dy = 0) => {
    const x = c.head[at][0] + dx, y = c.head[at][1] + dy; d.art(SPRITES[who + 'Head'], x, y);
    if (face || pose === 'nap') for (const [ex, ey] of c.eye) { const ink = big ? '#1f1418' : '#4a4456'; for (let i = 0; i < c.wide; i++) { d.px.set(`${x + ex + i},${y + ey}`, hex(big ? 'x' : 'w')); d.px.set(`${x + ex + i},${y + ey + 1}`, ink); } if (face === 'happy') d.px.set(`${x + ex},${y + ey}`, ink); }
  };
  // 腿短短粗粗的，远的两条颜色深一点
  const leg = (x, tx, ty, far) => d.limb([[x, my], [tx, ty - 0.5]], [[0.4, far ? dim(c.fur) : c.fur], [1, far ? dim(c.leg) : c.leg]], c.w);
  if (pose === 'walk' || pose === 'run') {
    const st = STRIDE[pose][who], bob = Math.abs(co) > 0.7 ? 1 : 0, paw = (x, o, far) => { const [dx, dy] = gait(k + o, st, pose === 'run' ? 3 : 2, pose === 'run' ? 0.4 : 0.55); leg(x, x + dx, dy, far); };
    tail(big ? [[b + 1, my - 4 + bob], [b + 5, my - 5 + bob], [b + 8, my - 8 + s], [b + 8, my - 11 + s]] : [[b + 1, my - 2 + bob], [b + 4, my - 4 + bob], [b + 5, my - 7 + s]]);
    paw(a + 2, 0.5, true); paw(b, 0.05, true); paw(a, 0); paw(b - 2, 0.55); block(c.body, my + 1 + bob); head('walk', 0, bob);
  } else if (pose === 'nap') {
    block(c.nap); head('nap', 0, 0);
  } else if (pose === 'held') { // 被拎起来会变得很长
    const L = big ? 12 : 7, r = big ? 3 : 2, y0 = big ? -19 : -14, x = 0; tail([[x + 1, y0 + L + 2], [x + 2 + s * 2, y0 + L + 6], [x + s * 4, y0 + L + 10]]);
    const hang = (px, py, qx, qy) => d.limb([[px, py], [qx, qy]], [[0.4, c.fur], [1, c.leg]], c.w); hang(x + 2, y0 + L, x + 3 + s, y0 + L + 5); hang(x - 2, y0 + L, x - 3 + s, y0 + L + 5);
    const out = []; for (let j = 0; j < L; j++) for (let i = -r; i <= r; i++) out.push([x + i + (s * j) / L, y0 + j + 3, i > r * 0.4 ? c.fur2 : c.fur]); d.put(out); hang(x - 2, y0 + 5, x - 4 - s, y0 + 9); hang(x + 2, y0 + 5, x + 4 - s, y0 + 9); d.art(SPRITES[who + 'Head'], x - (big ? 6 : 5), y0 - (big ? 6 : 5));
  } else if (pose === 'jump') {
    tail([[b + 1, my - 3], [b + 5, my - 4], [b + 8, my - 3]]); leg(b, b + 4, my + 4, true); leg(a + 2, a - 1, my + 4, true); leg(b - 2, b + 2, my + 5); leg(a, a - 4, my + 4); block(c.body, my + 1); head('walk', 0, 0);
  } else if (pose === 'stretch') { // 伸懒腰：前爪往前趴，屁股翘起来
    const [fx, top] = c.bow; tail(big ? [[b, my - 5], [b + 3, my - 8], [b + 3 + s, my - 12], [b + 1 + s, my - 14]] : [[b, my - 3], [b + 2, my - 6], [b + 1 + s, my - 8]]);
    leg(b, b + 1, 0, true); leg(b - 2, b - 1, 0); d.limb([[a + 2, -2], [fx, -0.5]], [[0.5, c.fur], [1, c.leg]], c.w);
    const out = [], x0 = a - 1, x1 = b + 1, deep = big ? 4.6 : 3; for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0), mid = -deep / 2 - 0.5 + (my - (big ? 1.5 : 1) + deep / 2 + 0.5) * u * u * (3 - 2 * u), h = deep * (x === x0 || x === x1 ? 0.35 : 0.55 + u * 0.1); for (let y = -h; y <= h; y += 0.5) out.push([x, mid + y, y > h * 0.5 ? c.fur2 : c.fur]); } d.put(out);
    head('bow', 0, 0);
  } else { // 坐着；groom 是抬爪子舔毛
    const lift = pose === 'groom', nod = lift ? 1 : k > 0.5 ? 1 : 0;
    tail(big ? [[7, -1], [11, -0.5], [14, -1 - Math.max(0, s)], [15, -2 - Math.max(0, s) * 1.5]] : [[4, -0.5], [7, -0.5 - Math.max(0, s) * 0.5], [9, -1 - Math.max(0, s)]]);
    block(c.sit); head('sit', 0, nod);
    if (lift) d.limb(big ? [[-4, -5], [-7, -7], [-5, -10 + s]] : [[-3, -3], [-5, -4], [-4, -6 + s]], [[0.4, c.fur], [1, c.leg]], big ? 2.4 : 2);
  }
  return d.done();
}
const CAT_FRAMES = { sit: 8, walk: 12, run: 8, nap: 2, held: 8, jump: 1, stretch: 4, groom: 6 };

/** 画一个角色。t 是走过的时间，单位是那个姿势的一圈 */
export function actor(ctx, who, pose, t, x, y, { flip = false, face = '', wear = '' } = {}) {
  const human = who === 'girl' || who === 'yaya', n = (human ? FRAMES : CAT_FRAMES)[pose] ?? 1, i = Math.floor((((t % 1) + 1) % 1) * n);
  if (human && 'FB'.includes(POSE[pose](0).view)) flip = false; // 正面和背面不镜像，挑染和发饰才不会换边
  const c = sheet(`${who}|${pose}|${i}|${face}|${wear}`, () => (human ? person(who, pose, i / n, face, wear) : cat(who, pose, i / n, face)));
  x = Math.round(x); y = Math.round(y);
  if (!flip) ctx.drawImage(c, x - OX, y - OY);
  else { ctx.save(); ctx.translate(x + OX, y - OY); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); }
}
