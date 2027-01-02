# 云音乐 · Cloud Music

云音乐是一个运行在浏览器中的在线免费听歌音乐播放器，支持在桌面端和移动端搜索、浏览和播放音乐。曲库来自 [普多多](https://puduoduo.top)（网易云音乐资源）与 [米兔音乐 API](https://api.qqmp3.vip)（酷我音乐资源） [歌曲宝 API](https://gequbao.com)（酷我音乐资源）。**本项目仅用于个人娱乐体验，不作商业用途。**

**在线体验：** [https://kian-ruan.github.io/cloud-music/](https://kian-ruan.github.io/cloud-music/)

关键词：云音乐、在线音乐播放器、网易云音乐、酷我音乐、puduoduo、qqmp3、网页听歌、 免费听歌、歌词同步。

## 主要功能

- **发现音乐**：浏览热门榜单，按歌曲类型或歌手分类查找，也可以搜索歌曲、歌手和专辑。
- **在线播放**：支持播放、暂停、切歌、调整进度和音量，歌词随播放进度滚动并高亮。
- **管理播放列表**：支持批量添加歌曲，并在本地保存播放列表、播放历史和收藏。
- **PWA 桌面应用**：支持安装为桌面 / 主屏幕应用，独立窗口运行，接近原生 App 体验；应用壳与静态资源可离线打开（听歌仍需联网）。
- **音源说明**：曲库与播放资源来自 [puduoduo.top](https://puduoduo.top)（网易云音乐）和 [api.qqmp3.vip](https://api.qqmp3.vip)（酷我音乐）,[歌曲宝 API](https://gequbao.com)（酷我音乐资源）

## 界面截图

### PC 端

桌面端并排展示分类、歌曲列表和播放器，播放时可同时查看歌词和播放队列。

![PC 端云音乐播放器：分类、歌曲列表、播放控件、歌词和播放队列](./src/assets/pc-screenshot.png)

### 移动端

窄屏下可横向滑动切换内容面板，下图展示分类、歌曲列表与播放器。

| 播放器 | 分类 | 歌曲列表 |
| :---: | :---: | :---: |
| <img src="./src/assets/mobile-screenshot4.png" alt="移动端：分类与发现" width="240"> | <img src="./src/assets/mobile-screenshot5.png" alt="移动端：歌曲列表" width="240"> | <img src="./src/assets/mobile-screenshot6.png" alt="移动端：播放器与歌词" width="240"> |

## 技术栈

- **前端与构建**：React 19、TypeScript、Vite 8。
- **界面与样式**：Base UI、Tailwind CSS 4、Less、Lucide React。
- **状态与数据**：Zustand 管理播放状态和本地持久化；TanStack Query 管理请求和缓存；TanStack Virtual 用于歌曲列表的虚拟滚动。
- **音频与歌词**：AmplitudeJS 负责音频播放，Lyrica 负责歌词解析与同步。
- **PWA**：`vite-plugin-pwa` + Service Worker，提供可安装能力与应用壳缓存。
- **开发与部署**：Yarn 管理依赖，Oxlint 检查代码，GitHub Actions 构建并部署到 GitHub Pages。

## 安装为桌面应用（PWA）

在 Chrome / Edge 打开 [在线地址](https://kian-ruan.github.io/cloud-music/)，可通过以下方式安装：

- 地址栏右侧的「安装」图标；
- 浏览器菜单中的「安装应用」/「安装 Cloud Music」；
- 页面出现「安装到桌面」提示时，点击即可。

安装后会以独立窗口打开，无浏览器地址栏，更接近 App 使用体验。离线时可打开应用壳；搜索与播放依赖网络。

> 本地需用 `yarn build && yarn preview` 验证 PWA（`yarn dev` 默认不启用 Service Worker）。

## 本地运行

建议使用与 CI 一致的 Node.js 24 和 Yarn Classic（1.x）。在项目根目录执行：

```bash
yarn install --frozen-lockfile
yarn dev
```

按终端提示打开开发地址，默认是 `http://localhost:5173/cloud-music/`。

- `yarn lint`：检查代码。
- `yarn build`：执行 TypeScript 检查并构建到 `dist/`。
- `yarn preview`：在构建后预览产物（可用于验证 PWA 安装与 Service Worker）。

## 使用声明

本项目仅用于个人娱乐体验，不作商业用途。曲库来自 [puduoduo.top](https://puduoduo.top)（网易云音乐资源）与 [api.qqmp3.vip](https://api.qqmp3.vip)（酷我音乐资源），歌曲、歌词和封面等内容的相关权利归各自权利人所有。搜索和播放依赖外部服务，部分内容可能因接口或音源状态变化而无法使用。

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=kian-ruan/cloud-music&type=date&legend=top-left)](https://www.star-history.com/?repos=kian-ruan%2Fcloud-music&type=date&legend=top-left)

## 免费歌曲资源推荐

[普多多](https://puduoduo.top)（网易云音乐资源）

[米兔音乐](https://www.qqmp3.vip/)（酷我音乐资源）

[歌曲宝](https://www.gequbao.com/)（酷我音乐资源）

[歌曲海](https://www.gequhai.com/)（酷我音乐资源）

[Github 项目 CharlesPikachu/musicdl](https://github.com/CharlesPikachu/musicdl)
