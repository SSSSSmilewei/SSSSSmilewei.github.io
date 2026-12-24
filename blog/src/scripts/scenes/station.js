// 如月车站：扭曲的站台，读不出来的站名。只能上名字正常的车
import { PAL } from '../sprites.js';
import { hash } from '../stage.js';

const GOOD = ['希望', '圍笑', '山貓', '水色', '早安'];
const NEAR = ['絶望', '圍哭', '山描', '氷色', '旱安'];
const JUNK = ['縺阪', '繧峨', '縺弱', '譁蟄', '鬧縺', '如月'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export default function station(env) {
  const { rect, paint, text } = env;
  let playing = false, score = 0, rode = 0, won = false, lost = 0, train = null, warp = 0, gap = 0, aboard = false;
  document.fonts.load("12px 'Mizu Pixel'", [...GOOD, ...NEAR, ...JUNK].join('')).catch(() => {});

  const wave = (x) => Math.sin(x / 17 + env.tick / 40) * (2.5 + warp * 0.35) + Math.sin(x / 41 - env.tick / 55) * (2 + warp * 0.3);
  const stopX = () => Math.round(env.W * (env.W < 220 ? 0.5 : 0.62)) - 48;

  function call() {
    const good = Math.random() < 0.5;
    const name = good ? pick(GOOD) : score >= 3 && Math.random() < 0.6 ? pick(NEAR) : pick(JUNK);
    train = { x: -110, good, name, wait: Math.max(12, 58 - score * 2), state: 'in' };
    env.beep(740, 0.12); setTimeout(() => env.beep(587, 0.2), 140);
  }
  function over(kind) {
    playing = false;
    env.say(kind, { n: score });
    env.refresh();
  }

  // 光站着不上车拿不到车票
  function prize() { if (!won && score >= 5 && rode >= 2) { won = true; env.win('ticket'); } }

  function drawTrain() {
    if (!train) return;
    const x = Math.round(train.x), y = 27 + Math.round(wave(x + 48) * 0.3);
    rect('#0a1230', x - 2, y - 2, 100, 32); rect('#4f77c8', x, y, 96, 28); rect('#86a8ea', x, y, 96, 2); rect('#dfe9ff', x, y + 19, 96, 3);
    for (const wx of [4, 18, 68, 82]) { rect('#fff1a8', x + wx, y + 5, 10, 10); rect('#ffe08a', x + wx, y + 11, 10, 4); }
    rect('#0a1230', x + 33, y + 3, 30, 15);
    text(train.name, x + 36, y + 4, train.good || playing ? '#ffc94d' : '#ff6b81');
    rect('#0a1230', x + 8, y + 28, 14, 4); rect('#0a1230', x + 74, y + 28, 14, 4);
    if (aboard) { rect(PAL.h, x + 20, y + 6, 6, 4); rect(PAL.s, x + 21, y + 9, 4, 4); }
  }

  return {
    tone: () => 'dark',
    rate: 50,
    label: () => (playing ? 'board' : 'start'),
    busy: () => playing || warp > 0 || !!train,
    act() {
      if (!playing) { playing = true; score = rode = lost = warp = 0; won = false; train = null; aboard = false; gap = 14; env.say('stGo'); return; }
      if (train?.state !== 'stop') { env.say('stWait'); return; }
      train.state = 'out'; aboard = true;
      if (train.good) { score++; rode++; env.beep(1047, 0.15); env.say('stGood', { n: score, name: train.name }); prize(); }
      else { warp = 60; env.beep(70, 0.8, { type: 'sawtooth' }); over('stBad'); }
    },
    click() { if (playing && train?.state === 'stop') this.act(); },
    step() {
      if (warp && !playing && !train) warp = Math.max(0, warp - 1);
      if (playing && !train && --gap <= 0) call();
      if (!train) return;
      if (train.state === 'in') { const d = stopX() - train.x; train.x += Math.max(1, d / 6); if (d <= 1) { train.x = stopX(); train.state = 'stop'; } }
      else if (train.state === 'stop') { if (--train.wait <= 0) {
        train.state = 'out';
        if (train.good) { lost++; if (lost >= 2) over('stLast'); else env.say('stMissed', { name: train.name }); } else { score++; env.beep(880, 0.08); env.say('stPassed', { n: score }); prize(); }
      } } else { train.v = (train.v ?? 1) * 1.18; train.x += train.v; if (train.x > env.W + 10) { train = null; aboard = false; gap = 12; } }
    },
    draw() {
      const W = env.W;
      ['#050817', '#090f2a', '#0f1840', '#16235a'].forEach((c, i) => rect(c, 0, i * 13, W, 60));
      for (let i = 0; i < W / 8; i++) rect(hash(i + 7) > 0.7 ? '#7fd4ff' : '#3f56b8', hash(i) * W, 34 + hash(i + 5) * 16, 1 + (i % 2));
      for (let x = 0; x < W; x++) { const t = 40 - Math.abs(Math.sin(x / 13)) * 5 - hash(Math.floor(x / 3)) * 5; if (hash(Math.floor(x / 40)) > 0.4) rect('#070c22', x, t, 1, 20); }
      for (let x = 0; x < W; x++) { rect('#2a3a7a', x, 8 + Math.sin((x % 60) / 60 * Math.PI) * 5); rect('#1d2a5e', x, 13 + Math.sin((x % 60) / 60 * Math.PI) * 5); }
      // 道口的灯
      const cx = Math.round(W * 0.06) + 3, blink = playing && (env.tick >> 3) % 2;
      rect('#050817', cx, 26, 2, 34); rect('#050817', cx - 5, 28, 12, 5);
      rect(playing && !blink ? '#ff4d5e' : '#5a2036', cx - 4, 29, 3, 3); rect(blink ? '#ff4d5e' : '#5a2036', cx + 3, 29, 3, 3);
      // 铁轨和站台一列一列画，才能扭起来
      for (let x = 0; x < W; x++) {
        const y = 59 + wave(x);
        rect('#141a35', x, y - 3, 1, 14); if (x % 5 < 2) rect('#3a2f45', x, y - 1, 1, 7);
        rect('#8fa4d8', x, y); rect('#8fa4d8', x, y + 4);
      }
      drawTrain();
      for (let x = 0; x < W; x++) {
        const y = 70 + wave(x + 30) * 0.6;
        rect('#b9c8ef', x, y, 1, 2); rect('#4b5b92', x, y + 2, 1, 30);
        rect(x % 4 < 3 ? '#ffd97a' : '#a98a4a', x, y + 5, 1, 2);
        if ((x + 3) % 14 === 0) rect('#3b487a', x, y + 9, 1, 20);
      }
      // 站牌：每隔一会儿乱码就换一批
      const sx = W < 220 ? W - 37 : Math.round(W * 0.88), sy = 46 + Math.round(wave(sx) * 0.4);
      rect('#1b2a63', sx + 4, sy + 16, 2, 16); rect('#1b2a63', sx + 26, sy + 16, 2, 16);
      rect('#dfe9ff', sx, sy, 32, 17); rect('#4f77c8', sx, sy + 14, 32, 3);
      text(JUNK[(env.tick >> 6) % 5], sx + 4 + (env.tick % 64 < 3 ? 2 : 0), sy + 1, '#16235a');
      // 灯，手机上地方小就不放了
      if (W >= 220) {
      rect('#050817', sx - 12, 20, 2, 54); rect('#050817', sx - 18, 20, 14, 3); rect('#d8fff6', sx - 16, 23, 10, 2);
      for (let i = 1; i < 6; i++) for (let k = -i; k <= i; k += 2) rect('#5fb8c8', sx - 11 + k * 2, 24 + i * 3);
      }
      if (!aboard && !(warp && !playing)) env.girl(stopX() - (W < 220 ? 0 : 26), 55 + Math.round(wave(stopX()) * 0.3), { flip: true });
      paint('cat', stopX() + 58, 74 + Math.round(wave(stopX() + 60) * 0.3));
      if (warp) for (let i = 0; i < 9; i++) text(JUNK[i % 5], hash(i + (env.tick >> 4)) * W - 10, (hash(i + 3) * 90 + env.tick * 2) % 96 - 10, i % 3 ? '#86a8ea' : '#ff6b81');
    },
  };
}
