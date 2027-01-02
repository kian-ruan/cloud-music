// src/types/global.d.ts

export {};

declare global {
  interface Song {
    /** 歌曲 ID */
    id: number;

    /** 歌词 */
    lyrics?: string;

    /** 歌曲名称 */
    name: string;

    /** 歌手 */
    artist: string;

    /** 专辑 */
    album?: string;

    /** 文件大小 */
    size?: number;

    /** 音频地址 */
    url?: string;

    /** 封面地址 */
    cover_art_url?: string;

    /** 歌曲时长 */
    duration?: number | string;

    /** 媒体资源 */
    media_resource: string;
  }

  interface Window {
    __APP_THEME_COLOR__: string;
    __setThemeColorWithRandom__: () => void;
  }
}