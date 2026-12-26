// ヤツメ穴：全黑。方块按节拍换样子，地面的线一格格亮过去，偶尔头顶有一串灯。点哪里，八目鳗就游到哪里
import { hash, rand } from '../util.js';

const CY = 39, CELL = 8;

export default function hole(env) {
  const { rect } = env;
  let eels = [], waves = [];
  const cx = () => Math.round(env.W * (env.W < 220 ? 0.5 : 0.72));
  const ring = (c, x, y, h, t = 1) => { rect(c, x - h, y - h, h * 2, t); rect(c, x - h, y + h - t, h * 2, t); rect(c, x - h, y - h, t, h * 2); rect(c, x + h - t, y - h, t, h * 2); };
  const swim = (to) => eels.push({ x: cx(), y: CY, dx: to.x < cx() ? -1 : 1, to, t: 0 });

  function square(x, beat) {
    if (beat === 1) rect('#777777', x - 6, CY - 6, 12, 12);
    if (beat === 2 || beat === 3) for (const s of [-1, 1]) for (let y = -14; y < 14; y++) {
      const a = Math.abs(y + 0.5), thin = a < 10 || a > 12, fat = a < 6 || (a > 7 && a < 9) || (a > 10 && a < 11) || a > 13;
      if (thin) rect('#ffffff', x + s * (beat === 2 ? 14 : 12), CY + y); if (fat) rect('#ffffff', x + s * 10 - (s < 0 ? 0 : 1), CY + y, 2);
    }
    if (beat === 4 || beat === 5) { rect('#ffffff', x - 14, CY - 14, 28, 28); ring('#000000', x, CY, 11); ring('#000000', x, CY, 9); rect('#000000', x - 7, CY - 7, 14, 14); ring('#ffffff', x, CY, 8); }
    if (beat >= 6) { ring('#ffffff', x, CY, 14); ring('#ffffff', x, CY, 10); if (beat === 7) rect('#d8d8d8', x - 6, CY - 6, 12, 12); }
  }

  return {
    tone: () => 'dark',
    cast() { const { W } = env, x = cx(), small = W < 220, lo = small ? 12 : W * 0.2, hi = W - 14; return [{ who: 'girl', x: x - 19, y: 90, lo, hi }, { who: 'yaya', x: x + 20, y: 91, lo, hi, flip: true }, { who: 'xian', x: small ? 18 : x - 46, y: 92, lo, hi }, { who: 'wang', x: small ? W - 18 : x + 44, y: 92, lo, hi }, { who: 'cone', x: x - 42, y: 57, lo: 8, hi: W - 8 }]; },
    step() {
      for (const e of eels) { e.t++; e.x += e.dx * 1.2; const k = Math.min(1, Math.abs(e.x - cx()) / Math.max(10, Math.abs(e.to.x - cx()))); e.y = CY + (e.to.y - CY) * k + Math.sin(e.t / 6) * 3; }
      eels = eels.filter((e) => e.x > -40 && e.x < env.W + 40);
      for (const w of waves) w.s += 1.5;
      waves = waves.filter((w) => w.s < 26);
      if (env.every(190, 120)) swim({ x: rand(0, cx() - 50), y: rand(0, 56) });
    },
    click(x, y) { waves.push({ x, y, s: 2 }); swim({ x, y }); },
    draw() {
      const { W, H, TOP, tick } = env, x = cx();
      rect('#000000', 0, TOP, W, H - TOP);
      // 头顶的一串灯，隔一段时间亮着走一遍
      const run = tick % 160;
      if (run > 70) for (let i = 0; i < 11; i++) {
        const lx = x + (i - 5) * 10, ly = -11 + Math.round(Math.pow(Math.abs(i - 5), 1.35) * 2.4), on = Math.floor((run - 70) / 8) === i;
        rect(on ? '#dcdcdc' : '#1d1d1d', lx - 5, ly, 10, 2); if (on) { rect('#ffffff', lx - 7, ly - 2, 14); rect('#ffffff', lx - 7, ly + 3, 14); rect('#ffffff', lx - 7, ly - 2, 1, 6); rect('#ffffff', lx + 6, ly - 2, 1, 6); }
      }
      square(x, Math.floor(tick / 6) % 8);
      // 地面：长短不一的线，亮的那一格从左走到右
      const cols = Math.ceil(W / CELL), now = Math.floor(tick / 2) % (cols + 6);
      for (let r = 0; r < 8; r++) for (let c = 0; c < cols; c++) {
        const half = Math.floor(c / 2), here = r % 3 === 1 || hash(half * 13 + r * 71) > 0.52;
        if (here) rect(c === now || c === now - 1 ? '#ffffff' : '#1f1f1f', c * CELL, 65 + r * 2 + (r > 4 ? 1 : 0), CELL);
      }
      for (let i = 0; i < 24; i++) rect(i % 5 ? '#4a4245' : '#6a5f62', x + 45 - i * 0.12, 34 + i, 1 + (i < 20 ? 0 : 1));
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.abs(i) + Math.abs(j); if (d <= 6) rect(d === 6 ? '#5a4413' : d === 5 ? '#d9b23c' : (i + j) & 1 ? '#c39a2c' : '#b38a24', x + 45 + i, 29 + j); }
      rect('#3a2210', x + 44, 25, 2, 5); rect('#3a2210', x + 44, 32, 2, 1);
      for (const w of waves) ring('#ffffff', w.x, w.y, Math.round(w.s));
    },
    front() {
      for (const e of eels) env.paint('lamprey', e.x + e.dx * 1.2 * env.a - 15, e.y - 4, { flip: e.dx > 0 });
    },
  };
}
