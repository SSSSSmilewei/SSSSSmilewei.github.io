// 首页横幅：每次打开随机一个场景。人和猫会走动，也能拎起来；点画面场景会有反应，欢迎字也会被撞开、吸走
import { pickScene, startStage } from './stage.js';
import { drift } from './drift.js';
import { makeWords } from './words.js';

const hero = document.querySelector('.hero'), words = makeWords(document.querySelector('.title'), hero, matchMedia('(prefers-reduced-motion: reduce)').matches, true);
startStage(document.querySelector('#scene'), {
  start: pickScene(), calm: true, frame: words.frame, shock: words.shock,
  change(name, tone, env, scale) { hero.dataset.tone = tone; hero.classList.toggle('low', scale < 4); words.layout(scale); drift(name, env, scale); },
});
document.fonts.ready.then(() => words.reset());
