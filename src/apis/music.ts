import type { Song } from "amplitudejs";
import { interleaveArrays } from "../utils";
import { type ApiResponse } from "./core";
import type {
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  GetPlaylistRequest,
  GetPlaylistResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import { getMusicUrlByQqmp3, searchMusicByQqmp3 } from "./qqmp3";
import { MEDIAR_ESOURCE } from "@/constant";
import {
  getMusicLyricsByPuduoduo,
  getMusicUrlByPuduoduo,
  getPlaylistByPuduoduo,
  searchMusicByPuduoduo,
} from "./puduoduo";
import { getMusicUrlByGequbao, searchMusicByGequbao } from "./gequbao";

// 搜素列表
export async function searchMusic(
  data: SearchMusicRequest,
): Promise<ApiResponse<SearchMusicResponse>> {
  const { resource_scope = [], ...restData } = data;
  const [wangyiyunResult, qqmp3Result, gequbaoResult] =
    await Promise.allSettled([
      resource_scope.includes(MEDIAR_ESOURCE.PUDUODUO) &&
        searchMusicByPuduoduo(restData).then((res) => {
          return res.songs;
        }),
      resource_scope.includes(MEDIAR_ESOURCE.QQMP3) &&
        searchMusicByQqmp3(data).then((res) => {
          return res.songs;
        }),
      resource_scope.includes(MEDIAR_ESOURCE.GEQUANBAO) &&
        searchMusicByGequbao(data).then((res) => {
          return res.songs;
        }),
    ]);

  let arr1: Song[] = [];
  let arr2: Song[] = [];
  let arr3: Song[] = [];
  if (wangyiyunResult.status === "fulfilled") {
    arr1 = wangyiyunResult.value || [];
  }
  if (qqmp3Result.status === "fulfilled") {
    arr2 = qqmp3Result.value || [];
  }
  if (gequbaoResult.status === "fulfilled") {
    arr3 = gequbaoResult.value || [];
  }

  const allSongs = interleaveArrays(arr1, arr2, arr3);

  const response: ApiResponse<SearchMusicResponse> = {
    code: 200,
    data: {
      songs: allSongs,
    },
  };
  return response;
}

// 获取播放url
export async function getMusicUrl(
  data: GetMusicUrlRequest,
): Promise<ApiResponse<GetMusicUrlResponse>> {
  const response: ApiResponse<GetMusicUrlResponse> = {
    code: 200,
    data: {},
  };
  const { media_resource } = data;
  if (media_resource === MEDIAR_ESOURCE.QQMP3) {
    const musicUrlResult = await getMusicUrlByQqmp3(data);
    response.data = musicUrlResult;
  } else if (media_resource === MEDIAR_ESOURCE.GEQUANBAO) {
    const musicUrlResult = await getMusicUrlByGequbao(data);
    response.data = musicUrlResult;
  } else {
    const musicUrlResult = await getMusicUrlByPuduoduo(data);
    response.data = musicUrlResult;
  }
  return response;
}

// 获取榜单列表
export async function getPlaylist(
  data: GetPlaylistRequest,
): Promise<ApiResponse<GetPlaylistResponse>> {
  const songs = await getPlaylistByPuduoduo(data);
  const response = {
    code: 200,
    data: {
      list: songs,
    },
  };
  return response;
}

export async function getMusicLyrics(data: Song) {
  const { lyrics, media_resource = MEDIAR_ESOURCE.PUDUODUO } = data;
  const response = {
    code: 200,
    data: {
      lyrics: "",
    },
  };
  if (lyrics) {
    Object.assign(response.data, { lyrics });
  } else if (media_resource === MEDIAR_ESOURCE.PUDUODUO) {
    const lyricsResult = await getMusicLyricsByPuduoduo(data);
    Object.assign(response.data, { lyrics: lyricsResult.lyrics });
  }

  return response;
}
