interface AudioSong {
  url: string;
}

interface AudioProgress {
  currentTime: number;
  duration: number;
  remainingTime: number;
  percentage: number;
}

class AudioAdapter {
  private audio: HTMLAudioElement;

  private listeners: {
    onPlay?: () => void;
    onPause?: () => void;
    onEnded?: () => void;
    onPlaying?: () => void;
    onWaiting?: () => void;
    onError?: (e: MediaError) => void;
  } = {};

  // 添加到 AudioAdapter 类中
  private onTimeUpdateListener: (() => void) | null = null;
  private onDurationChangeListener: (() => void) | null = null;

  /**
   * 播放指定歌曲
   */
  async playNow(song: AudioSong): Promise<HTMLAudioElement> {
    const audio = this.audio;

    if (!song.url) {
      throw new Error("Audio URL is empty");
    }

    // 如果正在播放同一个资源，可以直接继续播放
    if (audio.src === new URL(song.url, location.href).href) {
      await this.play();
      return audio;
    }

    // 停止旧音频
    audio.pause();

    // 重置播放状态
    audio.currentTime = 0;

    // 设置新的音频地址
    audio.src = song.url;
    audio.load();

    try {
      await audio.play();
      return audio;
    } catch (error) {
      throw error;
    }
  }

  /**
   * 暂停
   */
  pause() {
    this.audio.pause();
  }

  /**
   * 播放 / 继续播放
   */
  play() {
    return this.audio.play();
  }

  /**
   * 设置音量 (0 - 1)
   */
  setVolume(volume: number) {
    this.audio.volume = Math.max(0, Math.min(1, volume));
  }

  /**
   * 初始化
   */
  initialize(params?: { volume?: number; playbackRate?: number }) {
    if (params?.volume !== undefined) {
      this.setVolume(params.volume);
    }

    if (params?.playbackRate !== undefined) {
      this.audio.playbackRate = params.playbackRate;
    }
  }

  /**
   * 根据百分比设置播放进度
   */
  setSongPlayedPercentage(percentage: number) {
    const { duration } = this.audio;

    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    const value = Math.max(0, Math.min(100, percentage));

    this.audio.currentTime = (value / 100) * duration;
  }

  /**
   * 获取原生 Audio 实例
   */
  getAudio() {
    return this.audio;
  }

  /**
   * 事件监听
   */
  on(params: {
    onPlay?: () => void;
    onPause?: () => void;
    onEnded?: () => void;
    onPlaying?: () => void;
    onWaiting?: () => void;
    onError?: (e: MediaError) => void;
  }) {
    // 先清理旧监听，避免重复绑定
    this.off();

    this.listeners = { ...params };

    const { onPlay, onPause, onEnded, onPlaying, onWaiting, onError } =
      this.listeners;

    if (onPlay) {
      this.audio.addEventListener("play", onPlay);
    }

    if (onPause) {
      this.audio.addEventListener("pause", onPause);
    }

    if (onEnded) {
      this.audio.addEventListener("ended", onEnded);
    }

    if (onPlaying) {
      this.audio.addEventListener("playing", onPlaying);
    }

    if (onWaiting) {
      this.audio.addEventListener("waiting", onWaiting);
    }

    if (onError) {
      this.audio.addEventListener("error", () => {
        if (this.audio.error) {
          onError(this.audio.error);
        }
      });
    }
  }

  /**
   * 移除事件监听
   */
  off() {
    const { onPlay, onPause, onEnded, onPlaying, onWaiting } = this.listeners;

    if (onPlay) {
      this.audio.removeEventListener("play", onPlay);
    }

    if (onPause) {
      this.audio.removeEventListener("pause", onPause);
    }

    if (onEnded) {
      this.audio.removeEventListener("ended", onEnded);
    }

    if (onPlaying) {
      this.audio.removeEventListener("playing", onPlaying);
    }

    if (onWaiting) {
      this.audio.removeEventListener("waiting", onWaiting);
    }

    this.listeners = {};
  }

  onProgress(callback: (progress: AudioProgress) => void) {
    const update = () => {
      const { currentTime, duration } = this.audio;

      const validDuration = Number.isFinite(duration) ? duration : 0;

      callback({
        currentTime,
        duration: validDuration,
        remainingTime: Math.max(0, validDuration - currentTime),
        percentage: validDuration ? (currentTime / validDuration) * 100 : 0,
      });
    };

    this.offProgress();

    this.onTimeUpdateListener = update;
    this.onDurationChangeListener = update;

    this.audio.addEventListener("timeupdate", update);
    this.audio.addEventListener("loadedmetadata", update);
    this.audio.addEventListener("durationchange", update);

    // 立即同步一次，避免错过已经触发的 metadata 事件
    update();
  }

  offProgress() {
    if (this.onTimeUpdateListener) {
      this.audio.removeEventListener("timeupdate", this.onTimeUpdateListener);
      this.audio.removeEventListener(
        "loadedmetadata",
        this.onTimeUpdateListener,
      );
    }

    if (this.onDurationChangeListener) {
      this.audio.removeEventListener(
        "durationchange",
        this.onDurationChangeListener,
      );
    }

    this.onTimeUpdateListener = null;
    this.onDurationChangeListener = null;
  }

  constructor() {
    this.audio = new Audio();
    this.audio.preload = "auto";
  }

  /**
   * 销毁实例
   */
  destroy() {
    this.off();

    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
  }
}

export const audioAdapter = new AudioAdapter();
