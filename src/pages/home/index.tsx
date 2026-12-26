import { useState } from "react";
import { Player } from "@/components/Player";
import { MusicList } from "@/components/MusicList";
import { Category } from "@/components/Category";
import { SearchMusic } from "@/components/Search";
import { usePlayerStore } from "@/stores/usePlayerStore";
import type { Song } from "amplitudejs";
import { toast } from "@/utils/toast";
import { MusicLogo } from "@/components/Logo";
import { useShallow } from "zustand/react/shallow";
import "./style.less";

export function Home() {
  const [categoryName, setCategoryName] = useState<string>("");
  const [musicList, setMusicList] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const { addSongs, playSong, isPlaying } = usePlayerStore(useShallow((state) => {
    return {
      addSongs: state.addSongs,
      playSong: state.playSong,
      isPlaying: state.isPlaying,
    };
  }));

  const onAddAllToPlaylist = (musicList: Song[]) => {
    const addibleSongsCount = addSongs(musicList);
    toast.success({
      description: `${addibleSongsCount}首歌曲已添加到播放列表`,
    });
  };
  const handleSearchComplete = (list: Song[]) => {
    setLoading(false);
    setMusicList(list);
  };

  const handlePlayMusic = (music: Song) => {
    playSong(music);
  };
  const handleSearchStart = () => {
    setLoading(true);
  };

  const handleLogoClick = () => {
    window.open("https://github.com/kian-ruan/cloud-music", '_blank')
  };
  return (
    <div className="main-container flex flex-col gap-4 bg-[#FFF]/16 backdrop-blur-xs relative">
      <div className="nav-container gap-2">
        <div className="logo flex items-center gap-0 shrink-0 flex-nowrap cursor-pointer" onClick={handleLogoClick}>
          <span className="cursor-pointer"><MusicLogo size={32} fillColor="currentColor" playing={isPlaying} backgroundColor="transparent" /></span>
          <span>云音乐</span>
        </div>
        <SearchMusic
          keyword={categoryName}
          onSearchComplete={handleSearchComplete}
          onSearchStart={handleSearchStart}
        />
      </div>
      <div className="flex gap-4 h-[calc(100%-60px)] content-container  w-full">
        <div className="content-section w-[330px] shrink-0">
          <Category
            onSelectCategory={setCategoryName}
            onSearchComplete={handleSearchComplete}
            onSearchStart={handleSearchStart}
          />
        </div>
        <div className="playlist-section relative w-[330px] shrink-0">
          <MusicList
            musicList={musicList}
            loading={loading}
            onPlayMusic={handlePlayMusic}
            onAddAllToPlaylist={onAddAllToPlaylist}
          />
        </div>
        <Player />
      </div>
    </div>
  );
}
