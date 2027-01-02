
interface AudioSong {
  url: string;
}

interface AudioProgress {
  currentTime: number;
  duration: number;
  remainingTime: number;
  percentage: number;
}

interface AudioBufferProgress {
  /** 缓冲区间起始时间 */
  start: number;

  /** 缓冲区间结束时间 */
  end: number;

  /** 缓冲百分比 */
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

  private errorListener: (() => void) | null = null;

  private onTimeUpdateListener: (() => void) | null = null;
  private onDurationChangeListener: (() => void) | null = null;
  private onBufferProgressListener: (() => void) | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = "auto";
  }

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

    await audio.play();

    return audio;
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
    this.off();

    this.listeners = { ...params };

    const {
      onPlay,
      onPause,
      onEnded,
      onPlaying,
      onWaiting,
      onError,
    } = this.listeners;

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
      this.errorListener = () => {
        if (this.audio.error) {
          onError(this.audio.error);
        }
      };

      this.audio.addEventListener("error", this.errorListener);
    }
  }

  /**
   * 移除事件监听
   */
  off() {
    const {
      onPlay,
      onPause,
      onEnded,
      onPlaying,
      onWaiting,
    } = this.listeners;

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

    if (this.errorListener) {
      this.audio.removeEventListener("error", this.errorListener);
      this.errorListener = null;
    }

    this.listeners = {};
  }

  /**
   * 监听播放进度
   */
  onProgress(callback: (progress: AudioProgress) => void) {
    this.offProgress();

    const update = () => {
      const { currentTime, duration } = this.audio;

      const validDuration = Number.isFinite(duration) ? duration : 0;

      callback({
        currentTime,
        duration: validDuration,
        remainingTime: Math.max(0, validDuration - currentTime),
        percentage: validDuration
          ? (currentTime / validDuration) * 100
          : 0,
      });
    };

    this.onTimeUpdateListener = update;
    this.onDurationChangeListener = update;

    this.audio.addEventListener("timeupdate", update);
    this.audio.addEventListener("loadedmetadata", update);
    this.audio.addEventListener("durationchange", update);

    // 立即同步一次
    update();
  }

  /**
   * 取消播放进度监听
   */
  offProgress() {
    if (this.onTimeUpdateListener) {
      this.audio.removeEventListener("timeupdate", this.onTimeUpdateListener);
      this.audio.removeEventListener("loadedmetadata", this.onTimeUpdateListener);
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

  /**
   * 监听音频缓冲进度
   */
  onBufferProgress(callback: (progress: AudioBufferProgress) => void) {
    this.offBufferProgress();

    const update = () => {
      const { audio } = this;
      const duration = audio.duration;
      const buffered = audio.buffered;

      if (
        !Number.isFinite(duration) ||
        duration <= 0 ||
        buffered.length === 0
      ) {
        callback({
          start: 0,
          end: 0,
          percentage: 0,
        });
        return;
      }

      const currentTime = audio.currentTime;

      // 优先获取当前播放位置所在的缓冲区间
      let rangeIndex = -1;

      for (let i = 0; i < buffered.length; i++) {
        if (
          currentTime >= buffered.start(i) &&
          currentTime <= buffered.end(i)
        ) {
          rangeIndex = i;
          break;
        }
      }

      // 如果当前播放位置不在缓冲区间，取最后一个缓冲区间
      if (rangeIndex === -1) {
        rangeIndex = buffered.length - 1;
      }

      const start = buffered.start(rangeIndex);
      const end = buffered.end(rangeIndex);

      callback({
        start,
        end,
        percentage: Math.min(100, (end / duration) * 100),
      });
    };

    this.onBufferProgressListener = update;

    this.audio.addEventListener("progress", update);
    this.audio.addEventListener("loadedmetadata", update);
    this.audio.addEventListener("durationchange", update);
    this.audio.addEventListener("timeupdate", update);

    // 立即同步一次
    update();
  }

  /**
   * 取消缓冲进度监听
   */
  offBufferProgress() {
    if (!this.onBufferProgressListener) return;

    this.audio.removeEventListener(
      "progress",
      this.onBufferProgressListener,
    );

    this.audio.removeEventListener(
      "loadedmetadata",
      this.onBufferProgressListener,
    );

    this.audio.removeEventListener(
      "durationchange",
      this.onBufferProgressListener,
    );

    this.audio.removeEventListener(
      "timeupdate",
      this.onBufferProgressListener,
    );

    this.onBufferProgressListener = null;
  }

  /**
   * 销毁实例
   */
  destroy() {
    this.off();
    this.offProgress();
    this.offBufferProgress();

    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
  }
}

export const audioAdapter = new AudioAdapter();
