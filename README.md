# 云音乐 · Cloud Music

云音乐是一个运行在浏览器中的在线音乐播放器，支持在桌面端和移动端搜索、浏览和播放音乐。歌曲来源于 [歌曲宝](https://gequbao.cc)（gequbao.cc）。**本项目仅用于个人娱乐体验，不作商业用途。**

**在线体验：** [https://kian-ruan.github.io/cloud-music/](https://kian-ruan.github.io/cloud-music/)

关键词：云音乐、在线音乐播放器、歌曲宝、gequbao、gequbao.cc、网页听歌、歌词同步。

## 主要功能

- **发现音乐**：浏览热门榜单，按歌曲类型或歌手分类查找，也可以搜索歌曲、歌手和专辑。
- **在线播放**：支持播放、暂停、切歌、调整进度和音量，歌词随播放进度滚动并高亮。
- **管理播放列表**：支持批量添加歌曲，并在本地保存播放列表、播放历史和收藏。
- **音源说明**：曲库与播放资源来自歌曲宝站点（[gequbao.cc](https://gequbao.cc)）。

## 界面截图

### PC 端

桌面端并排展示分类、歌曲列表和播放器，播放时可同时查看歌词和播放队列。

![PC 端云音乐播放器：分类、歌曲列表、播放控件、歌词和播放队列](./src/assets/pc-screenshot.png)

### 移动端

窄屏下可横向滑动切换内容面板，下图展示分类、歌曲列表与播放器。

| 播放器 | 分类 | 歌曲列表 |
| :---: | :---: | :---: |
| <img src="./src/assets/mobile-screenshot.png" alt="移动端：分类与发现" width="240"> | <img src="./src/assets/mobile-screenshot2.png" alt="移动端：歌曲列表" width="240"> | <img src="./src/assets/mobile-screenshot3.png" alt="移动端：播放器与歌词" width="240"> |

## 技术栈

- **前端与构建**：React 19、TypeScript、Vite 8。
- **界面与样式**：Base UI、Tailwind CSS 4、Less、Lucide React。
- **状态与数据**：Zustand 管理播放状态和本地持久化；TanStack Query 管理请求和缓存；TanStack Virtual 用于歌曲列表的虚拟滚动。
- **音频与歌词**：AmplitudeJS 负责音频播放，Lyrica 负责歌词解析与同步。
- **开发与部署**：Yarn 管理依赖，Oxlint 检查代码，GitHub Actions 构建并部署到 GitHub Pages。

## 本地运行

建议使用与 CI 一致的 Node.js 24 和 Yarn Classic（1.x）。在项目根目录执行：

```bash
yarn install --frozen-lockfile
yarn dev
```

按终端提示打开开发地址，默认是 `http://localhost:5173/cloud-music/`。

- `yarn lint`：检查代码。
- `yarn build`：执行 TypeScript 检查并构建到 `dist/`。
- `yarn preview`：在构建后预览产物。

## 使用声明

本项目仅用于个人娱乐体验，不作商业用途。歌曲来源于 [歌曲宝](https://gequbao.cc)（gequbao.cc），歌曲、歌词和封面等内容的相关权利归各自权利人所有。搜索和播放依赖外部服务，部分内容可能因接口或音源状态变化而无法使用。
