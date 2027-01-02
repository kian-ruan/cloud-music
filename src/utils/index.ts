
export function isMobileDevice() {
  const ua = navigator.userAgent;

  return (
    /Android|iPhone|iPod|Mobile|HarmonyOS|HMOS/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  );
}

export function parseFileSize(size: string): number {
  const match = size.trim().match(/^([\d.]+)\s*(B|KB|MB|GB|TB)$/i);

  if (!match) {
    throw new Error(`Invalid file size: ${size}`);
  }

  const value = Number(match[1]);
  const unit = match[2].toUpperCase();

  const units: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 ** 2,
    GB: 1024 ** 3,
    TB: 1024 ** 4,
  };

  return Math.round(value * units[unit]);
}

export function mergeArrays(arr1: any[], arr2: any[]) {
  const result = [];
  if (arr1.length === 0) {
    return arr2;
  }
  if (arr2.length === 0) {
    return arr1;
  }
  for (let i = 0; i < Math.max(arr1.length, arr2.length); i++) {
    if (i < arr1.length) result.push(arr1[i]);
    if (i < arr2.length) result.push(arr2[i]);
  }

  return result;
}

export function interleaveArrays<T>(...arrays: T[][]): T[] {
  const maxLength = Math.max(0, ...arrays.map(arr => arr.length));

  return Array.from({ length: maxLength }, (_, index) =>
    arrays.flatMap(arr => arr[index] === undefined ? [] : [arr[index]])
  ).flat();
}

export function buildMusicCoverUrl(data: {
  baseUrl: string;
  params: {
    size: number;
  };
}): string {
  const { baseUrl, params } = data;
  const { size } = params;
  if (!baseUrl) {
    throw new Error("Invalid API URL");
  }
  const url = new URL(baseUrl);
  const { hostname } = url;

  if (hostname.includes("music.126.net")) {
    url.searchParams.set("param", `${size}y${size}`);
    return url.toString();
  }

  if (hostname.includes("kuwo.cn")) {
    const resizedPath = url.pathname.replace(
      /\/albumcover\/\d+\//,
      `/albumcover/${size}/`,
    );
    if (resizedPath !== url.pathname) {
      url.pathname = resizedPath;
      return url.toString();
    }
  }

  return baseUrl;
}


export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return [
    String(minutes).padStart(2, "0"),
    String(remainingSeconds).padStart(2, "0"),
  ].join(":");
}