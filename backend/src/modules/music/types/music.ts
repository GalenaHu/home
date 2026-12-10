export type MediaPlayerKey = "ke_ting" | "wo_shi";

type MediaStatus = "playing" | "paused" | "idle";

type AddId = "com.apple.Music" | "com.apple.tvairplayd"; // 本地播放、airplay串流

type RepeatType = "off" | "all" | "one"; // 循环、全部循环、单曲循环

export interface requestMusicInfo {
  media_status: MediaStatus;
  media_content_type: "music";
  media_duration: string;
  media_position: string;
  media_title: string;
  media_artist: string;
  media_album_name: string;
  app_id: AddId;
  app_name: string;
  shuffle: "True" | "False"; // 随机播放
  repeat: RepeatType;
  entity_picture: string;
  token: string;
  friendly_name: string;
  supported_features: string; //https://community.home-assistant.io/t/how-to-read-interpret-supported-features/114152
}

export type MusicRequestBody = Record<MediaPlayerKey, requestMusicInfo>;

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

export interface MusicResourcesToken {
  qqMusicCookie: string;
  appleMusicAuthorization: string;
  appleMusicMediaUserToken: string;
}
