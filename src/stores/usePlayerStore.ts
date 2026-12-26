import { create, type StateCreator } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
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

  const startPlayback = async (song: Song, playlistKey: PlayListKeyType) => {
    const request = { songId: song.id, playlistKey };
    pendingPlayback = request;

    try {
      const { id } = song;
      const [lyrics, url] = await Promise.all([
        song.lyrics ||
          getMusicLyrics({ id: Number(id) }).then(
            (result) => result.data?.lyric ?? "",
          ),
        song.url ||
          getMusicUrl({ id: Number(id), quality: get().quality }).then(
            (result) => result.data?.url ?? "",
          ),
      ]);
      if (pendingPlayback !== request || !url) return;

      const playingSong = { ...song, url, lyrics };
      amplitudeAdapter.playNow(playingSong);
      loadedSongId = id;
      set((state) => ({
        playingSong,
        playingPlaylistKey: playlistKey,
        // 请求期间队列可能发生变化，只更新仍在默认队列中的同一首歌。
        songs:
          playlistKey === PLAY_LIST_KEY.DEFAULT
            ? state.songs.map((item) =>
                item.id === id ? { ...item, url, lyrics } : item,
              )
            : state.songs,
      }));
      usePlayeListStore.getState().addHistorySong(song);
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
      await startPlayback({ ...playingSong, url: undefined }, playlistKey);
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
    setIsPlaying: (isPlaying: boolean) => set({ isPlaying }),
    songs: [],
    quality: QUALITY.lossless,
    volume: 80,
    playingSong: null,
    playingPlaylistKey: PLAY_LIST_KEY.DEFAULT,
    playMode: PLAY_MODE.sequence,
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
    setVolume: (volume) => set({ volume }),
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
    storage: createJSONStorage(() => localStorage),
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
