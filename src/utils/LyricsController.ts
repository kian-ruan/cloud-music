import Lyrica from "lyrica";

export interface LyricsControllerOptions {
  audio: HTMLAudioElement;
  container: HTMLElement;
}

export class LyricsController {
  private audio: HTMLAudioElement;
  private container: HTMLElement;
  private instance: Lyrica | null = null;

  constructor({ audio, container }: LyricsControllerOptions) {
    this.audio = audio;
    this.container = container;
  }

  setLyrics(lrcText: string) {
    this.clear();

    if (!lrcText.trim()) return;

    this.instance = new Lyrica(lrcText, {
      type: "sync",
      audioElement: this.audio,
      containerElement: this.container,
      autoStart: false,
      animations: {
        type: "scroll",
        autoScroll: true,
        wheelScroll: true,
        touchScroll: true,
        changeOnclick: true,
        activeLineAlignment: "center",
        positionOffset: 0,
      },
    });

    // 根据当前音频状态启动
    if (!this.audio.paused) {
      this.instance.start();
    }
  }

  play() {
    this.instance?.start();
  }

  pause() {
    this.instance?.pause();
  }

  clear() {
    this.instance?.pause();
    this.instance = null;
    this.container.replaceChildren();
  }

  destroy() {
    this.clear();
  }
}