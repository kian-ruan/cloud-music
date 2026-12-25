
export type MusicItem = {
  id: number;
  name: string;
  artists: string;
  album: string;
  picUrl: string;
  duration?: number;
};

export type SearchMusicRequest = { word: string; limit: number };

export type SearchMusicResponse<T = MusicItem> = {
  songs: T[];
  total: number;
};

export type GetMusicUrlRequest = {
  id: number;
  quality: string;
};

export type GetMusicUrlResponse = {
  url: string;
  br: number;
  level: string;
  size: number;
  md5: string;
  id: number;
};

export type GetPlaylistRequest = {
  id: number;
};

export type GetPlaylistResponse<T = MusicItem> = {
  id: number;
  name: string;
  coverImgUrl: string;
  creator: string;
  trackCount: number;
  tracks: T[];
};


export type GetMusicLyricsRequest = {
  id: number;
};

export type GetMusicLyricsResponse = {
  lyric: string;
};
