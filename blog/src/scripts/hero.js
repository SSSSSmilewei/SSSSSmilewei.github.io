import { ITEMS } from './items.js';
import { SPRITES, paint } from './sprites.js';
import { startStage } from './stage.js';

const $ = (s) => document.querySelector(s);
const hero = $('.hero');
const en = hero.dataset.lang === 'en';
const lines = JSON.parse($('#lines').textContent);
const line = $('#line'), sub = $('#line-sub');
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const trad = (t) => window.__trad?.(t) ?? t;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* 存不了也能玩 */ } } };
let at = 0, typing;

// 对话框：逐字打出来。完整句子另放一份给读屏，不会一个字一个字念
function talk(text, small = '', ja = false, instant = false) {
  clearInterval(typing);
  const t = [...(ja ? text : trad(text))];
  line.lang = ja ? 'ja' : '';
  const full = document.createElement('span'), shown = document.createElement('span');
  full.textContent = t.join(''); full.className = 'sr'; shown.setAttribute('aria-hidden', 'true');
  line.replaceChildren(full, shown);
  sub.textContent = trad(small);
  if (quiet.matches || instant) { shown.textContent = t.join(''); return; }
  let i = 0;
  typing = setInterval(() => { shown.textContent = t.slice(0, ++i).join(''); if (i >= t.length) clearInterval(typing); }, 35);
}

const LABEL = en
  ? { cast: 'Cast', pull: 'Pull!', start: 'Start', giveUp: 'Stop', enter: 'Now!', play: 'Play', stop: 'Stop', board: 'Get on', random: 'Shuffle', dark: 'Lights off', left: 'Left', right: 'Right', shoes: 'Shoes off', one: 'One step', two: 'Leap two', look: 'Look inside', back: 'Come back' }
  : { cast: '抛竿', pull: '收竿', start: '开始', giveUp: '不玩了', enter: '钻！', play: '播放', stop: '停', board: '上车', random: '随便亮几盏', dark: '全关掉', left: '往左', right: '往右', shoes: '脱鞋', one: '跨一步', two: '跳两步', look: '进去看看', back: '回来' };
// 每条：[正文, 小字]
const TEXT = en
  ? {
      cast: ['Waiting for a bite… pull when you see the "!"'], bite: ['A bite! Pull!'], miss: ['It got away.'], early: ['Too early, nothing on the hook.'],
      tuna: ['Tuna are flying past the windows.', 'When a window shakes, get away from it. Use ← → or tap where to stand.'],
      tunaGo: ['Here they come!', 'Watch for the red "!" above a window.'], tunaScore: ['Dodged {n}'], tunaHit: ['Hit by a tuna. You dodged {n}.', 'Best: {best}'], tunaStop: ['Stopped at {n}.', 'Best: {best}'],
      hole: ['A hole you have never seen before.', 'Press when the blue square meets the white one. Eight times gets you to the bottom.'],
      holeGo: ['Watch the squares come closer.', 'Press when blue meets white.'], holeIn: ['{n} deep. {left} to go.'], holeMiss: ['Bumped your head. Back to {n}.'],
      city: ['No sunrise and no sunset here.', 'The tower is a music box: each lit window is a note. Tap windows, then press Play.'],
      cityPlay: ['♪', 'You can switch windows while it plays.'], cityStop: ['Quiet again.'],
      station: ['Nobody can read the name of this station.', 'Only board trains whose name makes sense: 希望, 圍笑, 山貓, 水色, 早安. Let the others go.'],
      stGo: ['A train is coming.', 'Board: 希望 圍笑 山貓 水色 早安'], stWait: ['No train to board yet.'], stGood: ['{name}. Right one! {n}'], stPassed: ['Good thing you let it go. {n}'], stMissed: ['That was the right train. One more miss ends it.'], stLast: ['The last train has left. Score: {n}'], stBad: ['Where is this train going? Score: {n}'],
      vow: ['The room is breaking apart, slowly.', 'Catch the glass beads, stay away from the shards. Use ← → or tap where to stand.'],
      vowGo: ['The beads are falling.', 'Three beads bring back one line of the vow.'], vowTorn: ['A shard cut the cloth. {left} left.'], vowEnd: ['The cloth is in pieces.', 'Lines remembered: {n} of 5'],
      vow1: ['In sickness and in health.'], vow2: ['In joy and in sorrow.'], vow3: ['For richer, for poorer.'], vow4: ['Until death parts us.'], vow5: ['I swear I will always love Shanmeow.'],
      stream: ['I lied, we are not going to the movies.', 'Take off your shoes, we are crossing the stream. ← is one step, → leaps two.'],
      streamGo: ['Look where the next stone is.', 'One step if it is close, a leap if there is a gap. Stones sink if you wait.'], streamOn: ['{n} to go'], streamWet: ['Splash! {n} stones crossed.', 'Back to the bank, try again.'], streamHome: ['Across! The flowers are for you.'],
      door: ["Don't you wonder what's inside?", 'You can go in and look.'], doorGo: ['…'],
      door_eyes: ['Someone in there is looking at you.', 'Seen {n} of {all}'], door_pudding: ['Pudding.', 'Seen {n} of {all}'], door_again: ['The same meadow, and another door.', 'Seen {n} of {all}'], door_cats: ['Cats. All cats.', 'Seen {n} of {all}'], door_sea: ['The sea.', 'Seen {n} of {all}'], door_none: ['Nothing. Really nothing.', 'Seen {n} of {all}'],
      got: ['Got: {name}'],
    }
  : {
      cast: ['等鱼上钩……看到「！」就收竿。'], bite: ['上钩了，快收竿！'], miss: ['跑掉了。'], early: ['收早了，钩上什么都没有。'],
      tuna: ['窗外有金枪鱼飞过去了。', '哪扇窗在晃就离开哪边。按 ← →，或者直接点要站的位置。'],
      tunaGo: ['要来了！', '看窗户上面的红色「！」。'], tunaScore: ['躲开了 {n} 条'], tunaHit: ['被金枪鱼砸中了，躲开了 {n} 条。', '最好成绩 {best} 条'], tunaStop: ['躲开了 {n} 条，歇一会儿。', '最好成绩 {best} 条'],
      hole: ['公园里有一个没见过的洞。', '蓝框套上白框的那一下按「钻」，按中八次就到底了。'],
      holeGo: ['盯着往外冒的方框。', '蓝框碰到白框就按。'], holeIn: ['钻进去 {n} 层了，还有 {left} 层。'], holeMiss: ['撞到头了，退回第 {n} 层。'],
      city: ['这里没有朝霞，也没有晚霞。', '中间那栋楼是音乐盒，亮着的窗就是音符。点亮几扇，再按播放。'],
      cityPlay: ['♪', '边放边点窗户也可以。'], cityStop: ['安静了。'],
      station: ['这一站的名字，谁都读不出来。', '只上名字正常的车：希望、圍笑、山貓、水色、早安。乱码和错字，放它走。'],
      stGo: ['车要来了。', '能上的：希望　圍笑　山貓　水色　早安'], stWait: ['现在没有车可以上。'], stGood: ['「{name}」，上对了！连对 {n} 班'], stPassed: ['还好没上。连对 {n} 班'], stMissed: ['刚才那班「{name}」是能上的，再错过一次就没车了。'], stLast: ['末班车开走了。一共答对 {n} 班。'], stBad: ['这班车要开去哪里？答对了 {n} 班。'],
      vow: ['房间在一点一点碎掉。', '接住玻璃珠，躲开碎片。按 ← →，或者直接点要站的位置。'],
      vowGo: ['玻璃珠落下来了。', '每接住三颗，想起一句誓言。'], vowTorn: ['碎片划破了白布，还能撑 {left} 次。'], vowEnd: ['白布碎了。', '想起了 {n} 句，一共五句。'],
      vow1: ['无论疾病还是健康。'], vow2: ['无论快乐还是忧愁。'], vow3: ['无论富有还是贫穷。'], vow4: ['直到死亡将我们分开。'], vow5: ['我发誓，我会一直喜欢着山猫猫。'],
      stream: ['骗你的，我们不去看电影。', '脱下你的鞋子吧，我们要穿过溪流了。← 跨一步，→ 跳两步。'],
      streamGo: ['看好下一块石头在哪。', '挨着就跨一步，隔了一格就跳两步。站久了石头会沉。'], streamOn: ['还有 {n} 步'], streamWet: ['扑通！踩过了 {n} 块石头。', '回到岸边，再来一次。'], streamHome: ['过来了！花给你。'],
      door: ['你不想知道里面有什么吗？', '可以进去看看。'], doorGo: ['……'],
      door_eyes: ['里面有人在看你。', '看过 {n} 种，一共 {all} 种'], door_pudding: ['里面是布丁。', '看过 {n} 种，一共 {all} 种'], door_again: ['里面还是这片草地，还有一扇门。', '看过 {n} 种，一共 {all} 种'], door_cats: ['里面全是猫。', '看过 {n} 种，一共 {all} 种'], door_sea: ['里面是海。', '看过 {n} 种，一共 {all} 种'], door_none: ['里面什么都没有。真的什么都没有。', '看过 {n} 种，一共 {all} 种'],
      got: ['拿到了：{name}'],
    };
const fill = (s = '', v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const say = (key, v) => { const [a, b] = TEXT[key]; talk(fill(a, v), fill(b, v), false, /Score|holeIn|stGood|stPassed|streamOn/.test(key)); };

// 收藏
const load = () => { try { return JSON.parse(store.get('basket')) ?? {}; } catch { return {}; } };
function drawBasket() {
  const got = load();
  $('#count').textContent = `${ITEMS.filter((c) => got[c.id]).length}/${ITEMS.length}`;
  $('#catches').replaceChildren(...ITEMS.map((c) => {
    const li = document.createElement('li'), cv = document.createElement('canvas'), div = document.createElement('div'), b = document.createElement('b');
    const rows = SPRITES[c.id], n = got[c.id], z = rows[0].length > 14 ? 2 : 4;
    cv.width = rows[0].length; cv.height = rows.length;
    cv.style.width = `${cv.width * z}px`;
    paint(cv.getContext('2d'), c.id, 0, 0);
    li.className = n ? '' : 'none';
    b.textContent = n ? trad(`${en ? c.en : c.name} ×${n}`) : '？？？';
    div.append(b, n ? (en ? '' : trad(c.text)) : en ? 'Not found yet' : trad('还没拿到'));
    li.append(cv, div);
    return li;
  }));
}
function win(id) {
  const item = ITEMS.find((i) => i.id === id), got = load(), fresh = !got[id];
  got[id] = (got[id] ?? 0) + 1;
  store.set('basket', JSON.stringify(got));
  // 分数那句先留着，拿到的东西写在小字里
  const name = (en ? item.en : item.name) + (fresh ? (en ? ' (new!)' : '（第一次！）') : '');
  if (current === 'pier') talk(fill(TEXT.got[0], { name }), en ? '' : item.text);
  else talk(id === 'lamprey' ? (en ? 'You reached the bottom.' : '到底了，里面住着一条八目鳗。') : line.querySelector('.sr')?.textContent ?? '', fill(TEXT.got[0], { name }), false, id !== 'lamprey');
  drawBasket();
}
drawBasket();

// 声音默认关
const soundBtn = $('#sound');
let sound = store.get('sound') === '1';
const drawSound = () => soundBtn.setAttribute('aria-pressed', sound);
soundBtn.addEventListener('click', () => { sound = !sound; store.set('sound', sound ? '1' : '0'); drawSound(); });
drawSound();

const extras = $('#extras');
let current, drawn;
const stage = startStage($('#scene'), {
  say, win, sound: () => sound,
  change(name, scene) {
    hero.dataset.tone = scene.tone();
    $('#act').textContent = trad(LABEL[scene.label()]);
    const list = scene.extra ?? [], sig = name + list.map((e) => e.label).join();
    // 按钮没变就不重建，免得丢焦点
    if (sig !== drawn) {
      drawn = sig;
      extras.replaceChildren(...list.map((e, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn box'; b.textContent = trad(LABEL[e.label] ?? e.label);
        if (e.name) b.setAttribute('aria-label', trad(LABEL[e.name]));
        b.addEventListener('click', () => stage.extra(i));
        return b;
      }));
    }
    if (name === current) return;
    const first = current === undefined;
    current = name;
    hero.dataset.scene = name;
    document.querySelectorAll('[data-scene-go]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sceneGo === name));
    if (!first) { if (name === 'pier') talk(lines[0].t); else say(name); }
  },
});
document.querySelectorAll('[data-scene-go]').forEach((b) => b.addEventListener('click', () => { stage.go(b.dataset.sceneGo); history.replaceState(null, '', b.dataset.sceneGo === 'pier' ? location.pathname : `#${b.dataset.sceneGo}`); }));
if (location.hash.length > 1) stage.go(location.hash.slice(1));

$('#act').addEventListener('click', () => stage.act());
$('#next').addEventListener('click', () => { at = (at + 1) % lines.length; const l = lines[at]; talk(l.t, l.sub, l.ja); });

// ↑↑↓↓←→←→BA：沙丁鱼大丰收
const code = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a';
let keys = [];
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,dialog')) return;
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && stage.key(e.key === 'ArrowLeft' ? -1 : 1)) e.preventDefault();
  keys = [...keys, e.key].slice(-10);
  if (keys.join() === code) { keys = []; stage.rain(); talk(en ? 'Sardines everywhere!' : 'イワシが つちから はえてくるんだ！', '', !en); }
});
