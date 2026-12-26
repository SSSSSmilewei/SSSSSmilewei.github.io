// 圍笑和婭婭的头，照着原图一格一格摆的字符画。x 往右、y 往下，原点在头顶正中，每行 23 格，第 12 格是 x=0。
// S 是朝左的四分之三侧脸。改样子直接改字符：
// h 头发  d 发丝线  l 亮光  b 暗处的头发  s 皮肤  o 耳朵的线  p 耳朵里的粉

const TONE = {
  girl: { h: '#6b6361', d: '#4d4346', l: '#aaa19a', b: '#574e4f', rim: '#42343a' },
  yaya: { h: '#ffdcd8', d: '#e9a5ac', l: '#fff4ee', b: '#fcc2c8', rim: '#ad6a77' },
};
const FACE = { s: '#fff8ef', o: '#a3737a', p: '#ffd6d6', rim: '#94646c' };
const EYE = {
  girl: { k: '#553940', a: '#b98a4e', i: '#dcb673', j: '#f3dca6', w: '#ffffff' },
  yaya: { k: '#7d4453', a: '#e0656f', i: '#f58d88', j: '#ffc0a6', w: '#ffffff' },
};
const LIP = '#a3616c', GLASS = '#a5868a', BAND = '#5d5272';

const HEAD = {
  girl: {
    F: [
      '.......hhhhhhhh........',
      '.....hhhhdhhhhhhh......',
      '...hhhhhdhhhhhhhhhhh...',
      '..hhhhhdhhhhhhhhhhhhh..',
      '..hhllhdhhhhhhhhhhhhh..',
      '.hhhllldhhllhllhhhhhhh.',
      '.hhhhhdsllllllllhhdhhh.',
      '.hhhhdsshhhhhhhhhhdhhh.',
      '.hhhdssssdhhhhhhhhhdhh.',
      '.hhhdsssssdhhhhhhhhdhh.',
      '.hhhdsssssssssdhhhsdhh.',
      '.hhhdssssssssssssssoooh',
      '.hhhdssssssssssssssospo',
      'hhhhdssssssssssssssospo',
      '.hhhdssssssssssssssoohh',
      '..hhhsssssssssssssdhhh.',
      '.hhhhdsssssssssssdhhhhh',
      '..h.hh.sssssssss.hh.hh.',
      '.h..h....sssss....h..h.'],
    S: [
      '........hhhhhhhhh......',
      '.....hhdhhhhhhhhhhh....',
      '...hhhdhhhhhhhhhhhhhh..',
      '..hhhdhhhhhhhhhhhhhhh..',
      '..hlhdhhhhhhhhhhhhhhhh.',
      '.hhlldhhllhllhhhhhhhhh.',
      '.hhhhdlllllllhhhdhhhhhh',
      '.hhhdshhhhhhhhhhhdhhhhh',
      'hhhhdssdhhhhhhhhhhdhhhh',
      'hhhdsssdhhdhhhhhhhdhhhh',
      '.hhdssssdhsdhhhhhhdhhhh',
      '.hhdsssssdssdhhhssooohh',
      '.hhdssssssssssssssospoh',
      'hhhdssssssssssssssospoh',
      '.hhdssssssssssssssoohhh',
      '.hhdsssssssssssssdhhhh.',
      'hh.hsssssssssssssdhhhhh',
      '.h...sssssssssss.hh.hhh',
      '......sssssss.....h..h.'],
    B: [
      '.......hhhhhhhhh.......',
      '.....hhhhhhhhhhhhh.....',
      '...hhhhhhhhhhhhhhhhh...',
      '..hhhhhhhhhhhhhhhhhhh..',
      '..hhhhhhhhhhhhhhhhhhh..',
      '.hhhhllhhhhhhhhhhllhhh.',
      '.hhhhhlllhhlllhlllhhhh.',
      '.hhhhhhhhllhhhlhhhhhhh.',
      '.hhhhhhhhhhhhhhhhhhhhh.',
      '.hhhhdhhhhhhhhhhhdhhhh.',
      '.hhhhdhhhhdhhhhhhdhhhh.',
      '.hhhdhhhhhdhhhdhhhdhhh.',
      '.hhhdhhhhdhhhhdhhhdhhh.',
      '.hhhdhhhhdhhhhhdhhdhhhh',
      'hhhhdhhhdhhhhhhdhhdhhh.',
      '..hhhdhhdhhhhhhdhdhhhh.',
      '.hhhhdhhhdhhhhdhhdhhh..',
      '.hh.hhhhhdhhhhdhhhh.hh.',
      '.h...hh.hhhhhhh.hh...h.'],
  },
  yaya: {
    F: [
      '.......hhhhhhhhh.......',
      '.....hhhhhhhdhhhhh.....',
      '...hhhhhhhhhhdhhhhhh...',
      '..hhhhhhhhhhhhdhhhhhh..',
      '..hhhlllllllhhhdhlhhh..',
      '.hhhlllhhhlllllhhllhhh.',
      '.hhhhhhhhhhhhhhhhhhhhh.',
      '.hhhhdhhhhhhhhhhhhdhhh.',
      '.hhhdhhhdhhhhhhdhhhdhh.',
      '.hhhdhhdshhhhhdsdhhdhh.',
      '.hhdhhdssdhhhdsssdhhdh.',
      '.hhdhdssssdhdsssssdhdh.',
      '.hhdhdsssssdssssssdhdh.',
      '.hhdhdssssssssssssdhdh.',
      '.hhdhdssssssssssssdhdh.',
      '.hhhdhdssssssssssdhdhh.',
      '.hhhdhhdsssssssssdhdhh.',
      '..hhhdhhsssssssshhdhhh.',
      '..hh..dh.sssss..hd.hh..'],
    S: [
      '........hhhhhhhhh......',
      '.....hhhhdhhhhhhhhh....',
      '...hhhhhdhhhhhhhhhhhh..',
      '..hhhhhdhhhhhhhhhhhhh..',
      '..hhlhdhlllllllhhhhhhh.',
      '.hhhlldlllhhhllllhhhhh.',
      '.hhhhdhhhhhhhhhhhdhhhhh',
      '.hhhdshhhhhhhhhhhhdhhhh',
      'hhhdssshhhhhhdhhhhhdhhh',
      'hhhdsssdhhhhdsdhhhhdhhh',
      'hhdsssssdhhdsssdhhhdhhh',
      'hhdssssssdhdssssdhhdhhh',
      '.hdsssssssdsssssdhhdhhh',
      '.hdssssssssssssssdhdhhh',
      '.hdssssssssssssssdhdhhh',
      '.hhdsssssssssssssdhdhh.',
      '.hhhssssssssssssdhhdhh.',
      '..hh.ssssssssssdhhdhhh.',
      '.......sssssss.dh.dhh..'],
    B: [
      '.......hhhhhhhhh.......',
      '.....hhhhhhhhhhhhh.....',
      '...hhhhhhhhhhhhhhhhh...',
      '..hhhhhhhhhhhhhhhhhhh..',
      '..hhhhhhhhhhhhhhhhhhh..',
      '.hhhllllhhhhhhhllllhhh.',
      '.hhhhhhllllllllllhhhhh.',
      '.hhhhhhhhhhhhhhhhhhhhh.',
      '.hhhhhhhhhhhhhhhhhhhhh.',
      '.hhhhhhhhhhhhhhhhhhhhh.',
      '.hhhhdhhhhhhhhhhhdhhhh.',
      '.hhhhdhhhdhhhhdhhdhhhh.',
      '.hhhdhhhhdhhhhdhhhdhhh.',
      '.hhhdhhhhdhhhhdhhhdhhh.',
      '.hhhdhhhhdhhhhhdhhdhhh.',
      '.hhhdhhhdhhhhhhdhhdhhh.',
      '.hhhhdhhdhhhhhhdhhdhhh.',
      '..hhhdhhhdhhhhdhhdhhhh.',
      '..hhhdhhhdhhhhdhhdhhh..',
      '..hh.hhhhdhhhdhhhh.hh..',
      '..h...hhhhdhhdhhh...h..',
      '.......hh.hhh.hh.......'],
  },
};
// 婭婭脑后到肩膀的头发，从第 15 行开始
const NAPE = {
  F: ['..bbbbbbbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbbbbbbb..', '..bbbdbbbbbbbbbbbdbbb..', '..bbbdbbbbbbbbbbbdbb...', '...bb.bbbbbbbbbbb.bb...', '...b...bb.....bb...b...'],
  S: ['..........bbbbbbbbbbb..', '..........bbbbbbbbbbb..', '..........bbbbbdbbbbb..', '..........bbbbbdbbbbb..', '...........bbbbdbbbbb..', '...........bbbbbdbb.bb.', '............bb.bbb...b.'],
};
// 婭婭一侧的束发：深色的翅膀发饰，炸开的短发尾，一缕细发垂下来绕成长长的环，再回到绑着的地方。x 从 11 开始，y 从 11 开始
const WING = ['.....w', '..w.ww', '..wwww', '.wwww.', '.ww...'];
const TIE = ['.hhhhh.', '.hhhhhh', '.hhhhh.', '.h.hhhh', '.h..hh.', '.h...hh', '.h....h', '.h....h', '.h....h', '.h....h', '.hh..hh', '..hhhh.'];

/** 往 d（rig.js 里的 Doll）上画。layer：'back' 是身体后面的头发，'front' 是头本身 */
export function drawHead(d, who, view, hx, hy, look, sway, layer) {
  const girl = who === 'girl', S = view === 'S', B = view === 'B', t = TONE[who], pal = { ...FACE, ...t, rim: t.rim };
  const swing = (y) => sway * Math.max(0, (y - 15) / 12) ** 1.6 * (S ? 1.8 : 1);
  /** 一块画：每格先画外圈的线，皮肤外面的线比头发浅 */
  const piece = (cells, edge) => {
    const own = new Map(cells.map(([x, y, c]) => [`${Math.round(x)},${y}`, c])), rim = new Map();
    for (const [k, c] of own) {
      const [x, y] = k.split(',').map(Number), skin = 'sop'.includes(c);
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${x + i},${y + j}`; if (!own.has(n) && !(skin && rim.has(n))) rim.set(n, edge ?? (skin ? FACE.rim : t.rim)); }
    }
    const at = (m) => [...m].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [x + hx, y + hy, c.length > 1 ? c : pal[c]]; });
    d.put([...at(rim), ...at(own)], false);
  };
  const read = (rows, x0, y0, f = () => 0) => rows.flatMap((r, j) => [...r].flatMap((c, i) => (c === '.' ? [] : [[x0 + i + f(y0 + j), y0 + j, c]])));
  const stamp = (rows, x, y, colors) => d.put(read(rows, x + hx, y + hy).map(([a, b, c]) => [a, b, colors[c]]), false);

  if (layer === 'back') { if (!girl && !B) piece(read(NAPE[view], -11, 15, swing)); return; }

  // 猫耳朵，和头发一个颜色
  const ear = (rows, x) => piece(read(rows, x, -2));
  const inner = B ? 'h' : girl ? '#c9a3a3' : '#ffc3c3', tip = (r) => r.map((q) => q.replace(/p/g, B ? 'h' : 'p'));
  pal.p = B ? t.h : inner;
  const L = tip(['h....', 'hhh..', 'hpph.', 'hhhhh', '.hhhh']), R = L.map((r) => [...r].reverse().join(''));
  ear(L, S ? -8 : -9); ear(R, 5);
  pal.p = FACE.p;

  if (girl) piece([[0, -1, 'h'], [0, -2, 'h'], [1, -2, 'h'], [2, -3, 'h'], [3, -3, 'h']]); // 呆毛
  piece(read(HEAD[who][view], -11, 0));
  if (B) { if (girl) bow(-1); else tie(-1); return; }

  // 五官
  // 眼睛是竖着的椭圆，睫毛弯弯地盖在上面，眼尾垂一格
  const e = EYE[who], far = S ? -7 : -5, near = S ? 0 : 3, y = 9, turn = (r, s) => (s < 0 ? r : r.map((q) => [...q].reverse().join('')));
  if (girl) { // 细细的圆框滑下来一点，眼睛从上沿露出来
    const g = { g: GLASS, i: '#c9aba8' }, r = ['g......', 'g......', 'g.....g', '.g...g.', '..ggg..'], q = turn(r, 1);
    stamp(S ? ['g.....', 'g.....', 'g....g', '.g..g.', '..gg..'] : r, S ? -9 : -7, 10, g); stamp(q, S ? -2 : 1, 10, g); stamp(['iii'], S ? -4 : -1, 11, g);
  }
  const eye = (x, side, narrow) => {
    if (look === 'shut' || look === 'blink') return stamp(narrow ? ['k.', '.k'] : ['k..k', '.kk.'], side < 0 && !narrow ? x - 1 : x, y + 2, e);
    if (look === 'happy') return stamp(narrow ? ['.k', 'k.'] : ['.kk.', 'k..k'], side < 0 && !narrow ? x - 1 : x, y + 2, e);
    stamp(turn(narrow ? ['.kk', 'k..'] : ['.kkk', 'k...'], side), side < 0 ? x - 1 : x, y, e);
    stamp(narrow ? ['wa', 'aa', 'ii', 'jj'] : ['waa', 'aaa', 'iia', 'jji'], x, y + 1, e);
  };
  eye(far, -1, S); eye(near, 1, false);
  const mx = S ? -4 : 0;
  if (look === 'oh') stamp(['mm', 'mm'], mx, 16, { m: LIP }); else stamp(['n...n', '.mmm.'], mx - 2, 15, { m: LIP, n: '#cf9a9c' });
  if (girl) { stamp(['.r', 'r.'], S ? 4 : 5, 15, { r: '#f0b9b0' }); bow(1); } // 脸颊上淡淡一道抓痕
  else {
    const c = { c: '#ffd6bb' }; stamp(['cc'], S ? -8 : -7, 15, c); stamp(['cc'], S ? 3 : 6, 15, c);
    stamp(['w.....w', 'ww.w.ww', 'wwwwwww', '.w.w.w.'], S ? 1 : 2, 3, { w: BAND }); tie(1); // 刘海上的小蝙蝠
  }

  function side(rows, s, x, y, colors, f, edge) { // 画在她的左边：正面和侧面在右，背面在左
    const w = rows[0].length, r = rows.map((q) => (s > 0 ? q : [...q].reverse().join('')));
    piece(read(r, s > 0 ? x : -x - w + 1, y, f).map(([a, b, c]) => [a, b, colors[c] ?? c]), edge);
  }
  function bow(s) { side(['..rrr', '.rrrr', 'Rrrr.', 'RRr..', 'rrrr.', 'rr.rr'], s, 9, 3, { r: '#ee7468', R: '#c9504f' }, undefined, '#8a3a42'); }
  function tie(s) { side(TIE, s, 11, 11, {}, (q) => sway * 0.5 * Math.max(0, (q - 13) / 8)); side(WING, s, 11, 6, { w: BAND }, undefined, '#453c58'); }
}
