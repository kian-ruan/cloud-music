import type { Song } from "amplitudejs";
import type { MusicItem } from "../apis/types";

export function musicToSong(music: MusicItem): Song {
  const { album, artists, id, picUrl, name, duration } = music;
  return {
    name,
    artist: artists,
    album,
    url: "",
    cover_art_url: picUrl,
    id,
    duration,
  };
}
