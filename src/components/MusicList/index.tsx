import { usePlayerStore } from "@/stores/usePlayerStore";
import type { Song } from "amplitudejs";
import { ListPlus, X } from "lucide-react";
import { Loading } from "../Loading";
import {
  VirtualizerMusicList,
  type VirtualizerMusicListRef,
} from "../VirtualizerMusicList";
import { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

type MusicListProps = {
  musicList?: Song[];
  loading?: boolean;
  listTitle?: string;
  onPlayMusic: (song: Song) => void;
  onAddAllToPlaylist: (songs: Song[]) => void;
  onClearListTitle?: () => void;
};

export function MusicList(props: MusicListProps) {
  const {
    musicList = [],
    listTitle,
    loading,
    onPlayMusic,
    onAddAllToPlaylist,
    onClearListTitle,
  } = props;
  const addNextSong = usePlayerStore((state) => state.addNextSong);

  const virtualizerRef = useRef<VirtualizerMusicListRef>(null);

  useEffect(() => {
    virtualizerRef?.current?.scrollToIndex(0);
  }, [musicList]);

  return (
    <div className="flex flex-col h-full relative">
      {loading && <Loading className="z-10 mt-1.5" />}
      <div className="pb-2 flex items-center justify-between gap-2">
        <div className="shrink-0 whitespace-nowrap">歌曲列表</div>
        {listTitle && (
          <div className="flex flex-1 overflow-hidden text-ellipsis pr-3">
            <span
              className={cn(
                `block  whitespace-nowrap overflow-hidden text-ellipsis text-[#a99aa1]/[70%]  items-center  bg-white/10  px-1.5 text-[12px]`,
                onClearListTitle
                  ? "rounded-tl-[4px] rounded-bl-[4px]"
                  : "rounded-[4px]",
              )}
            >
              {listTitle}
            </span>{" "}
            {onClearListTitle && (
              <span
                className="flex items-center bg-white/10 rounded-tr-[4px] rounded-br-[4px] pr-1 cursor-pointer"
                onClick={onClearListTitle}
              >
                <X size={12} />
              </span>
            )}
          </div>
        )}
        {musicList.length > 0 && (
          <div
            className="text-[var(--app-theme-color)]/[75%] cursor-pointer text-[12px] hover:underline shrink-0"
            onClick={() => onAddAllToPlaylist(musicList)}
          >
            加入播放列表
          </div>
        )}
      </div>

      <VirtualizerMusicList
        ref={virtualizerRef}
        songs={musicList}
        onPlaySong={onPlayMusic}
        emptyTitle={
          loading ? undefined : (
            <div className="flex flex-col items-center justify-center gap-0.5">
              <div>歌曲列表为空</div>
            </div>
          )
        }
        customizeMenuItems={(song, items) => {
          let newItems = [...items];
          newItems.splice(1, 0, {
            key: "next",
            label: "加入播放列表",
            icon: <ListPlus size={15} />,
            onClick: () => addNextSong(song),
          });
          return newItems;
        }}
      />
    </div>
  );
}
