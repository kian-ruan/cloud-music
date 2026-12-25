import { usePlayerStore } from "@/stores/usePlayerStore";
import { useShallow } from "zustand/react/shallow";
import { Clock, Heart, ListMusic, Trash2 } from "lucide-react";
import { cn } from "@/utils/cn";
import {
  PLAY_LIST_ITEMS,
  PLAY_LIST_KEY,
  type PlayListKeyType,
} from "@/constant";
import { usePlayeListStore } from "@/stores/usePlayListStore";
import { VirtualizerMusicList } from "../VirtualizerMusicList";
import { useState } from "react";

export function PlayList() {
  const [activePlayListKey, setActivePlayListKey] = useState<PlayListKeyType>(
    () => usePlayerStore.getState().playingPlaylistKey,
  );
  const { songs, playSong, removeSong, clearSongs } = usePlayerStore(
    useShallow((state) => {
      return {
        songs: state.songs,
        playSong: state.playSong,
        removeSong: state.removeSong,
        clearSongs: state.clearSongs,
      };
    }),
  );
  const {
    favoriteSongs,
    historySongs,
    removeHistorySong,
    clearFavoriteSongs,
    clearHistorySongs,
  } = usePlayeListStore(
    useShallow((state) => {
      return {
        favoriteSongs: state.favoriteSongs,
        historySongs: state.historySongs,
        removeHistorySong: state.removeHistorySong,
        clearFavoriteSongs: state.clearFavoriteSongs,
        clearHistorySongs: state.clearHistorySongs,
      };
    }),
  );
  const playListSongs =
    activePlayListKey === PLAY_LIST_KEY.FAVORITE
      ? favoriteSongs
      : activePlayListKey === PLAY_LIST_KEY.HISTORY
        ? historySongs
        : songs;

  const handleDeleteList = () => {
    if (activePlayListKey === PLAY_LIST_KEY.FAVORITE) {
      clearFavoriteSongs();
    } else if (activePlayListKey === PLAY_LIST_KEY.HISTORY) {
      clearHistorySongs();
    } else if (activePlayListKey === PLAY_LIST_KEY.DEFAULT) {
      clearSongs();
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#FFF]/4 rounded-[8px] px-2 mt-3 overflow-hidden select-none">
      <div className="flex min-h-0 gap-2 flex-1 w-full py-2">
        <div className="flex flex-col w-[130px] gap-2 h-full border-r border-[#FFFF]/10  pr-2 overflow-y-hidden">
          {PLAY_LIST_ITEMS.map((item) => {
            const isActive = activePlayListKey === item.key;
            const { key, label } = item;
            return (
              <div
                key={key}
                className={cn(
                  `flex gap-1 items-center p-2 cursor-pointer hover:bg-[#FFF]/10 rounded-[4px]`,
                  isActive ? "bg-[#FFF]/10" : "",
                )}
                onClick={() => setActivePlayListKey(key)}
              >
                {key === PLAY_LIST_KEY.FAVORITE && (
                  <Heart
                    size={16}
                    className={cn(isActive ? "text-[#03dd6c]" : "")}
                  />
                )}
                {key === PLAY_LIST_KEY.HISTORY && (
                  <Clock
                    size={16}
                    className={cn(isActive ? "text-[#03dd6c]" : "")}
                  />
                )}
                {key === PLAY_LIST_KEY.DEFAULT && (
                  <ListMusic
                    size={16}
                    className={cn(isActive ? "text-[#03dd6c]" : "")}
                  />
                )}
                <span className={cn(isActive ? "text-[#03dd6c]" : "")}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col flex-1">
          {playListSongs.length > 0 && (
            <div className="flex justify-between">
              <span></span>
              <span
                className="text-[12px] text-red-400 py-1 px-2 cursor-pointer rounded-md hover:underline"
                onClick={handleDeleteList}
              >
                删除列表
              </span>
            </div>
          )}

          <VirtualizerMusicList
            key={activePlayListKey}
            songs={playListSongs}
            playlistKey={activePlayListKey}
            onPlaySong={(song) =>
              playSong(song, { playlistKey: activePlayListKey })
            }
            emptyTitle="歌曲列表为空"
            scrollToPlayingSong
            customizeMenuItems={(song, items) => {
              if (activePlayListKey === PLAY_LIST_KEY.FAVORITE) return items;

              const isHistory = activePlayListKey === PLAY_LIST_KEY.HISTORY;
              return [
                ...items,
                { key: "divider", type: "divider" },
                {
                  key: "delete",
                  label: "移除歌曲",
                  icon: <Trash2 size={15} />,
                  danger: true,
                  onClick: () =>
                    (isHistory ? removeHistorySong : removeSong)(song),
                },
              ];
            }}
          />
        </div>
      </div>
    </div>
  );
}
