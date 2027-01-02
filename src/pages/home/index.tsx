import { useEffect, useState } from "react";
import { Player } from "@/components/Player";
import { MusicList } from "@/components/MusicList";
import { Category } from "@/components/Category";
import { SearchMusic, type SearchResultItem } from "@/components/Search";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { toast } from "@/utils/toast";
import { MusicLogo } from "@/components/Logo";
import { useShallow } from "zustand/react/shallow";
import "./style.less";
import { BottomTab } from "@/components/ButtonTab";
import { cn } from "@/utils/cn";
import {
  TAB_KEY,
  useBottomTabsStore,
  type TabKeys,
} from "@/stores/useBottomTabsStore";
import { useLockFn, useResponsive } from "ahooks";
import { PlayerTabIcon } from "@/components/PlayerTabIcon";
import type { CategoryItem } from "@/components/Category/Wangyiyun";
import { searchMusic } from "@/apis/music";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MEDIAR_ESOURCE, type MediaResource } from "@/constant";
import { getCategoryMusicListQueryOptions } from "@/components/Category/utils";
import { TOP_RISING_CATEGORY_ID, wangyiyun_category } from "@/mock/wangyiyun";

function getSearchQueryKey(keyword: string) {
  return ["searchMusic", keyword];
}

function getCategoryLabel(id: number) {
  return wangyiyun_category.find((item) => item.id === id)?.name ?? "";
}

export function Home() {
  const [musicList, setMusicList] = useState<Song[]>([]);
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const { xl } = useResponsive();
  const [categoryId, setCategoryId] = useState<number>(TOP_RISING_CATEGORY_ID);
  const [musicListTitle, setMusicListTitle] = useState<string>("");
  const { activeTab, setActiveTab } = useBottomTabsStore(
    useShallow((state) => {
      return {
        activeTab: state.activeTab,
        setActiveTab: state.setActiveTab,
      };
    }),
  );

  const {
    data: categoryMusicList,
    isLoading: isCategoryMusicListLoading,
    isSuccess,
  } = useQuery({
    ...getCategoryMusicListQueryOptions(categoryId),
    staleTime: 10 * 1000,
    gcTime: 10 * 1000,
  });

  const { addSongs, playSong } = usePlayerStore(
    useShallow((state) => {
      return {
        addSongs: state.addSongs,
        playSong: state.playSong,
      };
    }),
  );

  const onAddAllToPlaylist = (musicList: Song[]) => {
    const addibleSongsCount = addSongs(musicList);
    toast.success({
      description: `${addibleSongsCount}首歌曲已添加到播放列表`,
    });
  };

  const handlePlayMusic = (music: Song) => {
    playSong(music);
  };

  const handleSelectCategory = (item: CategoryItem) => {
    const { id } = item;
    setActiveTab(TAB_KEY.musicList);
    setCategoryId(id);
  };

  const handleLogoClick = () => {
    window.__setThemeColorWithRandom__?.();
    toast.success({
      description: `欢迎光临云音乐,当前已支持网易云和酷我音乐资源~`,
    });
  };

  const handleChangeTab = (tab: TabKeys) => {
    setActiveTab(tab);
  };

  const handleSearch = useLockFn(
    async (
      item: SearchResultItem & {
        resource_scope: MediaResource[];
        limit?: number;
      },
    ) => {
      const { keyword, resource_scope, limit = 100 } = item;
      // 清空分类ID
      setCategoryId(0);
      setActiveTab(TAB_KEY.musicList);
      setLoading(true);
      try {
        const result = await queryClient.query({
          queryKey: getSearchQueryKey(keyword),
          queryFn: () => {
            return searchMusic({ word: keyword, resource_scope, limit });
          },
          staleTime: 10 * 1000,
          gcTime: 10 * 1000,
        });
        const { songs = [] } = result?.data ?? {};
        setMusicList(songs as Song[]);
        setMusicListTitle(keyword);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
  );

  const handleClearListTitle = () => {
    setCategoryId(TOP_RISING_CATEGORY_ID);
  };

  useEffect(() => {
    if (xl) {
      setActiveTab(TAB_KEY.musicList);
    }
  }, [xl]);

  useEffect(() => {
    if (categoryMusicList) {
      setMusicList(categoryMusicList);
    }
  }, [categoryMusicList]);

  useEffect(() => {
    if (isCategoryMusicListLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [isCategoryMusicListLoading]);

  useEffect(() => {
    if (isSuccess) {
      setMusicListTitle(() => getCategoryLabel(categoryId));
    }
  }, [isSuccess, categoryId]);

  return (
    <div className="main-container flex flex-col gap-4 bg-[#FFF]/16 relative">
      {activeTab === TAB_KEY.musicList && (
        <div className="nav-container gap-2">
          <div
            className="logo flex items-center gap-0 shrink-0 flex-nowrap cursor-pointer -ml-1"
            onClick={handleLogoClick}
          >
            <span className="cursor-pointer">
              <MusicLogo
                size={32}
                fillColor="var(--app-theme-color)"
                backgroundColor="transparent"
              />
            </span>
            <span>云音乐</span>
          </div>
          <SearchMusic
            onSearch={(item) => {
              const { keyword } = item;
              handleSearch({
                keyword: keyword,
                // 主动搜索包含所有资源
                resource_scope: [
                  MEDIAR_ESOURCE.PUDUODUO,
                  MEDIAR_ESOURCE.QQMP3,
                  MEDIAR_ESOURCE.GEQUANBAO,
                ],
                limit: 30, // 30条就行了，太多了用户也看不完
              });
            }}
          />
        </div>
      )}
      <div className="flex gap-4 h-[calc(100%-54px)] content-container  w-full">
        <div
          className={cn(
            "content-section w-[330px] shrink-0",
            activeTab === TAB_KEY.discover ? "flex!" : "hidden",
          )}
        >
          <Category
            onSelectCategory={handleSelectCategory}
            onSearch={(item) => {
              const { name } = item;
              handleSearch({
                keyword: name,
                resource_scope: [MEDIAR_ESOURCE.PUDUODUO],
              });
            }}
          />
        </div>
        <div
          className={cn(
            "musiclist-section relative w-[330px] shrink-0",
            activeTab === TAB_KEY.musicList ? "flex!" : "hidden",
          )}
        >
          <MusicList
            musicList={musicList}
            loading={loading}
            listTitle={musicListTitle}
            onPlayMusic={handlePlayMusic}
            onAddAllToPlaylist={onAddAllToPlaylist}
            onClearListTitle={
              musicListTitle &&
              musicListTitle != getCategoryLabel(TOP_RISING_CATEGORY_ID)
                ? handleClearListTitle
                : undefined
            }
          />
        </div>
        <div
          className={cn(
            `player-section min-w-[360px] flex-1`,
            activeTab === TAB_KEY.player ? "flex!" : "hidden",
          )}
        >
          <Player />
        </div>
      </div>
      {!xl && (
        <BottomTab
          className="foot-tabs"
          value={activeTab}
          onChange={handleChangeTab}
          customPlayerIcon={({ active }) => <PlayerTabIcon active={active} />}
        />
      )}
    </div>
  );
}
