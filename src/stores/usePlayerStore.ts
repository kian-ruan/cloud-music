import { create, type StateCreator } from "zustand";
import { persist } from "zustand/middleware";
import {
  PLAY_LIST_KEY,
  PLAY_MODE,
  QUALITY,
  type PlayListKeyType,
  type PlayModeType,
  type QualityType,
} from "../constant";
import type { Song } from "amplitudejs";
import { amplitudeAdapter } from "../utils/AmplitudeAdapter";
import { getMusicLyrics, getMusicUrl } from "../apis/music";
import { usePlayeListStore } from "./usePlayListStore";
import { MAX_CACHED_SONGS } from "../constant/config";
import { isMobileDevice } from "@/utils";
import { createSongCacheStorage } from "@/utils/indexDB";
import { toast } from "@/utils/toast";

type TrackChangeReason = "manual" | "ended";

interface PlayerState {
  // 默认播放列表
  songs: Song[];
  quality: QualityType;
  volume: number;
  playingSong: Song | null;
  playingPlaylistKey: PlayListKeyType;
  playMode: PlayModeType;
  isPlaying: boolean;
  setPlayMode: (playMode: PlayModeType) => void;
  setVolume: (volume: number) => void;
  setQuality: (quality: QualityType) => void;
  prev: () => Promise<void>;
  next: (options?: { reason?: TrackChangeReason }) => Promise<void>;
  togglePlayback: () => Promise<void>;
  playSong: (
    song: Song,
    options?: { playlistKey?: PlayListKeyType },
  ) => Promise<void>;
  addSongs: (songs: Song[]) => number;
  addSong: (song: Song) => void;
  addNextSong: (song: Song) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  removeSong: (song: Song) => void;
  clearSongs: () => void;
  /** 播放出错时强制重新获取 url 并重试当前歌曲 */
  retryPlayingSong: () => Promise<void>;
}

function insertQueueSongs(
  songs: Song[],
  addedSongs: Song[],
  insertIndex = songs.length,
) {
  const overflow = Math.max(
    0,
    songs.length + addedSongs.length - MAX_CACHED_SONGS,
  );
  const nextSongs = songs.slice(overflow);
  nextSongs.splice(Math.max(0, insertIndex - overflow), 0, ...addedSongs);
  return nextSongs;
}

function getPlaylistSongs({ songs, playingPlaylistKey }: PlayerState) {
  const { favoriteSongs, historySongs } = usePlayeListStore.getState();
  if (playingPlaylistKey === PLAY_LIST_KEY.FAVORITE) return favoriteSongs;
  if (playingPlaylistKey === PLAY_LIST_KEY.HISTORY) return historySongs;
  return songs;
}

const createPlayerState: StateCreator<PlayerState> = (set, get) => {
  let loadedSongId: Song["id"] | undefined;
  let pendingPlayback:
    | { songId: Song["id"]; playlistKey: PlayListKeyType }
    | undefined;
  /** 避免 audio error 与 startPlayback catch 叠加成死循环 */
  let lastUrlRetryAt = 0;

  const startPlayback = async (
    song: Song,
    playlistKey: PlayListKeyType,
    options?: { forceRefreshUrl?: boolean },
  ) => {
    const request = { songId: song.id, playlistKey };
    pendingPlayback = request;
    const forceRefreshUrl = options?.forceRefreshUrl ?? false;

    try {
      const { id } = song;
      let { cover_art_url, name, artist } = song;
      const playListStore = usePlayeListStore.getState();
      const cachedSong =
        get().songs.find((item) => item.id === id) ??
        playListStore.historySongs.find((item) => item.id === id) ??
        playListStore.favoriteSongs.find((item) => item.id === id);
      const cachedUrl = forceRefreshUrl
        ? undefined
        : (song.url ?? cachedSong?.url);
      const cachedLyrics = song.lyrics || cachedSong?.lyrics;
      let musicDetailsLyrics = cachedLyrics;
      const toastId = toast.loading({
        description: "正在获取播放信息...",
      });
      let [lyrics, url] = await Promise.all([
        cachedLyrics ||
          getMusicLyrics(song).then((result) => result.data?.lyrics ?? ""),
        cachedUrl
          ? Promise.resolve(cachedUrl)
          : getMusicUrl({
              quality: get().quality,
              ...song,
            }).then((result) => {
              const musicInfo = result?.data ?? {};
              // 从歌曲详情中更新最新数据
              if (musicInfo?.lyrics) {
                musicDetailsLyrics = musicInfo?.lyrics;
              }
              if (musicInfo.cover_art_url) {
                cover_art_url = musicInfo.cover_art_url;
              }
              if (musicInfo.name) {
                name = musicInfo.name;
              }
              if (musicInfo.artist) {
                artist = musicInfo.artist;
              }
              return result.data?.url ?? "";
            }),
      ]).finally(() => {
        toast.close(toastId);
      });
      if (pendingPlayback !== request || !url) {
        toast.error({
          description: "当前歌曲无法播放,请更换其他歌曲",
          onClose() {
            get().next();
          },
        });
        return;
      }
      if (!lyrics && musicDetailsLyrics) {
        lyrics = musicDetailsLyrics;
      }
      const playingSong = { ...song, url, lyrics, cover_art_url, name, artist };
      await amplitudeAdapter.playNow(playingSong);
      loadedSongId = id;

      // 播放成功后把 url / lyrics 写回各列表中的同一首歌，便于下次复用
      set((state) => ({
        playingSong,
        playingPlaylistKey: playlistKey,
        songs: state.songs.map((item) =>
          item.id === id
            ? { ...item, url, lyrics, cover_art_url, name, artist }
            : item,
        ),
      }));

      const latestPlayList = usePlayeListStore.getState();
      const patchSongMedia = (item: Song) =>
        item.id === id
          ? { ...item, url, lyrics, cover_art_url, name, artist }
          : item;

      if (latestPlayList.isHistorySong(playingSong)) {
        latestPlayList.setHistorySongs(
          latestPlayList.historySongs.map(patchSongMedia),
        );
      } else {
        latestPlayList.addHistorySong(playingSong);
      }

      if (latestPlayList.isFavoriteSong(playingSong)) {
        latestPlayList.setFavoriteSongs(
          latestPlayList.favoriteSongs.map(patchSongMedia),
        );
      }
    } catch (err) {
      console.error("startPlayback error", err);
      // 播放失败时旧 url 可能已过期，强制重新获取后再试一次
      if (pendingPlayback === request && !forceRefreshUrl) {
        await startPlayback({ ...song, url: undefined }, playlistKey, {
          forceRefreshUrl: true,
        });
        return;
      }
    } finally {
      if (pendingPlayback === request) pendingPlayback = undefined;
    }
  };

  const changeTrack = async (
    direction: 1 | -1,
    reason: TrackChangeReason = "manual",
  ) => {
    if (reason === "ended") {
      set({ isPlaying: false });
      if (pendingPlayback) return;
    }

    const state = get();
    const { playingSong, playingPlaylistKey, playMode } = state;
    const songs = getPlaylistSongs(state);
    if (!songs.length) return;

    const currentIndex = songs.findIndex((song) => song.id === playingSong?.id);
    let target: Song | undefined;
    if (currentIndex === -1) {
      target = songs[direction === 1 ? 0 : songs.length - 1];
    } else if (reason === "ended" && playMode === PLAY_MODE.single) {
      target = playingSong ?? undefined;
    } else if (playMode === PLAY_MODE.shuffle && songs.length > 1) {
      const randomIndex = Math.floor(Math.random() * (songs.length - 1));
      target =
        songs[randomIndex >= currentIndex ? randomIndex + 1 : randomIndex];
    } else {
      target = songs[(currentIndex + direction + songs.length) % songs.length];
    }

    if (!target) return;
    if (playingSong?.id === target.id) {
      if (reason === "ended")
        await startPlayback(playingSong, playingPlaylistKey);
      return;
    }

    await startPlayback(target, playingPlaylistKey);
  };

  const togglePlayback = async (playlistKey = get().playingPlaylistKey) => {
    const { playingSong, playingPlaylistKey, isPlaying, next } = get();
    if (!playingSong) {
      await next();
      return;
    }

    if (loadedSongId !== playingSong.id) {
      if (
        pendingPlayback?.songId === playingSong.id &&
        pendingPlayback.playlistKey === playlistKey
      ) {
        return;
      }

      // 恢复的选中歌曲还没有加载到播放器，旧播放地址也可能已过期。
      await startPlayback({ ...playingSong }, playlistKey);
      return;
    }

    pendingPlayback = undefined;
    if (playingPlaylistKey !== playlistKey) {
      set({ playingPlaylistKey: playlistKey });
      if (!isPlaying) amplitudeAdapter.play();
    } else if (isPlaying) {
      amplitudeAdapter.pause();
    } else {
      amplitudeAdapter.play();
    }
  };

  return {
    isPlaying: false,
    songs: [],
    quality: isMobileDevice() ? QUALITY.standard : QUALITY.exhigh,
    volume: 100,
    playingSong: null,
    playingPlaylistKey: PLAY_LIST_KEY.DEFAULT,
    playMode: PLAY_MODE.sequence,
    setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),
    retryPlayingSong: async () => {
      const { playingSong, playingPlaylistKey } = get();
      const now = Date.now();
      if (!playingSong || pendingPlayback || now - lastUrlRetryAt < 3000)
        return;
      lastUrlRetryAt = now;
      await startPlayback(
        { ...playingSong, url: undefined },
        playingPlaylistKey,
        { forceRefreshUrl: true },
      );
    },
    addSongs: (incomingSongs) => {
      const { songs } = get();
      const queueIds = new Set(songs.map((song) => song.id));
      const additions = incomingSongs.filter(({ id }) => {
        if (queueIds.has(id)) return false;
        queueIds.add(id);
        return true;
      });
      const addedSongs = additions.slice(-MAX_CACHED_SONGS);
      if (addedSongs.length)
        set({ songs: insertQueueSongs(songs, addedSongs) });
      return addedSongs.length;
    },
    addSong: (song) => {
      get().addSongs([song]);
    },
    addNextSong: (song) => {
      const { songs, playingSong, playingPlaylistKey } = get();
      const currentId =
        playingPlaylistKey === PLAY_LIST_KEY.DEFAULT
          ? playingSong?.id
          : undefined;
      if (song.id === currentId) return;

      const queuedSong = songs.find((item) => item.id === song.id);
      const queue = queuedSong
        ? songs.filter((item) => item.id !== song.id)
        : songs;
      const insertIndex = queue.findIndex((item) => item.id === currentId) + 1;
      set({
        songs: insertQueueSongs(queue, [queuedSong ?? song], insertIndex),
      });
    },
    removeSong: (song) =>
      set((state) => ({
        songs: state.songs.filter((item) => item.id !== song.id),
      })),
    clearSongs: () => set({ songs: [] }),
    setPlayMode: (playMode) => set({ playMode }),

    setVolume: (volume) => {
      amplitudeAdapter.setVolume(volume / 100);
      set({ volume });
    },
    setQuality: (quality) => set({ quality }),
    togglePlayback: () => togglePlayback(),
    async playSong(song, { playlistKey = PLAY_LIST_KEY.DEFAULT } = {}) {
      const { playingSong, addSong } = get();
      if (playlistKey === PLAY_LIST_KEY.DEFAULT) addSong(song);

      if (playingSong?.id === song.id) {
        await togglePlayback(playlistKey);
        return;
      }
      await startPlayback(song, playlistKey);
    },
    next: ({ reason } = {}) => changeTrack(1, reason),
    prev: () => changeTrack(-1),
  };
};

export const usePlayerStore = create<PlayerState>()(
  persist(createPlayerState, {
    name: "player-storage",
    storage: createSongCacheStorage<PlayerState>("songs"),
    skipHydration: true,
    partialize: (state) => ({
      songs: state.songs,
      quality: state.quality,
      volume: state.volume,
      playingPlaylistKey: state.playingPlaylistKey,
      playMode: state.playMode,
      playingSong: state.playingSong,
    }),
  }),
);
