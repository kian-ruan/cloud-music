// const MIME_EXTENSIONS: Record<string, string> = {
//   "audio/mpeg": "mp3",
//   "audio/mp3": "mp3",
//   "audio/flac": "flac",
//   "audio/wav": "wav",
//   "audio/x-wav": "wav",
//   "audio/aac": "aac",
//   "audio/mp4": "m4a",
//   "audio/x-m4a": "m4a",
//   "audio/ogg": "ogg",
//   "audio/opus": "opus",
//   "audio/aiff": "aiff",
//   "audio/x-aiff": "aiff",
// };

import { getMusicLyrics, getMusicUrl } from "../apis/music";
import { QUALITY } from "../constant";

// export async function downloadMusic(url: string, songName: string) {
//   const response = await fetch(url);

//   if (!response.ok) {
//     throw new Error("音乐下载失败");
//   }

//   const blob = await response.blob();

//   // 获取音频 MIME 类型
//   const mime = (response.headers.get("content-type") || blob.type || "")
//     .split(";")[0]?.trim() ?? ""
//     .trim()
//     .toLowerCase();

//   // 自动识别扩展名
//   const extension = MIME_EXTENSIONS[mime] || "audio";

//   // 清理文件名中的非法字符
//   const filename = songName.replace(/[\\/:*?"<>|]/g, "_").trim();

//   const blobUrl = URL.createObjectURL(blob);

//   const link = document.createElement("a");
//   link.href = blobUrl;
//   link.download = `${filename}.${extension}`;

//   document.body.appendChild(link);
//   link.click();
//   link.remove();

//   setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
// }
async function detectAudioFormat(blob: Blob) {
  const buffer = await blob.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const header = String.fromCharCode(...bytes);

  if (header.startsWith("fLaC")) return "flac";
  if (header.startsWith("ID3")) return "mp3";
  if (header.startsWith("RIFF")) return "wav";
  if (header.startsWith("OggS")) return "ogg";
  if (header.substring(4, 8) === "ftyp") return "m4a";

  // MPEG Audio Frame Sync
  // @ts-ignore
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) {
    return "mp3";
  }

  return "bin";
}

export async function downloadMusic(url: string, songName: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("音乐下载失败");
  }

  const blob = await response.blob();

  const extension = await detectAudioFormat(blob);

  const filename = songName.replace(/[\\/:*?"<>|]/g, "_").trim();

  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `${filename}.${extension}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export function downloadLyrics(lyrics: string, songName: string) {
  if (!lyrics?.trim()) {
    throw new Error("歌词内容为空");
  }

  // 清理文件名
  const filename = songName.replace(/[\\/:*?"<>|]/g, "_").trim();

  // UTF-8 BOM，避免 Windows 记事本打开中文乱码
  const blob = new Blob(["\uFEFF", lyrics], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.txt`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadMusicById(params: {
  id: number;
  name: string;
  artist: string;
}) {
  const { id, name, artist } = params;
  const { data } = await getMusicUrl({
    id,
    quality: QUALITY.lossless,
  });
  const { url } = data ?? {};
  if (url) {
    const songName = `${name} - ${artist}`;
    downloadMusic(url, songName);
  }
}

export async function downloadLyricsById(params: {
  id: number;
  name: string;
  artist: string;
}) {
  const { id, name, artist } = params;
  const { data } = await getMusicLyrics({
    id,
  });
  const { lyric } = data ?? {};
  if (lyric) {
    const songName = `${name} - ${artist}`;
    downloadLyrics(lyric, songName);
  }
}
