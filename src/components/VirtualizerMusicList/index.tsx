import { MoreMenu, type MenuItem } from "@/baseUi/MoreMenu";
import { PLAY_LIST_KEY, type PlayListKeyType } from "@/constant";
import { usePlayeListStore } from "@/stores/usePlayListStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { cn } from "@/utils/cn";
import {
  downloadLyrics,
  downloadLyricsById,
  downloadMusicById,
} from "@/utils/download";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useLockFn } from "ahooks";
import type { Song } from "amplitudejs";
import {
  ArrowDownFromLine,
  Download,
  Ellipsis,
  Headphones,
  Heart,
  Pause,
  Play,
} from "lucide-react";
import { Empty } from "../Empty";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { toast } from "@/utils/toast";

const SONG_ROW_HEIGHT = 32;
const SONG_ROW_GAP = 8;

export type VirtualizerMusicListRef = {
  scrollToIndex: (index: number) => void;
} | null;

type VirtualizerMusicListProps = {
  ref?: React.RefObject<VirtualizerMusicListRef>;
  songs: Song[];
  playlistKey?: PlayListKeyType;
  onPlaySong: (song: Song) => void;
  emptyTitle?: string | React.ReactNode;
  scrollToPlayingSong?: boolean;
  customizeMenuItems?: (song: Song, defaultItems: MenuItem[]) => MenuItem[];
};

export function VirtualizerMusicList({
  ref,
  songs,
  playlistKey = PLAY_LIST_KEY.DEFAULT,
  onPlaySong,
  emptyTitle,
  scrollToPlayingSong = false,
  customizeMenuItems,
}: VirtualizerMusicListProps) {
  const playSongId = usePlayerStore((state) =>
    state.playingPlaylistKey === playlistKey
      ? state.playingSong?.id
      : undefined,
  );
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const favoriteSongs = usePlayeListStore((state) => state.favoriteSongs);
  const toggleFavoriteSong = usePlayeListStore(
    (state) => state.toggleFavoriteSong,
  );
  const favoriteSongIds = useMemo(
    () => new Set(favoriteSongs.map(({ id }) => id)),
    [favoriteSongs],
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const getSongKey = useCallback(
    (index: number) => songs[index]?.id ?? `missing-${index}`,
    [songs],
  );
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLLIElement>({
    count: songs.length,
    getScrollElement: () => scrollRef.current,
    getItemKey: getSongKey,
    estimateSize: () => SONG_ROW_HEIGHT,
    gap: SONG_ROW_GAP,
    overscan: 5,
  });
  const activeSongIndex = useMemo(
    () =>
      scrollToPlayingSong
        ? songs.findIndex((song) => song.id === playSongId)
        : -1,
    [songs, playSongId, scrollToPlayingSong],
  );

  useEffect(() => {
    if (activeSongIndex >= 0) {
      virtualizer.scrollToIndex(activeSongIndex, {
        align: "auto",
        // smooth 带动画效果
        behavior: "instant",
      });
    }
  }, [activeSongIndex, playSongId, virtualizer]);

  const handleDownloadMusic = useLockFn(
    async ({ id, name = "", artist = "", media_resource = "" }: Song) => {
      const toastId = toast.loading({
        description: "正在获取下载信息...",
      });
      try {
        await downloadMusicById({ id, name, artist, media_resource });
      } catch (error) {
        console.error("下载歌曲失败", error);
        toast.error({
          description: "下载歌曲失败",
        });
      } finally {
        toast.close(toastId);
      }
    },
  );
  const handleDownloadLyrics = useLockFn(async (song: Song) => {
    const { name = "", artist = "", lyrics = "" } = song;
    if (lyrics) {
      downloadLyrics(lyrics as string, (name + "-" + artist) as string);
      return;
    }
    const toastId = toast.loading({
      description: "正在获取下载信息...",
    });
    try {
      await downloadLyricsById(song);
    } catch (error) {
      console.error("下载歌词失败", error);
      toast.error({
        description: "下载歌词失败",
      });
    } finally {
      toast.close(toastId);
    }
  });

  useImperativeHandle(ref, () => ({
    scrollToIndex: (index: number) => {
      virtualizer.scrollToIndex(index, {
        align: "auto",
        behavior: "instant",
      });
    },
  }));

  return (
    <div
      ref={scrollRef}
      className="min-h-0 min-w-0 flex-1 overflow-y-auto padding-bottom-tab"
    >
      {songs.length === 0 ? (
        emptyTitle && <Empty title={emptyTitle} className="h-full" />
      ) : (
        <ul
          role="list"
          className="relative"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map(({ key, index, start, size }) => {
            const song = songs[index];
            if (!song) return null;

            const { id, name, artist } = song;
            const isFavorite = favoriteSongIds.has(id);
            const isActive = playSongId === id;
            const isPlayingSong = isActive && isPlaying;
            let songTitle = `${name}`;
            if (artist) {
              songTitle += `- ${artist}`;
            }
            const menuItems: MenuItem[] = [
              {
                key: "play",
                label: isPlayingSong ? "暂停播放" : "立即播放",
                icon: isPlayingSong ? (
                  <Pause size={14} strokeWidth={2} />
                ) : (
                  <Play size={14} strokeWidth={2} />
                ),
                onClick: () => onPlaySong(song),
              },
              {
                key: "favorite",
                label: isFavorite ? "取消收藏" : "添加到收藏",
                icon: (
                  <Heart
                    size={14}
                    fill={isFavorite ? "var(--app-theme-color)" : "transparent"}
                    className={
                      isFavorite ? "text-[var(--app-theme-color)]" : undefined
                    }
                  />
                ),
                onClick: () => toggleFavoriteSong(song),
              },
              {
                key: "download",
                label: "下载歌曲",
                icon: <Download size={14} />,
                onClick: () => handleDownloadMusic(song),
              },
              {
                key: "download-lyrics",
                label: "下载歌词",
                icon: <ArrowDownFromLine size={14} />,
                onClick: () => handleDownloadLyrics(song),
              },
            ];

            return (
              <li
                key={key}
                aria-posinset={index + 1}
                aria-setsize={songs.length}
                style={{ top: start, height: size }}
                className={cn(
                  "absolute inset-x-0 flex items-center justify-between gap-1.5 px-1.5 py-1 hover:bg-[#FFF]/10 rounded-[4px] cursor-pointer group/music-item",
                  isActive && "bg-[#FFF]/10",
                )}
                onDoubleClick={() => onPlaySong(song)}
              >
                {isPlayingSong ? (
                  <span className="group-hover/music-item:hidden! w-[18px] h-[18px] flex items-center justify-center">
                    <Headphones size={14} />
                  </span>
                ) : (
                  <span className="flex items-center justify-center shrink-0 group-hover/music-item:hidden w-[18px] h-[18px]">
                    {index + 1}
                  </span>
                )}
                <button
                  type="button"
                  className="shrink-0 px-1! py-0.5! rounded-[4px] cursor-pointer group-hover/music-item:block hidden w-[18px] h-[18px] hover:opacity-80 flex items-center justify-center"
                  title={isPlayingSong ? "暂停" : "播放"}
                  onClick={() => onPlaySong(song)}
                >
                  {isPlayingSong ? (
                    <Pause fill="#A99AA1" size={14} strokeWidth={2} />
                  ) : (
                    <Play fill="#A99AA1" size={14} strokeWidth={2} />
                  )}
                </button>

                <span className="flex-1 min-w-0 truncate" title={songTitle}>
                  {songTitle}
                </span>
                <MoreMenu
                  placement="bottom-end"
                  items={customizeMenuItems?.(song, menuItems) ?? menuItems}
                >
                  <span className="shrink-0 px-1! py-0.5! rounded-[4px] cursor-pointer w-[20px] h-[20px] hover:bg-[#FFF]/10 hover:text-[var(--app-theme-color)]">
                    <Ellipsis fill="#A99AA1" size={14} strokeWidth={2} />
                  </span>
                </MoreMenu>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
