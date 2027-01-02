export const QUALITY = {
  standard: "standard", // 标准音质
  higher: "higher", // 较高音质
  exhigh: "exhigh", // 极高音质
  lossless: "lossless", // 无损音质
} as const;

export type QualityType = (typeof QUALITY)[keyof typeof QUALITY];

export const QUALITY_OPTIONS = [
  {
    value: QUALITY.standard,
    label: "标准音质",
  },
  {
    value: QUALITY.higher,
    label: "较高音质",
  },
  {
    value: QUALITY.exhigh,
    label: "极高音质",
  },
  {
    value: QUALITY.lossless,
    label: "无损音质",
  },
];

export const PLAY_MODE = {
  sequence: "sequence", // 顺序播放
  shuffle: "shuffle", // 随机播放
  single: "single", // 单曲循环
} as const;

export type PlayModeType = (typeof PLAY_MODE)[keyof typeof PLAY_MODE];

export const PLAY_MODE_OPTIONS = [
  {
    value: PLAY_MODE.sequence,
    label: "顺序播放",
  },
  {
    value: PLAY_MODE.shuffle,
    label: "随机播放",
  },
  {
    value: PLAY_MODE.single,
    label: "单曲循环",
  },
];


export const PLAY_LIST_KEY = {
  FAVORITE: "favorite",
  HISTORY: "history",
  DEFAULT: "default",
} as const;

export type PlayListKeyType = (typeof PLAY_LIST_KEY)[keyof typeof PLAY_LIST_KEY];

export const PLAY_LIST_ITEMS = [
  {
    key: PLAY_LIST_KEY.DEFAULT,
    label: "播放列表",
  },
  {
    key: PLAY_LIST_KEY.HISTORY,
    label: "历史播放",
  },
  {
    key: PLAY_LIST_KEY.FAVORITE,
    label: "收藏列表",
  },
  
];


export const MEDIAR_ESOURCE = {
  PUDUODUO: "puduoduo",
  QQMP3: "qqmp3",
  GEQUANBAO: "gequbao",
} as const;

export type MediaResource = (typeof MEDIAR_ESOURCE)[keyof typeof MEDIAR_ESOURCE];