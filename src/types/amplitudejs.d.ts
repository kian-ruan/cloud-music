
declare module "amplitudejs" {
  /* ==============================
   * 基础类型
   * ============================== */

  export type PlayerState = "playing" | "paused" | "stopped";

  export type PreloadType = "auto" | "metadata" | "none";

  export type PlaybackSpeed = 1 | 1.5 | 2;

  export type SongIndex = number;

  export type PlaylistKey = string;

  export type TimeCallback = () => void;



  export interface TimeCallbacks {
    [seconds: number]: TimeCallback;
  }

  /**
   * 歌曲对象
   */
  export interface Song {
    /** 歌曲 ID */
    id: number;

    // 歌词
    lyrics?: string;

    /** 歌曲名称 */
    name: string;

    /** 歌手 */
    artist: string;

    /** 专辑 */
    album?: string;
    
    // 文件大小
    size?: number

    /** 音频地址（唯一必需字段） */
    url?: string;

    /** 封面地址 */
    cover_art_url?: string;

    /** 是否为直播音频 */
    live?: boolean;

    /** 歌曲可视化配置 key */
    visualization?: string;

    /** 歌曲时间节点回调 */
    // time_callbacks?: TimeCallbacks;

    // 歌曲时长
    duration?: number | string;

    media_resource: string;

    /** 允许自定义歌曲元数据 */
    // [key: string]: unknown;
  }

  /**
   * 歌单对象
   */
  export interface Playlist {
    /** 歌单歌曲，可以是全局歌曲索引或独立歌曲对象 */
    songs: Array<number | Song>;

    /** 歌单名称 */
    title?: string;

    /** 歌单作者 */
    author?: string;

    /** 歌单封面 */
    cover_art_url?: string;

    /** 自定义歌单元数据 */
    [key: string]: unknown;
  }

  /**
   * 歌单元数据
   */
  export interface PlaylistMetadata {
    title?: string;
    author?: string;
    cover_art_url?: string;
    [key: string]: unknown;
  }

  /**
   * 歌曲元数据
   */
  export type SongMetadata = Partial<Song>;

  /* ==============================
   * 回调类型
   * ============================== */

  export interface AmplitudeCallbacks {
    /** 初始化完成 */
    initialized?: () => void;

    /** 音频停止 */
    stop?: () => void;

    /** 歌曲重复播放 */
    song_repeated?: () => void;

    /** 播放下一首 */
    next?: () => void;

    /** 播放上一首 */
    prev?: () => void;

    /** 专辑发生变化 */
    album_change?: () => void;

    /** 歌曲发生变化 */
    song_change?: () => void;

    /** 歌单发生变化 */
    playlist_changed?: () => void;

    /** HTML5 Audio 事件 */
    abort?: (event: Event) => void;
    error?: (event: Event) => void;
    loadeddata?: (event: Event) => void;
    loadedmetadata?: (event: Event) => void;
    loadstart?: (event: Event) => void;
    pause?: (event: Event) => void;
    playing?: (event: Event) => void;
    play?: (event: Event) => void;
    progress?: (event: Event) => void;
    ratechange?: (event: Event) => void;
    seeked?: (event: Event) => void;
    seeking?: (event: Event) => void;
    stalled?: (event: Event) => void;
    suspend?: (event: Event) => void;
    timeupdate?: (event: Event) => void;
    volumechange?: (event: Event) => void;
    waiting?: (event: Event) => void;
    canplay?: (event: Event) => void;
    canplaythrough?: (event: Event) => void;
    durationchange?: (event: Event) => void;
    ended?: (event: Event) => void;

    [key: string]: ((event?: Event) => void) | undefined;
  }

  /* ==============================
   * 可视化配置
   * ============================== */

  export interface Visualization {
    [key: string]: unknown;
  }

  export interface VisualizationPreferences {
    [key: string]: unknown;
  }

  export interface WaveformConfig {
    /** 波形采样率 */
    sample_rate?: number;
  }

  /* ==============================
   * 键盘快捷键
   * ============================== */

  export interface KeyBinding {
    /** 对应的 AmplitudeJS 方法 */
    method: string;

    /** 是否阻止默认浏览器行为 */
    preventDefault?: boolean;

    [key: string]: unknown;
  }

  export interface Bindings {
    [key: string]: KeyBinding;
  }

  /* ==============================
   * 初始化配置
   * ============================== */

  export interface AmplitudeConfig {
    /** 歌曲列表 */
    songs?: Song[];

    /** 歌单集合 */
    playlists?: Record<PlaylistKey, Playlist>;

    /** 初始化时的歌曲索引 */
    start_song?: number;

    /** 初始化时的歌单 key */
    starting_playlist?: PlaylistKey;

    /** 初始化时歌单中的歌曲索引 */
    starting_playlist_song?: number;

    /** 初始化是否开启随机播放 */
    shuffle_on?: boolean;

    /** 默认歌曲封面 */
    default_album_art?: string;

    /** 默认歌单封面 */
    default_playlist_art?: string;

    /** 是否开启调试 */
    debug?: boolean;

    /** 初始音量，0 - 1 */
    volume?: number;

    /** 音量增加幅度 */
    volume_increment?: number;

    /** 音量减少幅度 */
    volume_decrement?: number;

    /** SoundCloud Client ID */
    soundcloud_client?: string;

    /** 是否使用 SoundCloud 自带封面 */
    soundcloud_use_art?: boolean;

    /** 键盘快捷键 */
    bindings?: Bindings;

    /** 歌曲播放结束后是否自动播放下一首 */
    continue_next?: boolean;

    /** 歌曲之间的延迟，毫秒 */
    delay?: number;

    /** 播放速度 */
    playback_speed?: PlaybackSpeed;

    /** 回调函数 */
    callbacks?: AmplitudeCallbacks;

    /** 可视化配置 */
    visualizations?: Record<string, Visualization>;

    /** 波形配置 */
    waveforms?: WaveformConfig;

    /** 音频预加载策略 */
    preload?: PreloadType | null;

    [key: string]: unknown;
  }

  /* ==============================
   * AmplitudeJS API
   * ============================== */

  export interface AmplitudeStatic {
    /**
     * 初始化播放器
     */
    init(config: AmplitudeConfig): void;

    /**
     * 获取当前播放器配置
     */
    getConfig(): AmplitudeConfig;

    /**
     * 重新绑定动态添加的 DOM 元素
     */
    bindNewElements(): void;

    /* ---------- 播放控制 ---------- */

    /** 播放 */
    play(): void;

    /** 暂停 */
    pause(): void;

    /** 停止 */
    stop(): void;

    /** 播放下一首 */
    next(playlistKey?: PlaylistKey | null): void;

    /** 播放上一首 */
    prev(playlistKey?: PlaylistKey | null): void;

    /** 播放指定索引歌曲 */
    playSongAtIndex(songIndex: SongIndex): void;

    /** 播放指定歌单中的歌曲 */
    playPlaylistSongAtIndex(
      songIndex: SongIndex,
      playlistKey: PlaylistKey
    ): void;

    /** 立即播放指定歌曲 */
    playNow(song: Song): void;

    /* ---------- 播放状态 ---------- */

    /** 获取播放器状态 */
    getPlayerState(): PlayerState;

    /** 获取当前歌曲索引 */
    getActiveIndex(): number;

    /** 获取考虑随机播放后的歌曲索引 */
    getActiveIndexState(): number;

    /** 获取当前播放歌曲元数据 */
    getActiveSongMetadata(): Song;

    /** 获取当前播放歌单 key */
    getActivePlaylist(): PlaylistKey | null;

    /** 获取当前播放歌单元数据 */
    getActivePlaylistMetadata(): PlaylistMetadata;

    /** 获取当前播放器版本 */
    getVersion(): string;

    /* ---------- 歌曲管理 ---------- */

    /** 获取所有歌曲 */
    getSongs(): Song[];

    /** 获取指定索引歌曲 */
    getSongAtIndex(index: SongIndex): Song;

    /** 添加歌曲，返回歌曲索引 */
    addSong(song: Song): number;

    /** 在歌曲列表开头插入歌曲，返回歌曲索引 */
    prependSong(song: Song): number;

    /** 删除全局歌曲 */
    removeSong(index: SongIndex): void;

    /** 获取当前歌曲播放顺序 */
    getSongsState(): number[];

    /** 设置歌曲元数据 */
    setSongMetaData(
      index: SongIndex,
      metadata: SongMetadata
    ): void;

    /* ---------- 歌单管理 ---------- */

    /** 获取指定歌单的歌曲 */
    getSongsInPlaylist(playlistKey: PlaylistKey): Song[];

    /** 获取指定歌单索引的歌曲 */
    getSongAtPlaylistIndex(
      playlistKey: PlaylistKey,
      index: SongIndex
    ): Song;

    /** 获取歌单当前播放顺序 */
    getSongsStatePlaylist(playlistKey: PlaylistKey): number[];

    /** 添加歌曲到指定歌单 */
    addSongToPlaylist(
      song: Song,
      playlistKey: PlaylistKey
    ): void;

    /** 删除指定歌单中的歌曲 */
    removeSongFromPlaylist(
      index: SongIndex,
      playlistKey: PlaylistKey
    ): void;

    /** 添加歌单 */
    addPlaylist(
      key: PlaylistKey,
      metadata: PlaylistMetadata,
      songs: Array<Song | number>
    ): void;

    /** 设置歌单元数据 */
    setPlaylistMetaData(
      playlistKey: PlaylistKey,
      metadata: Partial<PlaylistMetadata>
    ): void;

    /* ---------- 随机播放 ---------- */

    /** 获取全局随机播放状态 */
    getShuffle(): boolean;

    /** 设置全局随机播放状态 */
    setShuffle(enabled: boolean): void;

    /** 获取指定歌单随机播放状态 */
    getShufflePlaylist(playlistKey: PlaylistKey): boolean;

    /** 设置指定歌单随机播放状态 */
    setShufflePlaylist(
      playlistKey: PlaylistKey,
      enabled: boolean
    ): void;

    /* ---------- 循环播放 ---------- */

    /** 获取全局循环状态 */
    getRepeat(): boolean;

    /** 设置全局循环状态 */
    setRepeat(enabled: boolean): void;

    /** 设置单曲循环状态 */
    setRepeatSong(enabled: boolean): void;

    /** 获取指定歌单循环状态 */
    getRepeatPlaylist(playlistKey: PlaylistKey): boolean;

    /** 设置指定歌单循环状态 */
    setRepeatPlaylist(
      playlistKey: PlaylistKey,
      enabled: boolean
    ): void;

    /* ---------- 封面设置 ---------- */

    /** 获取默认歌曲封面 */
    getDefaultAlbumArt(): string;

    /** 设置默认歌曲封面 */
    setDefaultAlbumArt(url: string): void;

    /** 获取默认歌单封面 */
    getDefaultPlaylistArt(): string;

    /** 设置默认歌单封面 */
    setDefaultPlaylistArt(url: string): void;

    /* ---------- 音频控制 ---------- */

    /** 获取原生 Audio 元素 */
    getAudio(): HTMLAudioElement;

    /** 获取 Web Audio Analyser */
    getAnalyser(): AnalyserNode;

    /** 获取缓冲百分比 */
    getBuffered(): number;

    /** 获取当前歌曲播放百分比 */
    getSongPlayedPercentage(): number;

    /** 获取当前歌曲已播放秒数 */
    getSongPlayedSeconds(): number;

    /** 获取当前歌曲总时长 */
    getSongDuration(): number;

    /** 设置歌曲播放百分比，0 - 100 */
    setSongPlayedPercentage(percentage: number): void;

    /** 跳转到指定秒数 */
    skipTo(
      seconds: number,
      songIndex: SongIndex,
      playlistKey?: PlaylistKey | null
    ): void;

    /* ---------- 播放速度 ---------- */

    /** 获取播放速度 */
    getPlaybackSpeed(): number;

    /** 设置播放速度 */
    setPlaybackSpeed(speed: PlaybackSpeed): void;

    /* ---------- 延迟设置 ---------- */

    /** 获取歌曲切换延迟 */
    getDelay(): number;

    /** 设置歌曲切换延迟，毫秒 */
    setDelay(milliseconds: number): void;

    /* ---------- 调试 ---------- */

    /** 设置调试模式 */
    setDebug(enabled: boolean): void;

    /* ---------- 可视化 ---------- */

    /** 注册可视化效果 */
    registerVisualization(
      visualization: Visualization,
      preferences?: VisualizationPreferences
    ): void;

    /** 设置全局可视化效果 */
    setGlobalVisualization(visualizationKey: string): void;

    /** 设置歌单可视化效果 */
    setPlaylistVisualization(
      playlistKey: PlaylistKey,
      visualizationKey: string
    ): void;

    /** 设置指定歌曲可视化效果 */
    setSongVisualization(
      songIndex: SongIndex,
      visualizationKey: string
    ): void;

    /** 设置歌单中指定歌曲的可视化效果 */
    setSongInPlaylistVisualization(
      playlistKey: PlaylistKey,
      songIndex: SongIndex,
      visualizationKey: string
    ): void;
  }

  const Amplitude: AmplitudeStatic;

  export default Amplitude;
}
