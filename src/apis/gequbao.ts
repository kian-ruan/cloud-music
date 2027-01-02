import type {
  GetMusicUrlRequest,
  GetMusicUrlResponse,
  SearchMusicRequest,
  SearchMusicResponse,
} from "./types";
import {
  buildUrl,
  CROS_PROXY_BASE_URL,
  getJson,
  getText,
  postForm,
} from "./core";
import { MEDIAR_ESOURCE } from "@/constant";
import type { Song } from "amplitudejs";
import { captchaOCR } from "@/utils/captcha";

// 参考歌曲宝官网 gequbao.com
const API_BASE_URL = "https://www.gequbao.com/";

function parseHtml(html: string) {
  const parser = new DOMParser();
  return parser.parseFromString(html, "text/html");
}

function extractAppData(doc: Document) {
  // 1. 找到包含 window.appData 的 script
  const script = Array.from(doc.querySelectorAll("script")).find((item) =>
    item.textContent?.includes("window.appData"),
  );

  if (!script?.textContent) return null;

  const appData = new Function(`
    ${script.textContent}
    return window.appData;
  `)();
  return appData;
}

function parseMusicDetailsPageContent(html: string): Song & {
  play_id: string;
} {
  const doc = parseHtml(html);
  const appData = extractAppData(doc);
  const { mp3_id, play_id, mp3_title, mp3_cover, mp3_author } = appData ?? {};
  const lyrics = doc.querySelector("#content-lrc")?.textContent?.trim();
  const result = {
    lyrics,
    id: mp3_id as number,
    play_id,
    name: mp3_title,
    cover_art_url: mp3_cover,
    artist: mp3_author,
    media_resource: MEDIAR_ESOURCE.GEQUANBAO,
  };
  return result;
}

function parseSearchPageContent(html: string): Song[] {
  const doc = parseHtml(html);
  const songs = Array.from(doc.querySelectorAll(".card-body .row"))
    .map((item) => {
      const link = item.querySelector('a[href^="/music/"]');
      const match = link?.getAttribute("href")?.match(/^\/music\/(\d+)$/);
      const id = (match?.[1] as string) || "";
      return {
        name: link?.getAttribute("title") ?? "",
        artist: "",
        album: "",
        url: "",
        cover_art_url: "",
        id: Number(id),
        duration: "",
        media_resource: MEDIAR_ESOURCE.GEQUANBAO,
      };
    })
    .filter((item) => {
      return item.id !== undefined && item.name !== "";
    });
  return songs;
}

export async function searchMusicByGequbao(
  params: SearchMusicRequest,
): Promise<SearchMusicResponse> {
  const { word } = params;
  const proxyUrl = buildUrl({
    path: `/s/${word}`,
    baseUrl: API_BASE_URL,
  });
  return getText<string>("/proxy", {
    baseUrl: CROS_PROXY_BASE_URL,
    params: {
      url: proxyUrl,
    },
  }).then((res) => {
    const songs = parseSearchPageContent(res);
    return {
      songs,
    };
  });
}

function getCaptchaByGequbao() {
  const proxyUrl = buildUrl({
    path: "/api/captcha?",
    baseUrl: API_BASE_URL,
    params: {
      t: Date.now(),
    },
  });
  return getJson<any>("/proxy", {
    baseUrl: CROS_PROXY_BASE_URL,
    params: {
      url: proxyUrl,
    },
  });
}

async function getPageDetailsInfo(params: GetMusicUrlRequest) {
  const { id } = params;
  const proxyUrl = buildUrl({
    path: `/music/${id}`,
    baseUrl: API_BASE_URL,
  });
  const htmlText = await getText<any>("/proxy", {
    baseUrl: CROS_PROXY_BASE_URL,
    params: {
      url: proxyUrl,
    },
  });
  return parseMusicDetailsPageContent(htmlText ?? "");
}


export async function getMusicUrlByGequbao(
  params: GetMusicUrlRequest,
): Promise<GetMusicUrlResponse> {
  const { id } = params;
  const proxyUrl = buildUrl({
    path: "/member/common-play-url",
    baseUrl: API_BASE_URL,
  });
  const { play_id = "", ...musicDetails } = await getPageDetailsInfo(params);
  async function getPlayUrl(data: any) {
    const res = await postForm<any>("/proxy", {
      baseUrl: CROS_PROXY_BASE_URL,
      params: {
        url: proxyUrl,
      },
      data: {
        id: play_id,
        purpose: "play",
        ...data,
      },
    });
    return res;
  }
  const { code, data } = await getPlayUrl({});
  if (code === 1 && data?.url) {
    return {
      ...musicDetails,
      id,
      url: data.url,
    };
  } else if (code === 2) {
    const { data } = await getCaptchaByGequbao();
    const { img, key } = data ?? {};
    // 弹框展示验证码，用户输入验证码后，调用getPlayUrl({captcha_id, captcha_value})
    const captchaCode = await captchaOCR.recognize(img);
    console.log("rjq ~ getMusicUrlByGequbao ~ captchaCode:", captchaCode)
    captchaOCR.destroy()
    const { code, data: resData } = await getPlayUrl({ captchaCode, key });
    const { url } = resData ?? {};
    if (code === 1 && url) {
      return {
        ...musicDetails,
        id,
        url,
      };
    }
  }
  throw new Error("获取音乐链接失败");
}

