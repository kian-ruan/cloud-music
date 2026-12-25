import { searchMusic } from "@/apis/music";
import { useQuery } from "@tanstack/react-query";
import type { Song } from "amplitudejs";
import { Search } from "lucide-react";
import { useState } from "react";

type SearchMusicProps = {
  onSearchComplete: (musics: Song[]) => void;
  onSearchStart: () => void;
  keyword: string;
};

export function SearchMusic(props: SearchMusicProps) {
  const { keyword, onSearchComplete, onSearchStart } = props;
  const [searchWord, setSearchWord] = useState("");

  useQuery({
    queryKey: ["searchMusic", keyword],
    queryFn: async () => {
      onSearchStart?.();
      const { data } = await searchMusic({ word: keyword, limit: 50 });
      const { songs } = data ?? {};
      onSearchComplete?.(songs as Song[]);
      return songs as Song[];
    },
    enabled: !!keyword,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
  });

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(!searchWord){
      return
    }
    onSearchStart?.();
    const { data } = await searchMusic({ word: searchWord, limit: 50 });
    const { songs } = data ?? {};
    onSearchComplete?.(songs as Song[]);
  };
  return (
    <form className="search-container" onSubmit={handleSearch}>
      <div className="search-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder="搜索音乐、歌手、专辑..."
          value={searchWord}
          onChange={(e) => setSearchWord(e.target.value)}
        />
        <button className="search-btn" type="submit">
          <Search size={16} />
        </button>
      </div>
    </form>
  );
}
