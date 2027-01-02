import { usePlayerStore } from "@/stores/usePlayerStore";
import { getMusicLyrics, getMusicUrl } from "../apis/music";
import { MEDIAR_ESOURCE, QUALITY } from "../constant";
import type { Song } from "amplitudejs";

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

async function downloadMusic(url: string, songName: string) {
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

export async function downloadMusicById(song: Song) {
  const { name, artist, media_resource } = song;
  const { data } = await getMusicUrl({
    quality: usePlayerStore.getState().quality ?? QUALITY.exhigh,
    ...song
  });
  let { url } = data ?? {};
  if (url) {
    const songName = `${name} - ${artist}`;
    if (media_resource === MEDIAR_ESOURCE.QQMP3) {
      // 代理服务文件大小过大会报错提示，所以这里新开窗口下载 {"error":{"code":413,"message":"Body exceeds 10485760 bytes."}}
      // url = `${CROS_PROXY_BASE_URL}/proxy?url=${encodeURIComponent(url)}`;
      window.open(url, "_blank");
      return Promise.resolve();
    }
    await downloadMusic(url, songName);
  }
}

export async function downloadLyricsById(song: Song) {
  const { name, artist } = song;
  const { data } = await getMusicLyrics(song);
  const { lyrics } = data ?? {};
  if (lyrics) {
    const songName = `${name} - ${artist}`;
    downloadLyrics(lyrics, songName);
  }
}
