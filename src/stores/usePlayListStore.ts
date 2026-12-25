import { create } from "zustand";
import type { Song } from "amplitudejs";
import { persist, createJSONStorage } from "zustand/middleware";
import { MAX_CACHED_SONGS } from "../constant/config";


function keepLatestSongs(songs: Song[]) {
  return songs.length > MAX_CACHED_SONGS
    ? songs.slice(-MAX_CACHED_SONGS)
    : songs;
}

interface PlayListState {
  favoriteSongs: Song[];
  historySongs: Song[];
  setHistorySongs: (songs: Song[]) => void;
  addHistorySong: (song: Song) => void;
  isHistorySong: (song: Song) => boolean;
  toggleHistorySong: (song: Song) => void;
  removeHistorySong: (song: Song) => void;
  clearHistorySongs: () => void;
  setFavoriteSongs: (songs: Song[]) => void;
  addFavoriteSong: (song: Song) => void;
  isFavoriteSong: (song: Song) => boolean;
  toggleFavoriteSong: (song: Song) => void;
  removeFavoriteSong: (song: Song) => void;
  clearFavoriteSongs: () => void;
}

export const usePlayeListStore = create<PlayListState>()(
  persist(
    (set, get) => ({
      historySongs: [],
      favoriteSongs: [],

      setHistorySongs: (songs: Song[]) =>
        set({ historySongs: keepLatestSongs(songs) }),

      addHistorySong: (song: Song) => {
        const { historySongs, isHistorySong, setHistorySongs } = get();
        if (!isHistorySong(song)) {
          setHistorySongs([...historySongs, song]);
        }
      },

      removeHistorySong: (song: Song) =>
        set({
          historySongs: get().historySongs.filter(
            (item) => item.id !== song.id,
          ),
        }),
      isHistorySong: (song: Song) => {
        if (!song) return false;

        return get().historySongs.some((item) => item.id === song.id);
      },
      toggleHistorySong: (song: Song) => {
        if (get().isHistorySong(song)) {
          get().removeHistorySong(song);
        } else {
          get().addHistorySong(song);
        }
      },

      clearHistorySongs: () => set({ historySongs: [] }),

      setFavoriteSongs: (songs: Song[]) =>
        set({ favoriteSongs: keepLatestSongs(songs) }),

      addFavoriteSong: (song: Song) => {
        const { favoriteSongs, setFavoriteSongs } = get();
        setFavoriteSongs([...favoriteSongs, song]);
      },

      removeFavoriteSong: (song: Song) =>
        set({
          favoriteSongs: get().favoriteSongs.filter(
            (item) => item.id !== song.id,
          ),
        }),

      isFavoriteSong: (song: Song) => {
        if (!song) return false;

        return get().favoriteSongs.some((item) => item.id === song.id);
      },

      toggleFavoriteSong: (song: Song) => {
        if (get().isFavoriteSong(song)) {
          get().removeFavoriteSong(song);
        } else {
          get().addFavoriteSong(song);
        }
      },

      clearFavoriteSongs: () => set({ favoriteSongs: [] }),
    }),
    {
      name: "playlist-storage",
      storage: createJSONStorage(() => localStorage),

      // 指定需要持久化的状态
      partialize: (state) => ({
        historySongs: state.historySongs,
        favoriteSongs: state.favoriteSongs,
      }),
    },
  ),
);
