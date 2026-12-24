# 圍笑就是山貓貓

`blog.shanmoew-denied.win` 的源码。Astro 生成静态页面，Sveltia CMS 当写作后台，放在 Cloudflare 上。
根域名那一页纯 HTML 在 [`../home`](../home)。

## 写文章

打开 `/admin/`，手机电脑都行。第一次用 GitHub 访问令牌登录（Sign In Using Access Token），之后点保存就是发布，大约一两分钟后生效。

- 网址默认是当天日期。想换就在保存前点右上角菜单里的 Slug，发布后不能再改。
- 打开「草稿」开关的文章不会出现在网站上，但仓库是公开的，别人在 GitHub 上看得到。
- 「碎碎念」写了第一条之后，导航里才会出现入口。

也可以直接在 `src/content/posts/` 里加 `.md` 文件。

## 本地预览

```sh
npm install
npm run dev
```

## 部署（Cloudflare Workers Builds）

| 项目 | 根目录 | 构建命令 | 部署命令 | 域名 |
| --- | --- | --- | --- | --- |
| smilewei-blog | `blog` | `npm run build` | `npx wrangler deploy` | blog.shanmoew-denied.win |
| smilewei-home | `home` | （留空） | `npx wrangler deploy` | shanmoew-denied.win |

现在的线上版本是手动部署的（在 `blog`、`home` 里各跑一次 `npx wrangler deploy`，`blog` 先 `npm run build`）。要让后台点保存就自动发布，得在 Cloudflare 里把两个项目按上表连到这个仓库。

换域名要改：两个 `wrangler.jsonc` 的 `routes`、`astro.config.mjs` 的 `site`、`public/admin/config.yml` 的 `site_url`、`../home/index.html` 里的链接。

## 想改东西时去哪

| 想改 | 文件 |
| --- | --- |
| 开场白、歌词、社交链接 | `src/data/site.json` |
| 友链、安利 | 后台里改，或 `src/data/*.json` |
| 颜色、字号 | `src/styles/global.css` 开头 |
| 像素画 | `src/scripts/sprites.js`，改完跑 `node scripts/build-sprites.mjs` |
| 头像、照片墙 | 后台里改，或 `src/data/avatars.json`、`photos.json` |
| 首页的场景和小游戏 | `src/scripts/scenes/`，一个场景一个文件；收藏品在 `items.js` |
| 根域名那页的插画 | `scripts/build-home.mjs`，图片会写进 `../home` |
| 升级像素字体，或改了 `../home/index.html` 的字 | `scripts/build-fonts.py` |

## 许可

`public/fonts` 里的 Mizu Pixel 是 [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font) 的切片改名版，按 SIL OFL 1.1 发布，见 `public/fonts/OFL.txt`。
