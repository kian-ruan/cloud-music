import {
  PLAY_MODE,
  PLAY_MODE_OPTIONS,
  QUALITY,
  QUALITY_OPTIONS,
  type PlayModeType,
  type QualityType,
} from "@/constant";
import { useAmplitude } from "@/hooks/useAmplitude";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { downloadLyrics, downloadMusicById } from "@/utils/download";
import {
  ArrowDownFromLine,
  ChevronDown,
  Download,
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
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { PlayList } from "../PlayList";
import { audioAdapter } from "@/utils/AudioAdapter";
import { Lyrics } from "../Lyrics";
import { MoreMenu } from "@/baseUi/MoreMenu";
import { cn } from "@/utils/cn";
import { usePlayeListStore } from "@/stores/usePlayListStore";
import { useShallow } from "zustand/react/shallow";
import { useLockFn } from "ahooks";
import { toast } from "@/utils/toast";
import { buildMusicCoverUrl, formatTime, isMobileDevice } from "@/utils";
import { DEFAULT_IMG } from "@/constant/config";
import { Images } from "../Image";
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
    retryPlayingSong,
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
        retryPlayingSong: state.retryPlayingSong,
      };
    }),
  );
  const [progress, setProgress] = useState({
    currentTime: 0,
    duration: 0,
    remainingTime: 0,
    percentage: 0,
  });

  const [buffProgress, setBuffProgress] = useState(0);

  const qualityLabel = QUALITY_OPTIONS.find(
    (item) => item.value === quality,
  )?.label;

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
    onError: (e: MediaError) => {
      console.error("Amplitude MediaError", e);
      void retryPlayingSong();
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
    audioAdapter.setSongPlayedPercentage(percentage);
  });

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const volume = Number(event.target.value);
    setVolume(volume);
  };

  const handleQualityChange = (quality: QualityType) => {
    if (
      ([QUALITY.exhigh, QUALITY.lossless] as QualityType[]).includes(quality) &&
      isMobileDevice()
    ) {
      const label = QUALITY_OPTIONS.find(
        (item) => item.value === quality,
      )?.label;
      toast.info({
        description: `当前已切换 ${label}，请注意流量消耗情况`,
      });
    }
    setQuality(quality);
  };

  const handleDownloadMusic = useLockFn(async () => {
    const toastId = toast.loading({
      description: "正在获取下载信息...",
    });
    try {
      await downloadMusicById(playingSong as Song);
    } catch (error) {
      console.error("下载歌曲失败", error);
      toast.error({
        description: "下载歌曲失败",
      });
    } finally {
      toast.close(toastId);
    }
  });

  const handleDownloadLyrics = useLockFn(async () => {
    const { name = "", artist = "", lyrics } = playingSong ?? {};
    if (lyrics) {
      downloadLyrics(lyrics as string, (name + "-" + artist) as string);
    } else {
      toast.error({
        description: "下载歌词失败",
      });
    }
  });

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

  const handleToggleVolume = () => {
    setVolume(volume === 0 ? 100 : 0);
  };

  const handleAddToFavorite = () => {
    if (playingSong) {
      toggleFavoriteSong(playingSong);
    }
  };

  const isFavorite = isFavoriteSong(playingSong as Song);

  const coverUrl = useMemo(() => {
    if (playingSong?.cover_art_url) {
      return buildMusicCoverUrl({
        baseUrl: playingSong.cover_art_url,
        params: {
          size: 300,
        },
      });
    }
    return DEFAULT_IMG;
  }, [playingSong?.cover_art_url]);

  useEffect(() => {
    audioAdapter.onProgress(setProgress);
    // 缓冲进度
    audioAdapter.onBufferProgress((progress) => {
      const progressNumber = Number(progress.percentage.toFixed(2));
      setBuffProgress(progressNumber);
    });
    return () => {
      audioAdapter.offProgress();
      audioAdapter.offBufferProgress();
    };
  }, []);

  return (
    <>
      <div className="current-song relative flex items-center justify-between">
        <div className="flex flex-col items-center justify-center w-[50%]">
          <div className="flex-col items-center justify-center w-full">
            <div className="current-cover-container mb-3">
              <Images
                className={`current-cover`}
                src={coverUrl}
                alt="专辑封面"
              />
            </div>
            <div className="current-info flex-col flex  flex-1 gap-1 justify-center mb-2">
              <span className="text-center whitespace-nowrap text-ellipsis overflow-hidden">
                {playingSong?.name}
              </span>
              <span className="text-[12px]! text-center whitespace-nowrap text-ellipsis overflow-hidden">
                {playingSong?.artist}
              </span>
            </div>
          </div>
          <div className="progress-container w-full flex flex-col gap-0.5">
            <div className="time-info">
              <span className="current-time">
                {formatTime(progress.currentTime)}
              </span>
              <span className="duration">{formatTime(progress.duration)}</span>
            </div>

            <div className="audio-progress relative h-1.5 rounded-[10px] overflow-hidden">
              <div
                className="audio-progress-buffer absolute left-0 top-0 z-1"
                style={{ width: `${buffProgress}%` }}
              ></div>
              <progress
                className="w-full cursor-pointer absolute left-0 top-0 z-2 cu"
                value={progress.percentage}
                max={100}
                ref={songPlayedProgressRef}
              ></progress>
            </div>
          </div>
          <div className="flex items-center justify-between py-3 gap-4">
            <button className="control-btn small" onClick={() => prev()}>
              <SkipBack fill="#A99AA1" size={16} strokeWidth={2} />
            </button>
            <button
              type="button"
              className="control-btn play-btn"
              aria-label={isPlaying ? "暂停" : "播放"}
              disabled={!initialized}
              onClick={() => togglePlayback()}
            >
              {isPlaying ? (
                <Pause fill="#A99AA1" size={18} strokeWidth={2} />
              ) : (
                <Play fill="#A99AA1" size={18} strokeWidth={2} />
              )}
            </button>
            <button className="control-btn small" onClick={() => next()}>
              <SkipForward fill="#A99AA1" size={16} strokeWidth={2} />
            </button>
          </div>
          <div className="flex items-center justify-between flex-1 w-full">
            <div className="volume-container relative  p-1 hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color)">
              <span
                className="cursor-pointer"
                title="音量调节"
                onClick={handleToggleVolume}
              >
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
                className="flex items-center  p-1 hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color)"
                title="播放模式"
              >
                {playMode === PLAY_MODE.shuffle && <Shuffle size={14} />}
                {playMode === PLAY_MODE.sequence && <Repeat size={14} />}
                {playMode === PLAY_MODE.single && <Repeat1 size={14} />}
              </span>
            </MoreMenu>

            <div
              className="cursor-pointer  p-1  hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color)"
              onClick={handleDownloadMusic}
              title="下载歌曲"
            >
              <Download size={14} />
            </div>
            <div
              className="cursor-pointer p-1  hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color) text-sm"
              onClick={handleDownloadLyrics}
              title="下载歌词"
            >
              <ArrowDownFromLine size={14} />
            </div>

            <MoreMenu
              placement="top-center"
              items={qualityItems}
              classNames={{
                popup: "min-w-[80px]",
              }}
            >
              <span
                className="flex items-center  p-1 hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color) text-[12px] whitespace-nowrap"
                title="音质设置"
              >
                {qualityLabel}
                <ChevronDown size={14} />
              </span>
            </MoreMenu>

            <div
              className={cn(
                `cursor-pointer p-1  hover:bg-gray-500/20 rounded-md hover:text-(--app-theme-color) text-sm`,
                isFavorite ? "text-(--app-theme-color)" : "",
              )}
              onClick={handleAddToFavorite}
              title={isFavorite ? "取消收藏" : "添加到收藏"}
            >
              <Heart
                size={14}
                fill={isFavorite ? "var(--app-theme-color)" : "transparent"}
              />
            </div>
          </div>
        </div>
        <div className="flex-1 flex-col h-full w-[50%]">
          {initialized && <Lyrics />}
        </div>
      </div>

      <PlayList />
    </>
  );
}
