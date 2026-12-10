export type MediaStatus = "playing" | "paused" | "idle";

export type AddId = "com.apple.Music" | "com.apple.tvairplayd"; // 本地播放、airplay串流

export type RepeatType = "off" | "all" | "one"; // 循环、全部循环、单曲循环

export interface MusicInfo {
  mediaStatus: MediaStatus;
  mediaContentType: "music";
  mediaDuration: string;
  mediaPosition: string;
  mediaTitle: string;
  mediaArtist: string;
  mediaAlbumName: string;
  appId: AddId;
  appName: string;
  shuffle: "True" | "False";
  repeat: RepeatType;
  entityPicture: string;
  token: string;
  friendlyName: string;
  supportedFeatures: string;
}

export type LyricType = "ttml" | "lrc";

export interface MusicResource {
  title: string;
  lyric: string;
  lyricType: LyricType;
}
