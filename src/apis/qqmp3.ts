import type { Song } from "amplitudejs";
import {
  buildUrl,
  CROS_PROXY_BASE_URL,
  getJson,
} from "./core";
import type {
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import { MEDIAR_ESOURCE } from "@/constant";
import { parseFileSize } from "@/utils";

// 官网参考米兔 https://www.qqmp3.vip/
const API_BASE_URL = "https://api.qqmp3.vip";

export async function searchMusicByQqmp3(
  params: SearchMusicRequest,
): Promise<SearchMusicResponse> {
  const { word } = params;
  const proxyUrl = buildUrl({
    path: "/api/songs.php",
    baseUrl: API_BASE_URL,
    params: {
      keyword: word,
      type: "search",
    },
  });
  return getJson<any>("/proxy", {
    baseUrl: CROS_PROXY_BASE_URL,
    params: {
      url: proxyUrl,
    },
  }).then((res) => {
    const { data = [] } = res;
    const songs =
      data.map((item: any) => {
        const { artist, name, pic, rid } = item;
        return {
          name,
          artist,
          album: "",
          url: "",
          cover_art_url: pic,
          id: rid,
          duration: "",
          media_resource: MEDIAR_ESOURCE.QQMP3,
        };
      }) ?? ([] as Song[]);
    return {
      songs,
    };
  });
}

export async function getMusicUrlByQqmp3(
  params: GetMusicUrlRequest,
): Promise<GetMusicUrlResponse> {
  const { id, quality } = params;
  const proxyUrl = buildUrl({
    path: "/api/kw.php",
    baseUrl: API_BASE_URL,
    params: {
      rid: id,
      level: quality,
      type: "json",
      lrc: "true",
    },
  });
  return getJson<any>("/proxy", {
    baseUrl: CROS_PROXY_BASE_URL,
    params: {
      url: proxyUrl,
    },
  }).then((res) => {
    const { url, lrc, size = "" } = res?.data || {};
    return {
      url,
      lyrics: lrc,
      size: parseFileSize(size),
      id,
    };
  });
}
