import Amplitude, { type AmplitudeConfig, type Song } from "amplitudejs";

class AmplitudeAdapter {
  playNow(song: Song) {
    Amplitude.playNow(song);
  }

  pause() {
    Amplitude.pause();
  }

  play() {
    Amplitude.play();
  }

  setVolume(volume: number) {
    Amplitude.getAudio().volume = volume;
  }

  initialize(params: AmplitudeConfig) {
    Amplitude.init({
      ...params,
      songs: [],
      volume_increment: 10,
      volume_decrement: 10,
      continue_next: false,
      delay: 0,
    });
  }
  setSongPlayedPercentage(percentage: number) {
    Amplitude.setSongPlayedPercentage(percentage);
  }

  getAudio() {
    return Amplitude.getAudio();
  }
  on(params: {
    onPlay?: () => void;
    onPause?: () => void;
    onEnded?: () => void;
    onPlaying?: () => void;
    onWaiting?: () => void;
  }) {
    const { onPlay, onPause, onEnded, onPlaying, onWaiting } = params;
    const audio = this.getAudio();
    if (!audio) {
      return;
    }
    audio.addEventListener("play", () => {
      onPlay?.();
    });

    audio.addEventListener("pause", () => {
      onPause?.();
    });

    audio.addEventListener("ended", () => {
      // Amplitude 会先用定时器停止旧音频，等它执行后再开始下一首。
      if (onEnded) setTimeout(onEnded, 0);
    });

    audio.addEventListener("playing", () => {
      onPlaying?.();
    });

    audio.addEventListener("waiting", () => {
      onWaiting?.();
    });

  
  }
}

export const amplitudeAdapter = new AmplitudeAdapter();
