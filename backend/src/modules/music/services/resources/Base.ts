import { LyricType, MusicInfo, MusicResource } from "../../types/music";

abstract class BaseFetchResource {
  abstract getHeaders(): Promise<object>;

  abstract getId(musicInfo: MusicInfo): Promise<string | null>;

  abstract getLyricType(): LyricType;

  abstract getLyric(id: string): Promise<string | null>;

  async getResource(musicInfo: MusicInfo): Promise<MusicResource | null> {
    const id = await this.getId(musicInfo);
    if (!id) {
      return null;
    }
    const lyric = await this.getLyric(id);
    const lyricType = this.getLyricType();
    return { title: musicInfo.mediaTitle, lyric, lyricType };
  }
}

export default BaseFetchResource;
