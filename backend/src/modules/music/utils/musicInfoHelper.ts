import {
  MediaPlayerKey,
  requestMusicInfo,
  MusicRequestBody,
  MusicInfo,
} from "../types/music";
import { convertObjectKeysToCamelCase } from "../../../shared/utils/namingConverter";

const allowedAppName = ["AirMusic", "音乐", "古典乐", "Spotify", "None"];

class MusicInfoHelper {
  private currentMediaPlayerKey: MediaPlayerKey | null;

  constructor() {
    this.currentMediaPlayerKey = null;
  }

  getMediaPlayerInfo(data: MusicRequestBody): MusicInfo | null {
    const pausing: MediaPlayerKey[] = [];
    for (const [key, value] of Object.entries(data) as [
      MediaPlayerKey,
      requestMusicInfo,
    ][]) {
      if (allowedAppName.includes(value.app_name)) {
        if (value.media_status === "playing") {
          this.currentMediaPlayerKey = key;
          return convertObjectKeysToCamelCase<MusicInfo>(value);
        } else if (value.media_status === "paused") {
          pausing.push(key);
        }
      }
    }
    if (pausing.includes(this.currentMediaPlayerKey)) {
      return convertObjectKeysToCamelCase<MusicInfo>(
        data[this.currentMediaPlayerKey],
      );
    }
    return null;
  }
}

export default new MusicInfoHelper();
