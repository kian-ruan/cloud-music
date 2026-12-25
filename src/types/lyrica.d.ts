
declare module "lyrica" {
  export type LyricaAnimationType = "solid" | "scroll";

  export type LyricaAlignment =
    | "center"
    | "top"
    | "bottom";

  export interface LyricaAnimations {
    /** 动画模式，默认 solid */
    type?: LyricaAnimationType;

    /** 自动滚动，默认 true */
    autoScroll?: boolean;

    /** 鼠标滚轮控制，默认 true */
    wheelScroll?: boolean;

    /** 触摸滚动控制，默认 true */
    touchScroll?: boolean;

    /** 点击歌词跳转，默认 true */
    changeOnclick?: boolean;

    /** 当前歌词对齐位置，默认 center */
    activeLineAlignment?: LyricaAlignment;

    /** 当前歌词位置偏移，默认 0 */
    positionOffset?: number;
  }

  export interface LyricaOptions {
    type: "sync" | "render" | "parse";

    audioElement?: HTMLAudioElement;
    containerElement?: HTMLElement;

    singleElementRender?: boolean;
    isAdvanced?: boolean;
    doAdvanced?: boolean;
    offset?: number;
    autoStart?: boolean;

    animations?: LyricaAnimations;
  }

  export default class Lyrica {
    constructor(
      lyrics: string,
      options: LyricaOptions,
      callback?: (...args: any[]) => void
    );

    static load(
      lyrics: string,
      options: LyricaOptions,
      callback?: (...args: any[]) => void
    ): Promise<Lyrica>;

    getData(): unknown;
    getCurrent(): unknown;

    start(): void;
    pause(): void;

    next(distance?: number): unknown;
    previous(distance?: number): unknown;
    last(): unknown;

    goTo(options: {
      time?: string | number;
      lyric?: string | [string, number];
      index?: number | string;
    }): unknown;

    searchLyric(
      time: string | number,
      exact?: boolean,
      index?: boolean
    ): unknown;

    searchTime(
      lyric: string,
      includeIndexes?: boolean
    ): unknown;
  }
}
