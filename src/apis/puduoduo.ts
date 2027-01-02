import { getJson } from "./core";
import type {
  GetMusicLyricsRequest,
  GetMusicLyricsResponse,
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  GetPlaylistRequest,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import type { Song } from "amplitudejs";
import { MEDIAR_ESOURCE } from "@/constant";

// 官网参考歌曲宝 https://gequbao.cc
const API_BASE_URL = "https://puduoduo.top";

function musicToSong(music: any): Song {
  const { album, artists, id, picUrl, name, duration } = music;
  return {
    name,
    artist: artists,
    album,
    url: "",
    cover_art_url: picUrl,
    id,
    duration,
    media_resource: MEDIAR_ESOURCE.PUDUODUO,
  };
}

// 搜素列表
export async function searchMusicByPuduoduo(
  params: Omit<SearchMusicRequest, "resource_scope">,
): Promise<SearchMusicResponse> {
  return getJson<SearchMusicResponse>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "searchmusic",
      limit: 50,
      ...params,
    },
  }).then((res) => {
    const { songs = [] } = res?.data || {};
    return {
      songs: songs.map(musicToSong),
    };
  });
}

// 获取播放url
export async function getMusicUrlByPuduoduo(
  params: GetMusicUrlRequest,
): Promise<GetMusicUrlResponse> {
  const { id, quality } = params;
  return getJson<any>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "musicurl",
      id,
      quality,
    },
  }).then((res) => {
    const { url, size = "", id } = res?.data || {};
    return {
      url,
      size,
      id,
      lyrics: "",
    };
  });
}

// 获取网易云榜单列表
export async function getPlaylistByPuduoduo(params: GetPlaylistRequest) {
  const response = await getJson<any>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "playlist",
      ...params,
    },
  });
  const { data } = response ?? {};
  const { tracks = [] } = data ?? {};
  return tracks.map(musicToSong) as Song[];
}

export function getMusicLyricsByPuduoduo(
  data: GetMusicLyricsRequest,
): Promise<GetMusicLyricsResponse> {
  const { id } = data;
  return getJson<any>("/api.php", {
    baseUrl: API_BASE_URL,
    params: {
      act: "lyric",
      id,
    },
  }).then((res) => {
    const { lyric } = res?.data || {};
    return {
      lyrics: lyric,
    };
  });
}
