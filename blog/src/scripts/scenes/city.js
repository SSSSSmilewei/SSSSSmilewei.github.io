// 没有朝霞也没有晚霞：天桥外面那栋楼是个音乐盒，亮着的窗就是音符
import { hash, tone } from '../stage.js';

const COLS = 8, ROWS = 5, KEY = 'city-lights';
const SCALE = [880, 784, 659, 587, 523]; // 从上到下
const BASS = [[175, 262, 330], [196, 247, 294], [165, 247, 294], [220, 262, 330]];
const START = ['0000100000', '1000001', '00100010', '01000100', '10010000'];

export default function city(env) {
  const { rect, paint } = env;
  let playing = false, beat = -1, touched = false;
  let on = START.map((r) => Array.from({ length: COLS }, (_, i) => r[i] === '1'));
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s) && s.length === ROWS) on = on.map((r, y) => r.map((_, x) => !!s[y]?.[x])); } catch { /* 用默认的灯 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(on.map((r) => r.map(Number)))); } catch { /* 存不了也能玩 */ } };

  const tower = () => ({ x: Math.round(env.W * (env.W < 220 ? 0.5 : 0.66)) - 37, y: 12 });

  function skyline() {
    const W = env.W;
    ['#070d24', '#0b1436', '#131d52', '#25307a'].forEach((c, i) => rect(c, 0, [0, 12, 22, 30][i], W, 90));
    for (let x = 0; x < W; x += 2) rect('#5a63c8', x + (hash(x) > 0.5 ? 1 : 0), 33 + hash(x + 2) * 3, hash(x + 1) > 0.5 ? 2 : 1);
    for (let i = 0, x = -4; x < W; i++) {
      const w = 7 + Math.floor(hash(i + 3) * 10), h = 14 + Math.floor(hash(i + 40) * 26);
      rect(i % 2 ? '#0c1433' : '#101a42', x, 68 - h, w, h);
      for (let y = 70 - h; y < 64; y += 3) for (let k = 1; k < w - 1; k += 2) {
        const r = hash(i * 57 + y * 11 + k);
        if (r > 0.72 && (Math.floor(r * 1000) + (env.tick >> 4)) % 23) rect(r > 0.93 ? '#ffd97a' : r > 0.84 ? '#c5d0ff' : '#6b7ae0', x + k, y);
      }
      x += w;
    }
  }

  return {
    tone: () => 'dark',
    rate: 60,
    label: () => (playing ? 'stop' : 'play'),
    get extra() {
      return [
        { label: 'random', run() { on = on.map((r, y) => r.map((_, x) => hash(Date.now() % 9973 + y * 31 + x) > 0.78)); touched = true; save(); } },
        { label: 'dark', run() { on = on.map((r) => r.map(() => false)); touched = true; save(); } },
      ];
    },
    busy: () => playing,
    leave() { playing = false; },
    act() { playing = !playing; beat = -1; env.tick = 0; env.say(playing ? 'cityPlay' : 'cityStop'); },
    click(px, py) {
      const { x, y } = tower(), c = Math.floor((px - x - 2) / 9), r = Math.floor((py - y - 2) / 8);
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
      on[r][c] = !on[r][c]; touched = true; save();
      if (on[r][c]) env.beep(SCALE[r], 0.2, { type: 'triangle', vol: 0.1 });
    },
    step() {
      if (!playing || env.tick % 4) return;
      beat = (beat + 1) % (COLS * 4);
      // 按了“播放”就是想听，所以这里不看静音开关
      const col = beat % COLS;
      on.forEach((r, y) => r[col] && tone(SCALE[y], 0.35, { type: 'triangle', vol: 0.1 }));
      if (col === 0 || col === 5) BASS[beat >> 3].forEach((f) => tone(f, 0.55, { type: 'triangle', vol: 0.05 }));
      if (col % 4 === 2) tone(BASS[beat >> 3][0] / 2, 0.1, { vol: 0.03 });
      if (beat === COLS * 4 - 1 && touched && on.flat().some(Boolean)) { touched = false; env.win('bulb'); }
    },
    draw() {
      const { x, y } = tower(), W = env.W, col = beat % COLS;
      skyline();
      rect('#3946a8', x - 2, y - 2, 78, 60); rect('#0a1030', x, y, 74, 58);
      rect('#3946a8', x + 34, y - 9, 6, 7); rect(env.tick % 20 < 10 ? '#ff6b81' : '#5a2a44', x + 36, y - 11, 2, 2);
      // 楼顶四盏灯轮流亮，对应四个和弦
      for (let i = 0; i < 4; i++) rect(playing && beat >> 3 === i ? '#fff1a8' : '#3946a8', x + 6 + i * (i > 1 ? 18 : 8), y - 5, 3, 3);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const hot = playing && c === col, wx = x + 2 + c * 9, wy = y + 2 + r * 8;
        rect(on[r][c] ? (hot ? '#ffffff' : '#ffd97a') : hot ? '#3f56b8' : '#1c2660', wx, wy, 7, 6);
        if (on[r][c] && !hot) rect('#fff1a8', wx + 1, wy + 1, 3, 2);
      }
      // 天桥
      rect('#33415f', 0, 68, W, 28); rect('#44557a', 0, 68, W, 2);
      for (let i = 0; i < W; i += 5) rect(hash(i) > 0.5 ? '#3b4a6b' : '#2c3853', i, 73 + hash(i + 3) * 18, 4);
      for (const ry of [52, 58, 63]) rect('#05081a', 0, ry, W, 2);
      for (let i = 6; i < W; i += 26) { rect('#05081a', i, 50, 3, 19); }
      const hop = playing && beat % 2 === 0 ? 1 : 0;
      env.girl(x - 17 < 2 ? 6 : x - 26, 54 - hop, { flip: true });
      paint('cat', x + 80 > W - 16 ? W - 20 : x + 80, 73 - (playing && !hop ? 1 : 0));
    },
  };
}
