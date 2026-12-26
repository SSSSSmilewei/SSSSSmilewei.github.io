// 圍笑和婭婭的头，一格一格摆的字符画。x 往右、y 往下，原点在头顶正中，每行 13 格，第 7 格是 x=0。
// 头只有身体的一小半，脸上只留认得出是谁的东西：圍笑的圆眼镜和红蝴蝶结，婭婭的蝙蝠发夹和绕成环的束发。
// S 是朝左的四分之三侧脸。改样子直接改字符：h 头发  d 发丝线  l 亮光  b 暗处的头发  s 皮肤  p 耳朵里的粉

const TONE = {
  girl: { h: '#5f5254', d: '#463a40', l: '#94867f', b: '#4a3e44', p: '#b98c8e', rim: '#33262f' },
  yaya: { h: '#fbbcc3', d: '#e08c9c', l: '#ffe2e0', b: '#e999a8', p: '#fff0ee', rim: '#93506a' },
};
const SKIN = '#fff1e4', EDGE = '#94646c';
const EYE = { girl: { k: '#3f2c33', g: '#7d5a5c', a: '#d9932f', w: '#fffaf0' }, yaya: { k: '#6d2f45', a: '#b93a58', p: '#f0869a', w: '#ffffff' } };
const LIP = '#b4636a', SMILE = '#e2a196', BLUSH = '#ffc3b4', BAND = '#4a3f66';

const HEAD = {
  girl: {
    F: [
      '....hhhhhh...',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhhllhhhhhhhh',
      'hhlhhhdhhhhhh',
      'hhhhdshhhhdhh',
      'hhhdssshhhshh',
      'hhsssssssssdh',
      'hhsssssssssdh',
      'hhsssssssssdh',
      'hhsssssssssdh',
      'hhhsssssssdhh',
      '.h..sssss..h.'],
    S: [
      '....hhhhhh...',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhllhhhhhhhhh',
      'hlhhhdhhhhhhh',
      'hhhdshhhdhhhh',
      'hhdsshhhshhhh',
      'hssssssssdhhh',
      'hssssssssdhhh',
      '.ssssssssdhhh',
      '.sssssssshhhh',
      '.hssssssdhhhh',
      '...sssss.hh.h'],
    B: [
      '....hhhhhh...',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhhhhhhhhhhhh',
      'hhllhhhhhllhh',
      'hhhhlhhhlhhhh',
      'hhhhhhhhhhhhh',
      'hhhhhhhhhhhhh',
      'hhdhhhhhhhdhh',
      'hhdhhhdhhhdhh',
      'hhhdhhdhhdhhh',
      'hhhhhhhhhhhhh',
      '.hh.hhhhh.hh.'],
  },
  yaya: {
    F: [
      '....hhhhh....',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhhhhhhhhhhhh',
      'hhlllhhhhhhhh',
      'hhhhhhdhhhhhh',
      'hhshhsshhshhh',
      'hdsssssssssdh',
      'hdsssssssssdh',
      'hdsssssssssdh',
      'hdsssssssssdh',
      'hhdsssssssdhh',
      'hh..sssss..hh'],
    S: [
      '....hhhhh....',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhhhhhhhhhhhh',
      'hlllhhhhhhhhh',
      'hhhhhdhhhhhhh',
      'hshhsshhdhhhh',
      'hssssssssdhhh',
      'hssssssssdhhh',
      '.ssssssssdhhh',
      '.ssssssssdhhh',
      '.hssssssdhhhh',
      '...sssss.hhhh'],
    B: [
      '....hhhhh....',
      '..hhhhhhhhh..',
      '.hhhhhhhhhhh.',
      'hhhhhhhhhhhhh',
      'hhlllhhhlllhh',
      'hhhhhlllhhhhh',
      'hhhhhhhhhhhhh',
      'hhhhhhhhhhhhh',
      'hhdhhhhhhhdhh',
      'hhdhhhdhhhdhh',
      'hhdhhhdhhhdhh',
      'hhhdhhdhhdhhh',
      'hhhdhhhhhdhhh',
      '.hhhhhhhhhhh.',
      '..hh.hhh.hh..'],
  },
};
// 婭婭脑后到肩膀的头发，从第 10 行开始
const NAPE = {
  F: ['bbbbbbbbbbbbb', 'bbbbbbbbbbbbb', 'bbbbbbbbbbbbb', '.bbbbbbbbbbb.', '.bb.......bb.'],
  S: ['......bbbbbbb', '......bbbbbbb', '......bbbbbbb', '.......bbbbb.', '........bb.b.'],
};
// 婭婭一侧的束发：深色发饰绑着，垂下来绕成一个环，x 是环中间的空
const TIE = ['hhh...', '.hhhh.', '.hxxh.', '.hxxxh', '.hxxxh', '.hxxxh', '..hxhh', '...hh.'], WING = ['..w.w', 'w.www', '.www.'];

/** 往 d（rig.js 里的 Doll）上画。layer：'back' 是身体后面的头发，'front' 是头本身 */
export function drawHead(d, who, view, hx, hy, look, sway, layer) {
  const girl = who === 'girl', S = view === 'S', B = view === 'B', t = TONE[who], pal = { ...t, s: SKIN };
  const swing = (y) => sway * Math.max(0, (y - 9) / 6) * (S ? 1.2 : 0.8);
  /** 一块画：每格先画外圈的线，皮肤外面的线比头发浅 */
  const piece = (cells, edge) => {
    const own = new Map(cells.map(([x, y, c]) => [`${Math.round(x)},${y}`, c])), rim = new Map();
    for (const [k, c] of own) {
      const [x, y] = k.split(',').map(Number), skin = c === 's';
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${x + i},${y + j}`; if (!own.has(n) && !(skin && rim.has(n))) rim.set(n, edge ?? (skin ? EDGE : t.rim)); }
    }
    const at = (m) => [...m].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [x + hx, y + hy, c.length > 1 ? c : pal[c]]; });
    d.put([...at(rim), ...at(own)].filter((q) => q[2]), false);
  };
  const read = (rows, x0, y0, f = () => 0) => rows.flatMap((r, j) => [...r].flatMap((c, i) => (c === '.' ? [] : [[x0 + i + f(y0 + j), y0 + j, c]])));
  const stamp = (rows, x, y, colors) => d.put(read(rows, x + hx, y + hy).map(([a, b, c]) => [a, b, colors[c]]), false);

  if (layer === 'back') { if (!girl && !B) piece(read(NAPE[view], -6, 10, swing)); return; }

  // 猫耳朵，和头发一个颜色
  const L = ['h...', 'hh..', 'hph.', 'hhhh'].map((r) => (B ? r.replace('p', 'h') : r)), R = L.map((r) => [...r].reverse().join(''));
  piece(read(L, S ? -5 : -6, -2)); piece(read(R, 3, -2));
  piece(read(HEAD[who][view], -6, 0));
  if (B) { if (girl) bow(-1); else tie(-1); return; }

  // 五官：眼睛就是两小块颜色
  const e = EYE[who], shut = look === 'shut' || look === 'blink', happy = look === 'happy', y = girl ? 8 : 7;
  if (girl) { // 圆眼镜：两个圈，眼睛在圈里
    const c = { ...e, s: SKIN }, far = S ? -5 : -3, near = S ? -1 : 2, lens = shut ? ['ss', 'kk'] : happy ? ['kk', 'ss'] : ['wa', 'wa'];
    if (S) stamp(['gg', '.g', '.g', 'gg'].map((r) => '.' + r), far - 1, y - 1, c); else stamp(['.gg.', 'g..g', 'g..g', '.gg.'], far - 1, y - 1, c);
    stamp(['.gg.', 'g..g', 'g..g', '.gg.'], near - 1, y - 1, c); stamp(['g'], S ? -3 : 0, y, c);
    stamp(S ? lens.map((r) => r[1]) : lens, far, y, c); stamp(lens, near, y, c);
  } else {
    // 上面一道弯的睫毛，外眼角往下垂（画平了会显得凶），眼珠上深下浅，左上角一点高光；没有高光会显得在发愣
    const left = shut ? ['...', 'k..', '.kk'] : ['.kk', 'kwa', '.ap'], right = shut ? ['...', '..k', 'kk.'] : ['kk.', 'wak', 'ap.'], arc = ['.k.', 'k.k'];
    if (happy) { stamp(S ? ['k.', '.k'] : arc, S ? -5 : -4, y + 1, e); stamp(arc, S ? -1 : 2, y + 1, e); }
    else { stamp(S ? left.map((r) => r[2]) : left, S ? -5 : -4, y, e); stamp(right, S ? -1 : 2, y, e); }
    for (const x of S ? [2] : [-4, 4]) stamp(['c'], x, 10, { c: BLUSH });
  }
  if (look === 'oh') stamp(['m', 'm'], S ? -3 : 0, girl ? 11 : 10, { m: LIP }); else stamp(['mm'], S ? -4 : 0, 11, { m: happy ? LIP : SMILE });
  if (girl) bow(1); else { stamp(['w...w', 'wwwww', '.w.w.'], S ? 0 : 1, 2, { w: BAND }); tie(1); } // 刘海上的小蝙蝠

  function side(rows, s, x, y, colors, f, edge) { // 画在她的左边：正面和侧面在右，背面在左
    const w = rows[0].length, r = rows.map((q) => (s > 0 ? q : [...q].reverse().join('')));
    piece(read(r, s > 0 ? x : -x - w + 1, y, f).map(([a, b, c]) => [a, b, colors[c] ?? c]), edge);
  }
  function bow(s) { side(['..rr', 'rrrr', 'Rrr.', 'RRr.', 'rrrr', 'r..r'], s, 5, 2, { r: '#f0584f', R: '#b93444' }, undefined, '#7d2a3a'); }
  function tie(s) { side(TIE, s, 6, 6, {}, (q) => sway * 0.5 * Math.max(0, (q - 7) / 5)); side(WING, s, 6, 4, { w: BAND }, undefined, '#332a4a'); }
}
