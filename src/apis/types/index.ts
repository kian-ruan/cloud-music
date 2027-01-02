import type { MediaResource } from "@/constant";
import type { Song } from "amplitudejs";

export type SearchMusicRequest = {
  word: string;
  resource_scope?: MediaResource[];
  limit?: number;
};

export type SearchMusicResponse = {
  songs: Song[];
};

export type GetMusicUrlRequest = {
  quality: string;
} & Song;

export type GetMusicUrlResponse = Partial<Song>;

export type GetPlaylistRequest = {
  id: number;
};

export type GetPlaylistResponse = {
  list: Song[];
};

export type GetMusicLyricsRequest = {
  id: number;
};

export type GetMusicLyricsResponse = {
  lyrics: string;
};
