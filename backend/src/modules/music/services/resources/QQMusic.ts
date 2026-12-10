import BaseFetchResource from "./Base";
import {
  LyricType,
  MusicInfo,
  MusicResource,
  MusicResourcesToken,
} from "../../types/music";
import axios from "axios";
import createDao from "../../../../shared/database/daoFactory";

const musicDao = createDao<MusicResourcesToken>("music_token");

class QQMusic extends BaseFetchResource {
  constructor() {
    super();
  }

  async getCookie() {
    const result = await musicDao.findById(1);
    return result.qqMusicCookie;
  }

  async getHeaders() {
    return {
      "User-Agent": encodeURIComponent(
        "QQ音乐/73222 CFNetwork/1406.0.2 Darwin/22.4.0",
      ),
      Accept: "*/*",
      "Accept-Language": "zh-CN,zh-Hans;q=0.9",
      Referer: "http://y.qq.com",
      "Content-Type": "application/json; charset=UTF-8",
      Cookie: await this.getCookie(),
    };
  }

  async getId(musicInfo: MusicInfo): Promise<string | null> {
    try {
      const url = `https://c6.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?key=${encodeURIComponent(musicInfo.mediaTitle)}`;
      const res = await axios.get(url, { headers: await this.getHeaders() });
      return res.data.data.song.itemlist[0].mid;
    } catch (e) {
      //TODO: 错误上报
      console.error(e);
      return null;
    }
  }

  getLyricType(): LyricType {
    return "lrc";
  }

  async getLyric(mid: string): Promise<string | null> {
    try {
      const url = `https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?g_tk=5381&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&platform=h5&needNewCode=1&ct=121&cv=0&songmid=${mid}`;
      const res = await axios.get(url, { headers: await this.getHeaders() });
      const buffer = Buffer.from(res.data.lyric, "base64");
      return buffer.toString("utf-8");
    } catch (e) {
      //TODO: 错误上报
      console.error(e);
      return null;
    }
  }
}

export default QQMusic;
