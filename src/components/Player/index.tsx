import {
  PLAY_MODE,
  PLAY_MODE_OPTIONS,
  QUALITY_OPTIONS,
  type PlayModeType,
  type QualityType,
} from "@/constant";
import { useAmplitude } from "@/hooks/useAmplitude";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { downloadLyrics, downloadMusic } from "@/utils/download";
import {
  AArrowDown,
  AudioLines,
  CloudDownload,
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useEffectEvent, useRef } from "react";
import { PlayList } from "../PlayList";
import { amplitudeAdapter } from "@/utils/AmplitudeAdapter";
import { Lyrics } from "../Lyrics";
import { MoreMenu } from "@/baseUi/MoreMenu";
import type { Song } from "amplitudejs";
import { cn } from "@/utils/cn";
import { usePlayeListStore } from "@/stores/usePlayListStore";
import { useShallow } from "zustand/react/shallow";
export type PlayerRef = {
  onAddDefaultPlaylist: (musicList: Song[]) => void;
};

export function Player() {
  const {
    quality,
    playMode,
    playingSong,
    isPlaying,
    volume,
    setQuality,
    setVolume,
    setPlayMode,
    setIsPlaying,
    togglePlayback,
    next,
    prev,
  } = usePlayerStore(
    useShallow((state) => {
      return {
        quality: state.quality,
        playMode: state.playMode,
        playingSong: state.playingSong,
        isPlaying: state.isPlaying,
        volume: state.volume,
        setQuality: state.setQuality,
        setVolume: state.setVolume,
        setPlayMode: state.setPlayMode,
        setIsPlaying: state.setIsPlaying,
        togglePlayback: state.togglePlayback,
        next: state.next,
        prev: state.prev,
      };
    }),
  );
  const { isFavoriteSong, toggleFavoriteSong } = usePlayeListStore(
    useShallow((state) => {
      return {
        favoriteSongs: state.favoriteSongs,
        isFavoriteSong: state.isFavoriteSong,
        toggleFavoriteSong: state.toggleFavoriteSong,

      };
    }),
  );
  const songPlayedProgressRef = useRef<HTMLProgressElement>(null);
  const { initialized } = useAmplitude({
    onPlaying: () => {
      setIsPlaying(true);
    },
    onPause: () => {
      setIsPlaying(false);
    },
    onEnded: () => {
      next({ reason: "ended" });
    },
  });

  const handleProgressClick = useEffectEvent((event: MouseEvent) => {
    const progress = songPlayedProgressRef.current;
    if (!progress || !initialized) return;
    const rect = progress.getBoundingClientRect();
    // 计算点击位置百分比
    const percentage = Math.min(
      100,
      Math.max(0, ((event.clientX - rect.left) / rect.width) * 100),
    );
    amplitudeAdapter.setSongPlayedPercentage(percentage);
  });

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const volume = Number(event.target.value);
    setVolume(volume);
    amplitudeAdapter.setVolume(volume / 100);
  };

  const handleQualityChange = (quality: QualityType) => {
    setQuality(quality);
  };

  const handleDownloadMusic = () => {
    const { name = "", artist = "", url = "" } = playingSong ?? {};
    if (url) {
      downloadMusic(url as string, (name + "-" + artist) as string);
    }
  };

  const handleDownloadLyrics = async () => {
    const { name = "", artist = "", lyrics } = playingSong ?? {};
    if (lyrics) {
      downloadLyrics(lyrics as string, (name + "-" + artist) as string);
    }
  };

  const handlePlayModeChange = (playMode: PlayModeType) => {
    setPlayMode(playMode);
  };

  useEffect(() => {
    const progress = songPlayedProgressRef.current;
    if (!progress) return;

    progress.addEventListener("click", handleProgressClick);

    return () => {
      progress.removeEventListener("click", handleProgressClick);
    };
  }, []);

  const qualityItems = QUALITY_OPTIONS.map((item) => {
    const { value, label } = item;
    return {
      key: value,
      label: label,
      active: value === quality,
      onClick: () => {
        handleQualityChange(value);
      },
    };
  });

  const handleAddToFavorite = () => {
    if (playingSong) {
      toggleFavoriteSong(playingSong);
    }
  };

  const isFavorite = isFavoriteSong(playingSong as Song);

  return (
    <div className="player-section">
      <div className="current-song relative flex items-center justify-between">
        <div className="flex flex-col items-center justify-center w-[50%]">
          <div className="flex-col items-center justify-center w-full">
            <div className="current-cover-container">
              <img
                className={`current-cover ${isPlaying ? "animate-record-spin" : "animate-record-spin paused"}`}
                src={
                  playingSong?.cover_art_url ||
                  "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
                }
                alt="专辑封面"
              />
            </div>
            <div className="current-info flex-col flex  flex-1 gap-1 justify-center h-12">
              <span className="text-center line-clamp-2">{playingSong?.name}</span>
              <span className="text-[12px]! text-center line-clamp-2">
                {playingSong?.artist}
              </span>
            </div>
          </div>
          <div className="progress-container w-full flex flex-col gap-0.5">
            <div className="time-info">
              <span className="current-time">
                <span className="amplitude-current-minutes">00</span>:
                <span className="amplitude-current-seconds">00</span>
              </span>
              <span className="duration">
                <span className="amplitude-duration-minutes">00</span>:
                <span className="amplitude-duration-seconds">00</span>
              </span>
            </div>
            <progress
              className="amplitude-song-played-progress w-full custom-progress cursor-pointer"
              ref={songPlayedProgressRef}
            ></progress>
          </div>
          <div className="flex items-center justify-between py-3 gap-4">
            <button className="control-btn small" onClick={() => prev()}>
              <SkipBack fill="#A99AA1" size={18} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="control-btn play-btn"
              aria-label={isPlaying ? "暂停" : "播放"}
              disabled={!initialized}
              onClick={() => togglePlayback()}
            >
              {isPlaying ? (
                <Pause fill="#A99AA1" size={28} strokeWidth={2} />
              ) : (
                <Play fill="#A99AA1" size={28} strokeWidth={2} />
              )}
            </button>
            <button className="control-btn small" onClick={() => next()}>
              <SkipForward fill="#A99AA1" size={18} strokeWidth={2} />
            </button>
          </div>
          <div className="flex items-center justify-between flex-1 w-full">
            <div className="volume-container relative  p-1 hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c]">
              <span className="cursor-pointer">
                {volume > 0 && volume < 80 && <Volume1 size={14} />}
                {volume >= 80 && <Volume2 size={14} />}
                {volume === 0 && <VolumeX size={14} />}
              </span>
              <div className="volume-slider-container">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={volume}
                  className="cursor-pointer volume-slider"
                  style={
                    {
                      writingMode: "vertical-lr",
                      direction: "rtl",
                      "--progress": `${volume}%`,
                    } as React.CSSProperties
                  }
                  onChange={handleVolumeChange}
                />
              </div>
            </div>
            <MoreMenu
              placement="top-center"
              items={PLAY_MODE_OPTIONS.map((item) => {
                const { value, label } = item;
                return {
                  key: value,
                  label: label,
                  active: value === playMode,
                  onClick: () => {
                    handlePlayModeChange(value);
                  },
                };
              })}
              classNames={{
                popup: "min-w-[80px]",
              }}
            >
              <span
                className="flex items-center  p-1 hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c]"
                title="播放模式"
              >
                {playMode === PLAY_MODE.shuffle && <Shuffle size={14} />}
                {playMode === PLAY_MODE.sequence && <Repeat size={14} />}
                {playMode === PLAY_MODE.single && <Repeat1 size={14} />}
              </span>
            </MoreMenu>

            <div
              className="cursor-pointer  p-1  hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c]"
              onClick={handleDownloadMusic}
              title="下载歌曲"
            >
              <CloudDownload size={14} />
            </div>
            <div
              className="cursor-pointer p-1  hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c] text-sm"
              onClick={handleDownloadLyrics}
              title="下载歌词"
            >
              <AArrowDown size={18} />
            </div>

            <MoreMenu
              placement="top-center"
              items={qualityItems}
              classNames={{
                popup: "min-w-[80px]",
              }}
            >
              <span
                className="flex items-center  p-1 hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c]"
                title="音质设置"
              >
                <AudioLines size={18} />
              </span>
            </MoreMenu>

            <div
              className={cn(
                `cursor-pointer p-1  hover:bg-gray-500/20 rounded-md hover:text-[#03dd6c] text-sm`,
                isFavorite ? "text-[#03dd6c]" : "",
              )}
              onClick={handleAddToFavorite}
              title={isFavorite ? "取消收藏" : "添加到收藏"}
            >
              <Heart size={18} fill={isFavorite ? "#03dd6c" : "transparent"} />
            </div>
          </div>
        </div>
        <div className="flex-1 flex-col h-full w-[50%]">
          {initialized && <Lyrics />}
        </div>
      </div>

      <PlayList />
    </div>
  );
}
