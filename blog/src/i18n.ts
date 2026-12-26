// 界面文字。文章只有中文；世界语没有的页面会连到英文版
export type Lang = 'zh' | 'en' | 'eo';
export const PREFIX: Record<Lang, string> = { zh: '', en: '/en-us', eo: '/eo' };
export const HTML_LANG: Record<Lang, string> = { zh: 'zh-CN', en: 'en', eo: 'eo' };

/** 每种语言有哪些和中文对应的页面 */
const PAGES: Record<Exclude<Lang, 'zh'>, string[]> = {
  en: ['/', '/posts/introduction/', '/posts/friends/', '/posts/contact/'],
  eo: ['/', '/posts/friends/'],
};
/** 去掉语言前缀，得到中文版地址 */
export const basePath = (path: string) => path.replace(/^\/(en-us|eo)(?=\/)/, '');
export const hasPage = (lang: Lang, base: string) => lang === 'zh' || PAGES[lang].includes(base);
/** 换到另一种语言的同一页；没有就去那种语言的首页 */
export const switchTo = (lang: Lang, base: string) => PREFIX[lang] + (hasPage(lang, base) ? base : '/');

export const UI = {
  zh: { skip: '跳到正文', nav: '主导航', posts: '归档', friends: '友链', about: '关于我', theme: '切换白天和夜晚', themeTip: '白天 / 夜晚', lang: '语言', rss: 'RSS 订阅', about_url: '/posts/introduction/',
    scene: '像素画：围笑、婭婭和两只猫。画面自己会动，可以拖动里面的角色' },
  en: { skip: 'Skip to content', nav: 'Main', posts: 'Archive', friends: 'Friends', about: 'About me', theme: 'Toggle day / night', themeTip: 'Day / night', lang: 'Language', rss: 'RSS feed', about_url: '/en-us/posts/introduction/',
    scene: 'Pixel art of Smilewei, Yaya and two cats. It moves on its own, and the characters can be dragged' },
  eo: { skip: 'Rekte al la enhavo', nav: 'Ĉefa menuo', posts: 'Arkivo', friends: 'Amikoj', about: 'Pri mi', theme: 'Ŝalti inter tago kaj nokto', themeTip: 'Tago / nokto', lang: 'Lingvo', rss: 'RSS-fluo', about_url: '/en-us/posts/introduction/',
    scene: 'Rastruma bildo de Smilewei, Yaya kaj du katoj. Ĝi moviĝas mem, kaj la figuroj estas treneblaj' },
};
