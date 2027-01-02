import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getCategoryMusicListQueryOptions } from "@/components/Category/utils";
import { HOT_CATEGORY_ID } from "@/mock/wangyiyun";
import { toast } from "@/utils/toast";

const DEFAULT_PLACEHOLDER = "搜索音乐、歌手、专辑...";
const SUGGESTION_INTERVAL_MS = 10_000;

function selectSongNames(songs: Song[]) {
  return songs.flatMap(({ name }) => {
    const title = name?.trim();
    return title ? [title] : [];
  });
}

export type SearchResultItem = {
  keyword: string;
};

type SearchMusicProps = {
  onSearch?: (item: SearchResultItem) => void;
};

let globalSongIndex = -1;

export function SearchMusic(props: SearchMusicProps) {
  const { onSearch } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const pendingKeyword = useRef<string | null>(null);
  const [songIndex, setSongIndex] = useState(globalSongIndex);
  const [isFocused, setIsFocused] = useState(false);
  const { data: songNames = [] } = useQuery({
    ...getCategoryMusicListQueryOptions(HOT_CATEGORY_ID),
    select: selectSongNames,
    staleTime: 10 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
  const songCount = songNames.length;
  const visibleSuggestion =
    !isFocused && songCount && songIndex >= 0
      ? songNames[songIndex % songCount]
      : undefined;

  useEffect(() => {
    if (isFocused || songCount < 2) return;

    function setRandomIndex() {
      const randomIndex = Math.floor(Math.random() * songCount);
      setSongIndex(randomIndex);
      globalSongIndex = randomIndex;
    }
    setRandomIndex();
    const timer = window.setInterval(() => {
      setRandomIndex();
    }, SUGGESTION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isFocused, songCount]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const keyword =
      inputRef.current?.value.trim() ||
      (pendingKeyword.current ?? visibleSuggestion);
    pendingKeyword.current = null;
    if (!keyword) return;
    if(keyword.length > 30){
      toast.error({
        description: "搜索关键词长度不能超过30个字符",
      });
      return;
    }

    const form = e.currentTarget;
    const focusedElement = form.ownerDocument.activeElement;
    if (
      focusedElement instanceof HTMLElement &&
      form.contains(focusedElement)
    ) {
      focusedElement.blur();
    }

    onSearch?.({ keyword });
  };

  return (
    <form
      className="search-container flex items-center flex-1"
      onSubmit={handleSearch}
    >
      <input
        type="text"
        className="search-input flex-1"
        ref={inputRef}
        placeholder={
          visibleSuggestion
            ? `大家都在听 ${visibleSuggestion}`
            : DEFAULT_PLACEHOLDER
        }
        onFocus={() => setIsFocused(true)}
        onBlur={({ currentTarget, relatedTarget }) => {
          // 失焦先于提交；保留空字符串，避免把编辑时的空提交变成推荐搜索。
          pendingKeyword.current =
            relatedTarget === submitButtonRef.current
              ? currentTarget.value.trim()
              : null;
          setTimeout(() => {
            currentTarget.value = "";
            setIsFocused(false);
          }, 500);
        }}
      />
      <button
        className="search-btn flex shrink-0"
        type="submit"
        ref={submitButtonRef}
        onMouseDown={(event) => {
          if (
            event.button === 0 &&
            document.activeElement === inputRef.current
          ) {
            event.preventDefault();
            event.currentTarget.focus();
          }
        }}
        onBlur={() => {
          pendingKeyword.current = null;
        }}
      >
        <Search size={16} />
      </button>
    </form>
  );
}
