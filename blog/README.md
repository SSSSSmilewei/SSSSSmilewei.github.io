# 圍笑就是山貓貓

`blog.shanmoew-denied.win` 的源码。Astro 生成静态页面，Sveltia CMS 当写作后台，放在 Cloudflare 上。
根域名那一页纯 HTML 在 [`../home`](../home)。

## 待办

现在还不是最终版。

- [x] 导出 QQ 聊天记录和 QQ 空间的内容，用里面的信息进一步完善文章。（第一版已写好，等我自己再读一遍）
- [ ] 还有一些字需要小优化，继续修。

## 写文章

打开 `/admin/`，手机电脑都行。第一次用 GitHub 访问令牌登录（Sign In Using Access Token），之后点保存就是发布，大约一两分钟后生效。

- 网址默认是当天日期。想换就在保存前点右上角菜单里的 Slug，发布后不能再改。
- 打开「草稿」开关的文章不会出现在网站上，但仓库是公开的，别人在 GitHub 上看得到。
- 归档分三类：「文章」、「猫爪印」（从推文、聊天记录、空间说说里整理出来的）和「安利墙」（喜欢的歌之类，记得配封面）。在后台选，或者在文件开头写 `kind: note`、`kind: pick`。
- 几张图连着放、中间不空行，会自动排成格子，点开看大图。单独一张图时，`![ ]` 里的那句话会显示在图下面。

也可以直接在 `src/content/posts/` 里加 `.md` 文件。

## 本地预览

```sh
npm install
npm run dev
npm test       # 评论后端的测试
```

## 部署（Cloudflare Workers Builds）

| 项目 | 根目录 | 构建命令 | 部署命令 | 域名 |
| --- | --- | --- | --- | --- |
| smilewei-blog | `blog` | `npm run build` | `npx wrangler deploy` | blog.shanmoew-denied.win |
| smilewei-home | `home` | （留空） | `npx wrangler deploy` | shanmoew-denied.win |

换域名要改：`astro.config.mjs` 的 `site`、`public/admin/config.yml` 的 `site_url`、`../home/index.html` 里的链接。

## 想改东西时去哪

| 想改 | 文件 |
| --- | --- |
| 开场白、歌词、座右铭 | `src/data/site.json` |
| 按钮等界面文字（中、英、世界语） | `src/i18n.ts` |
| 友链 | 后台里改，或 `src/data/*.json` |
| 颜色、字号 | `src/styles/global.css` 开头 |
| 玻璃（页头、按钮、目录） | `src/styles/glass.css` |
| 字体 | `scripts/build-fonts.mjs` |
| 文章排版（行宽、行距、歌词） | `src/styles/global.css` 的 `.prose`；歌词收成一块由 `src/remark-reading.mjs` 做，连着六行以上、一行一段就算 |
| 像素画 | `src/scripts/sprites.js`，改完跑 `node scripts/build-sprites.mjs` |
| 头像 | `public/images/avatar-pixel.png` |
| 首页横幅（背景、人和猫）和小剧场 `/play/`（有角色和字） | `src/scripts/scenes/`，一个场景一个文件；她说的话在 `src/components/Theatre.astro` |
| 底栏的海 | `src/scripts/sea.js` |
| 人和猫的动作（站、走、跑、坐、抱……） | `src/scripts/rig.js`：人有正面、侧面、背面三个角度；头、手、腿、尾巴是分开的组件，一个动作就是一组关节位置 |
| 角色在画面里走动、被拖起来 | `src/scripts/folk.js` |
| 头像、鱼和其他小东西的图 | `src/scripts/sprites.js`（围笑、戴蝙蝠发饰的婭婭、仙仙、旺旺、鱼……） |
| 会动的 Saluton 标题（按词拖动） | `src/scripts/words.js` |
| 横幅底下的云海、页面两边的小岛 | `src/scripts/drift.js` |
| 地球仪和语言菜单 | `src/scripts/globe.js`、`src/components/LangShop.astro` |
| 根域名那页的插画 | `scripts/build-home.mjs`，图片会写进 `../home` |
| 评论、划线 | 页面 `src/scripts/annotate.js`，后端 `worker/index.js` |

## 评论和划线

读者用 GitHub 登录，只读取公开的编号和名字。数据存在 Cloudflare D1。没配置时文章照常显示，评论区不出现。

第一次部署前要做：

1. 在 <https://github.com/settings/developers> 新建 OAuth App，回调地址填 `https://blog.shanmoew-denied.win/api/callback`，记下 Client ID，生成一个 Client Secret。
2. `npx wrangler d1 create smilewei-blog`，把得到的 `database_id` 填进 `wrangler.jsonc`。
3. `npx wrangler d1 migrations apply smilewei-blog --remote`
4. 部署后逐个运行 `npx wrangler secret put 名字`：`GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`、`SESSION_SECRET`（随便一长串，比如 `openssl rand -hex 32` 的结果）。

站长（`wrangler.jsonc` 里的 `OWNER_ID`）登录后可以删任何评论。

## 许可

- 界面字体 [缝合像素 Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font)（12px）：SIL OFL 1.1。
- 正文字体 [思源宋体 Noto Serif CJK](https://github.com/notofonts/noto-cjk)，世界语的几个字母来自 Source Serif：SIL OFL 1.1。

两种字体都由 `scripts/build-fonts.mjs` 在构建前裁到只剩网站用得到的字，每次发布自动重做，不用管。
