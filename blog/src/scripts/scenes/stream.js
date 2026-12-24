// 溪流：骗你的，不去看电影。脱了鞋踩石头过去，下一块石头近就跨一步，远就跳两步
import { PAL } from '../sprites.js';
import { hash } from '../stage.js';

const GAP = 17, END = 16;

export default function stream(env) {
  const { rect, paint, ctx } = env;
  let playing = false, at = 0, from = 0, hop = 1, cam = 0, stand = 0, wet = 0, home = false, stones = [];

  function lay() {
    stones = [0];
    while (stones.at(-1) < END - 2) stones.push(stones.at(-1) + (Math.random() < 0.5 ? 1 : 2));
    if (stones.at(-1) !== END) stones.push(END); // 对岸
  }
  lay();
  const shore = () => Math.round(env.W < 220 ? 34 : env.W * 0.52);
  const px = (i) => shore() + i * GAP - cam;
  const limit = () => Math.max(20, 46 - at * 1.6);
  const pos = () => from + (at - from) * hop;

  function jump(n) {
    if (!playing || hop < 1 || wet) return;
    from = at; at = Math.min(END, at + n); hop = 0; stand = 0;
    env.beep(n > 1 ? 494 : 392, 0.08);
  }
  function splash() { wet = 26; env.beep(120, 0.3, { type: 'sawtooth' }); env.say('streamWet', { n: stones.filter((s) => s > 0 && s < at).length }); }

  const palette = () => ({
    day: { back: '#2f6f63', far: '#3f8a6d', leaf: '#7ccf8f', trunk: '#4a5a4a', water: '#3f7f97', deep: '#2f6a86', foam: '#d8f3ff', moss: '#8fd06f', bank: '#5fae5b' },
    dusk: { back: '#4a5570', far: '#5f6d80', leaf: '#c9a97a', trunk: '#4a4558', water: '#5a7395', deep: '#495f85', foam: '#ffe1ee', moss: '#a9b86a', bank: '#7f9a62' },
    night: { back: '#10283f', far: '#17394f', leaf: '#2f6f63', trunk: '#0d1f33', water: '#1d4a6b', deep: '#163b5a', foam: '#a6d8f7', moss: '#4f8f5f', bank: '#2f6650' },
  })[env.phase];

  return {
    tone: () => 'dark',
    rate: 50,
    label: () => (playing ? 'giveUp' : 'shoes'),
    busy: () => playing || wet > 0 || hop < 1,
    move(d) { jump(d < 0 ? 1 : 2); },
    get extra() { return playing ? [{ label: 'one', run: () => jump(1) }, { label: 'two', run: () => jump(2) }] : []; },
    act() {
      if (playing) { playing = false; env.say('stream'); at = from = 0; hop = 1; wet = 0; return; }
      lay(); playing = true; home = false; at = from = 0; hop = 1; stand = wet = 0; env.say('streamGo');
    },
    click(x) { const d = Math.round((x - px(at)) / GAP); if (d >= 1) jump(Math.min(2, d)); },
    step() {
      cam += (Math.max(0, pos() * GAP - (env.W < 220 ? 24 : 0)) - cam) * 0.2;
      if (wet) { if (--wet === 0) { at = from = 0; hop = 1; stand = 0; } return; }
      if (hop < 1) {
        hop = Math.min(1, hop + 0.2);
        if (hop === 1) {
          if (!stones.includes(at)) return splash();
          if (at === END) { playing = false; home = true; env.say('streamHome'); env.win('bouquet'); env.refresh(); }
          else env.say('streamOn', { n: stones.filter((s) => s > at).length });
        }
      } else if (playing && at > 0 && ++stand > limit()) splash(); // 石头会沉
    },
    draw() {
      const W = env.W, c = palette();
      rect(c.back, 0, 0, W, env.H);
      for (let i = 0; i < W / 6; i++) env.blob(i % 3 ? c.far : c.back, hash(i + 2) * W, 10 + hash(i + 31) * 38, 5 + Math.round(hash(i) * 5));
      for (let i = 0; i < W / 34; i++) { const x = ((i * 37 + hash(i) * 20 - cam * 0.3) % (W + 20) + W + 20) % (W + 20) - 10; rect(c.trunk, x, 0, 3 + (i % 2) * 2, 54); rect(c.trunk, x - 8, 14 + (i % 3) * 7, 9, 1); }
      for (let i = 0; i < W / 3; i++) rect(c.leaf, hash(i + 70) * W, hash(i + 90) * 26, 2 + (i % 3), 1);
      for (let x = 0; x < W; x += 2) rect(c.bank, x, 50 - hash(x) * 4, 2, 8);
      rect(c.water, 0, 56, W, 40); rect(c.deep, 0, 74, W, 22);
      for (let i = 0; i < W / 5; i++) rect(i % 4 ? c.deep : c.foam, ((hash(i) * W + env.tick * (0.5 + hash(i + 5)) - cam) % W + W) % W, 58 + hash(i + 12) * 36, 5 + (i % 4) * 2);
      // 两岸
      const bank = (x0, x1) => { for (let x = Math.max(0, Math.round(x0)); x < Math.min(W, x1); x++) { rect(c.bank, x, 76 + hash(Math.round(x + cam)) * 2, 1, 20); if (hash(Math.round(x + cam) + 3) > 0.7) rect(c.moss, x, 74, 1, 3); } };
      bank(0, px(0) + 9); bank(px(END) - 8, W);
      for (const s of stones) if (s > 0 && s < END) {
        const on = s === at && hop === 1 && playing, sink = on ? Math.max(0, (stand / limit() - 0.45) * 9) : 0, x = px(s);
        rect(c.foam, x - 8, 83, 16); rect('#46566a', x - 6, 77 + sink, 13, 6 - Math.min(5, sink)); rect('#6d8096', x - 5, 76 + sink, 11, 2); rect(c.moss, x - 5, 75 + sink, 7, 2);
      }
      // 脱在岸边的鞋
      if (playing || home) { for (const sx of [-19, -12]) { rect('#2a2838', px(0) + sx, 71, 5, 5); rect(PAL.N, px(0) + sx + 1, 73, 3, 2); } }
      const p = pos(), sinkY = playing && at > 0 && hop === 1 ? Math.max(0, (stand / limit() - 0.45) * 9) : 0;
      const gx = px(p) - 10, gy = 48 - Math.sin(hop * Math.PI) * 10 * (hop < 1) + sinkY;
      ctx.save();
      if (wet) { ctx.beginPath(); ctx.rect(0, 0, W, 84); ctx.clip(); }
      env.girl(gx, wet ? 62 + Math.sin(env.tick) : gy, { flip: true });
      if (!wet) {
        paint('bouquet', gx + 14, gy + 13);
        // 光着脚
        if (playing || home) for (const fx of [9, 14]) { rect(PAL.s, gx + fx, gy + 24, 2, 2); rect(PAL.s, gx + fx, gy + 27, 3); }
      }
      ctx.restore();
      if (wet) for (let i = 0; i < 9; i++) rect(c.foam, gx + 9 + (i - 4) * 4, 80 - Math.sin((wet / 26) * Math.PI) * (6 + hash(i) * 12), 2, 2);
      paint('cat', px(END) + 12, 65);
    },
  };
}
