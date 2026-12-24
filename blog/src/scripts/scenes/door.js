// 草地上的黑门：你不想知道里面有什么吗？六种，看全了才算完
import { PAL } from '../sprites.js';
import { hash } from '../stage.js';

const KINDS = ['eyes', 'pudding', 'again', 'cats', 'sea', 'none'];
const DW = 28, DH = 38, GROUND = 72;

export default function door(env) {
  const { rect, paint, ctx, blob } = env;
  let t = 0, kind = null, seen;
  try { seen = JSON.parse(localStorage.getItem('door')) ?? []; } catch { seen = []; }
  if (!Array.isArray(seen)) seen = [];
  const dx = () => Math.round(env.W * (env.W < 220 ? 0.62 : 0.74)) - DW / 2;
  const WALK = 26, INSIDE = 60, DONE = 190;

  function reveal() {
    const fresh = !seen.includes(kind);
    if (fresh) { seen.push(kind); try { localStorage.setItem('door', JSON.stringify(seen)); } catch { /* 存不了也能看 */ } }
    env.beep({ eyes: 90, pudding: 660, again: 330, cats: 880, sea: 220, none: 60 }[kind], 0.5, { type: 'triangle', vol: 0.12 });
    env.say(`door_${kind}`, { n: seen.length, all: KINDS.length });
    if (fresh && seen.length === KINDS.length) env.win('square');
  }

  /** 门和草地；门里面还能再画一遍，所以按比例来 */
  function meadow(W, x, y, w, h, deep) {
    const c = { day: ['#3f6fb0', '#6d95cc', '#a9c4e4', '#7fbf4f', '#5a9a3c'], dusk: ['#6a5a9c', '#b27fae', '#f3bfb0', '#9aa84e', '#6f8440'], night: ['#0b1a38', '#132a54', '#1f4174', '#2f6650', '#214a40'] }[env.phase];
    rect(c[0], x, y, w, h); rect(c[1], x, y + h * 0.35, w, h); rect(c[2], x, y + h * 0.62, w, h);
    const s = h / 96, cx = x + w * (deep || W < 220 ? 0.62 : 0.74), cloud = env.phase === 'night' ? ['#3a5580', '#5c79a8', '#7f9cc8'] : env.phase === 'dusk' ? ['#d59ab8', '#ffc9d2', '#fff0ea'] : ['#b9c8dc', '#e6eef8', '#ffffff'];
    for (const [k, col] of cloud.entries()) for (const [bx, by, r] of [[0, 20, 16], [-17, 34, 14], [16, 32, 15], [-6, 44, 20], [22, 50, 17], [-28, 56, 12], [36, 60, 12], [0, 62, 24]]) blob(col, Math.round(cx + (bx - k * 2) * s + Math.sin(env.tick / 60) * s), Math.round(y + (by - k * 2) * s), Math.max(1, Math.round((r - k * 4) * s)));
    for (let i = 0; i < w; i++) { const top = y + (GROUND - 4 + Math.sin((i / w) * Math.PI) * -4 + 3) * s; rect(c[3], x + i, top, 1, y + h - top); const low = y + (84 + Math.sin(i / 23 / s) * 3) * s; rect(c[4], x + i, low, 1, y + h - low); }
    if (!deep) for (let i = 0; i < w / 4; i++) rect(i % 2 ? c[3] : c[4], hash(i) * w, 76 + hash(i + 8) * 18, 1, 2);
    return { x: cx - (DW / 2) * s, y: y + (GROUND - DH) * s, w: DW * s, h: DH * s };
  }

  function inside(b) {
    rect('#ffffff', b.x - 1, b.y - 1, b.w + 2, b.h + 1); rect('#000000', b.x, b.y, b.w, b.h);
    if (!kind || t < INSIDE - 24) return;
    const k = t - INSIDE;
    ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
    if (k >= 0 && kind === 'again') { let r = { x: b.x, y: b.y, w: b.w, h: b.h }; for (let i = 0; i < 3 && r.w > 3; i++) { const o = r; ctx.beginPath(); ctx.rect(Math.round(o.x), Math.round(o.y), Math.round(o.w), Math.round(o.h)); ctx.clip(); r = meadow(0, Math.round(o.x), Math.round(o.y), Math.round(o.w), Math.round(o.h), true); rect('#fff', r.x - 1, r.y - 1, r.w + 2, r.h + 1); rect('#000', r.x, r.y, r.w, r.h); } }
    else if (k >= 0 && kind === 'sea') { rect('#2c5a8f', b.x, b.y, b.w, b.h); rect('#6eaad6', b.x, b.y, b.w, 8); for (let i = 0; i < 6; i++) rect('#a6d8f7', b.x + ((hash(i) * 28 + env.tick / 3) % 28), b.y + 6 + hash(i + 4) * 30, 4); }
    // 先睁开眼睛，再决定里面是什么
    else if (k < 0 || kind === 'eyes') { const open = Math.min(5, Math.max(1, k + 24)), wide = env.tick % 50 < 2 ? 1 : open; for (const ex of [6, 16]) { rect('#fff', b.x + ex, b.y + 14 - wide / 2, 7, wide + 2); if (wide > 2) rect('#000', b.x + ex + 2 + (k > 40 ? 1 : 0), b.y + 14 - wide / 2 + 1, 3, wide); } }
    ctx.restore();
  }

  return {
    tone: () => 'dark',
    rate: 50,
    label: () => (t ? 'back' : 'look'),
    busy: () => t > 0,
    act() {
      if (t) { t = 0; kind = null; env.say('door'); return; }
      const left = KINDS.filter((k) => !seen.includes(k)), from = left.length ? left : KINDS;
      kind = from[Math.floor(Math.random() * from.length)]; t = 1; env.say('doorGo');
    },
    click(x, y) { if (!t && x > dx() - 4 && x < dx() + DW + 4 && y > 28) this.act(); },
    step() {
      if (!t) return;
      if (++t === INSIDE) reveal();
      if (t > DONE) { t = 0; env.refresh(); }
    },
    draw() {
      const b = meadow(env.W, 0, 0, env.W, env.H, false); b.x = dx(); b.y = GROUND - DH; b.w = DW; b.h = DH;
      const start = b.x - (env.W < 220 ? 46 : 64), k = t - INSIDE;
      const going = Math.min(1, t / WALK), back = Math.min(1, Math.max(0, (k - 20) / 30));
      inside(b);
      if (k >= 0) {
        if (kind === 'pudding') paint('pudding', b.x + 9 - Math.min(26, k * 0.7), GROUND - 4 - Math.abs(Math.sin(k / 5)) * Math.max(0, 8 - k / 5));
        if (kind === 'cats') for (let i = 0; i < 5; i++) { const go = Math.min(1, Math.max(0, (k - i * 9) / 50)); if (go > 0) paint('cat', b.x + 8 + (i % 2 ? -1 : 1) * go * (18 + i * 9), 62 + go * (i * 4)); }
        if (kind === 'sea') for (let i = 0; i < 6; i++) { const f = k - i * 10; if (f > 0) paint('sardine', b.x + 8 - f * 1.3, 48 + (i % 3) * 7 + Math.sin(f / 5) * 3); }
      }
      // 走进去就看不见了，过一会儿再出来
      if (t < WALK || k > 20) {
        const x = k > 20 ? b.x + 4 - back * (b.x + 4 - start) : start + going * (b.x + 4 - start);
        env.girl(x, 50 - ((t > 0 && t < WALK) || (back > 0 && back < 1) ? env.tick % 4 > 1 : 0), { flip: k <= 20 });
      }
      if (!t && env.W >= 220) paint('cat', start - 24, 72);
      for (let i = 0; i < KINDS.length; i++) { rect(PAL.w, env.W - 10 - i * 8, 4, 6, 8); rect(seen.includes(KINDS[i]) ? PAL.y : '#000', env.W - 9 - i * 8, 5, 4, 7); }
    },
  };
}
