import BaseFetchResource from "./Base";
import { LyricType, MusicInfo, MusicResourcesToken } from "../../types/music";
import axios from "axios";
import createDao from "../../../../shared/database/daoFactory";

const musicDao = createDao<MusicResourcesToken>("music_token");

class AppleMusic extends BaseFetchResource {
  constructor() {
    super();
  }

  async getAuthorization() {
    const result = await musicDao.findById(1);
    return result.appleMusicAuthorization;
  }

  async getMediaUserToken() {
    const result = await musicDao.findById(1);
    return result.appleMusicMediaUserToken;
  }

  async getHeaders() {
    return {
      accept: "*/*",
      "accept-language": "zh-CN,zh;q=0.9,zh-TW;q=0.8,en-US;q=0.7,en;q=0.6",
      authorization: await this.getAuthorization(),
      dnt: 1,
      "media-user-token": await this.getMediaUserToken(),
      origin: "https://music.apple.com",
      priority: "u=1, i",
      referer: "https://music.apple.com/",
      "sec-ch-ua": `"Chromium";v="136", "Google Chrome";v="136", "Not.A/Brand";v="99"`,
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": "macOS",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-site",
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
    };
  }

  async getId(musicInfo: MusicInfo): Promise<string | null> {
    try {
      const url = `https://amp-api-edge.music.apple.com/v1/catalog/cn/search?l=zh-Hans-CN&limit=5&platform=web&term=${encodeURIComponent(musicInfo.mediaTitle)}&types=songs&with=lyricHighlights%2Clyrics%2CnaturalLanguage%2CserverBubbles%2Csubtitles`;
      const res = await axios.get(url, { headers: await this.getHeaders() });
      const music = res.data.results.song.data[0];
      if (music.attributes.hasLyrics) {
        return music.href.split("?")[0];
      }
      return null;
    } catch (e) {
      //TODO: 错误上报
      console.error(e);
      return null;
    }
  }

  getLyricType(): LyricType {
    return "ttml";
  }

  async getLyric(href: string): Promise<string | null> {
    try {
      const url = `https://amp-api-edge.music.apple.com${href}/syllable-lyrics`;
      const res = await axios.get(url, { headers: await this.getHeaders() });
      //部分歌词开始结束时间是"123.45s"格式，这里修改为"hh:mm:ss.sss"格式
      return convertTtmlTimestamps(res.data.data[0].attributes.ttml);
    } catch (e) {
      //TODO: 错误上报
      console.error(e);
      return null;
    }
  }
}

function convertTimeString(secondsStr: string): string {
  const match = secondsStr.match(/^([\d.]+)s$/);
  if (!match) return secondsStr; // 返回原值，如果不是合法格式

  const totalSeconds = parseFloat(match[1]);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toFixed(3).padStart(6, "0"),
  ].join(":");
}

function convertTtmlTimestamps(ttml: string): string {
  return ttml.replace(/\b(begin|end)="([\d.]+)s"/g, (_, attr, secondsStr) => {
    const formattedTime = convertTimeString(`${secondsStr}s`);
    return `${attr}="${formattedTime}"`;
  });
}

export default AppleMusic;
