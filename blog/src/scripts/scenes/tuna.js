// 金枪鱼：白房间，三扇窗。看哪扇窗在晃，就离那边远一点
import { hash } from '../stage.js';

const FLOOR = 57;

export default function tuna(env) {
  const { ctx, rect, paint } = env;
  let playing = false, lane = 1, at = 1, score = 0, next = 0, down = 0, fish = [];
  const broken = [0, 0, 0];
  const best = () => { try { return +localStorage.getItem('best-tuna') || 0; } catch { return 0; } };

  const room = () => {
    const w = Math.min(env.W - 6, 184);
    const x = env.W < 220 ? Math.round((env.W - w) / 2) : Math.round(env.W * 0.94 - w);
    return { x, w, cx: (i) => Math.round(x + w * (0.2 + i * 0.3)) };
  };
  const windowAt = (i) => ({ x: room().cx(i) - 12, y: 21, w: 24, h: 17 });

  function shell() {
    const { x, w } = room(), night = env.phase === 'night';
    rect('#0b1a38', 0, 0, env.W, env.H);
    for (let i = 0; i < env.W / 7; i++) if ((i + (env.tick >> 4)) % 7) rect('#2c4f82', hash(i) * env.W, hash(i + 9) * 90);
    const wall = night ? '#c9dcf2' : '#f4faff', side = night ? '#a3bddb' : '#d6e9f8';
    for (let i = 0; i < 12; i++) { // 两侧墙往里收，做出房间的纵深
      rect(side, x + i, 11 + (11 - i) * 0.5 - 5, 1, 78 - (11 - i) * 0.5);
      rect(side, x + w - 1 - i, 11 + (11 - i) * 0.5 - 5, 1, 78 - (11 - i) * 0.5);
    }
    rect(wall, x + 12, 6, w - 24, FLOOR - 6);
    rect('#6eaad6', x + 12, FLOOR - 3, w - 24, 3);
    for (let y = FLOOR; y < env.H; y++) { const k = Math.max(0, 12 - (y - FLOOR) * 0.5); rect((y - FLOOR) % 7 === 6 ? '#7fa6cc' : '#93b8da', x + k, y, w - k * 2); }
    rect('#215697', x + 12, 5, w - 24);
  }

  function windows() {
    const sky = { day: '#8fd0fb', dusk: '#f3bfdc', night: '#17315f' }[env.phase];
    for (let i = 0; i < 3; i++) {
      const b = windowAt(i), warn = fish.some((f) => f.lane === i && f.t < f.warn);
      const dx = warn ? (env.tick % 2 ? 1 : -1) : 0;
      rect('#215697', b.x - 2 + dx, b.y - 2, b.w + 4, b.h + 4);
      rect(sky, b.x + dx, b.y, b.w, b.h);
      ctx.save(); ctx.beginPath(); ctx.rect(b.x + dx, b.y, b.w, b.h); ctx.clip();
      if (!playing) paint('tuna', env.W + 20 - ((env.tick * 1.6) % (env.W + 90)), 23); // 平时它们从窗外游过去
      if (warn) paint('tuna', b.x - 1, b.y + 8 - fish.find((f) => f.lane === i).t * 0.4, { turn: true });
      ctx.restore();
      if (broken[i]) {
        for (let k = 0; k < 7; k++) rect('#eaf6ff', b.x + hash(k + i) * (b.w - 3), k % 2 ? b.y : b.y + b.h - 3, 2, 3);
        rect('#0b1a38', b.x + 6, b.y + 4, 12, 9);
      } else { rect('#ffffff', b.x + 4 + dx, b.y + 3, 2, 4); rect('#ffffff', b.x + 7 + dx, b.y + 2, 1, 6); }
      if (warn) { const p = b.x + b.w / 2; rect('#e84a5f', p - 3, b.y - 14, 7, 11); rect('#fff', p - 1, b.y - 12, 3, 4); rect('#fff', p - 1, b.y - 7, 3, 2); }
    }
  }

  function props() {
    const { cx } = room(), l = (cx(0) + cx(1)) / 2, r = (cx(1) + cx(2)) / 2;
    for (const [x, n, h] of [[l, 'radio', 10], [r, 'tv', 11]]) {
      rect('#7a4f33', x - 7, FLOOR - 1, 15, 2); rect('#a97548', x - 6, FLOOR + 1, 2, 5); rect('#a97548', x + 5, FLOOR + 1, 2, 5);
      paint(n, x - 5, FLOOR - 1 - h);
    }
    paint('pudding', r - 5, 77); // 掉在地上的布丁，没人舍得收
    if (env.W >= 220) paint('cat', l - 7, 74);
  }

  function hit() {
    playing = false; down = 40;
    env.beep(110, 0.4, { type: 'sawtooth' });
    let record = best();
    if (score > record) { record = score; try { localStorage.setItem('best-tuna', score); } catch { /* 存不了也能玩 */ } }
    env.say('tunaHit', { n: score, best: record });
    env.refresh();
  }

  return {
    tone: () => 'dark',
    rate: 60,
    label: () => (playing ? 'giveUp' : 'start'),
    move(dx) { if (playing) lane = Math.max(0, Math.min(2, lane + dx)); },
    get extra() { return playing ? [{ label: '←', name: 'left', run: () => this.move(-1) }, { label: '→', name: 'right', run: () => this.move(1) }] : []; },
    busy: () => playing || down > 0 || fish.length > 0,
    act() {
      if (playing) { playing = false; fish = []; env.say('tunaStop', { n: score, best: best() }); return; }
      playing = true; score = 0; fish = []; down = 0; lane = at = 1; next = 12; broken.fill(0);
      env.say('tunaGo');
    },
    click(x) {
      if (!playing) return;
      const d = [0, 1, 2].map((i) => Math.abs(room().cx(i) - x));
      lane = d.indexOf(Math.min(...d));
    },
    step() {
      at += Math.sign(lane - at) * Math.min(0.34, Math.abs(lane - at));
      if (down) down--;
      broken.forEach((b, i) => { if (b) broken[i]--; });
      if (playing && --next <= 0) {
        const n = score >= 8 && Math.random() < 0.45 ? 2 : 1;
        const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
        // 多半冲着人来，站着不动躲不过
        if (Math.random() < 0.6) lanes.sort((a, b) => (b === lane) - (a === lane));
        for (const l of lanes.slice(0, n)) if (!fish.some((f) => f.lane === l)) fish.push({ lane: l, t: 0, warn: Math.max(5, 18 - score * 0.3) });
        next = Math.max(11, 30 - score * 0.6);
      }
      for (const f of fish) {
        f.t++;
        if (f.t >= f.warn && !f.out) { f.out = true; broken[f.lane] = 26; env.beep(1400, 0.1); }
        if (f.t >= f.warn + 4 && !f.done) {
          f.done = true;
          if (playing) { if (Math.abs(at - f.lane) < 0.5) hit(); else { score++; env.beep(330 + Math.min(score, 60) * 12, 0.06); env.say('tunaScore', { n: score }); if (score === 10) env.win('can'); } }
        }
      }
      fish = fish.filter((f) => f.t < f.warn + 16);
    },
    draw() {
      shell(); windows(); props();
      const { cx } = room(), gx = room().x + room().w * (0.2 + at * 0.3) - 10;
      for (const f of fish) if (f.done) { rect('#5f86ad', cx(f.lane) - 9, 84, 18, 2); }
      if (down) { ctx.save(); ctx.translate(Math.round(gx + 24), 65); ctx.rotate(Math.PI / 2); paint('girl', 0, 0); ctx.restore(); for (let i = 0; i < 3; i++) rect('#ffc94d', gx + 2 + ((i * 9 + env.tick) % 26), 57 + (i % 2) * 3, 2, 2); }
      else env.girl(gx, 53 - (at !== lane ? 3 : 0), { flip: lane > at });
      for (const f of fish) if (f.out) {
        const k = Math.min(1, (f.t - f.warn + 1) / 4);
        paint('tuna', cx(f.lane) - 6, 22 + k * 36 + Math.max(0, f.t - f.warn - 9) * 6, { turn: true });
      }
    },
  };
}
