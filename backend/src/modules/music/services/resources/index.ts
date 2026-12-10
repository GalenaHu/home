import { MusicInfo, MusicResource } from "../../types/music";
import QQMusic from "./QQMusic";
import AppleMusic from "./AppleMusic";
import createDao from "../../../../shared/database/daoFactory";
import OpenCC from "opencc-js";

const converter = OpenCC.Converter({ from: "tw", to: "cn" });

const musicDao = createDao<{ title: string } & MusicResource>("music");

async function getResource(musicInfo: MusicInfo): Promise<MusicResource> {
  let result = await getResourceFromLocal(musicInfo);
  if (!result) {
    result = await getResourceFromRemote(musicInfo);
  }
  return result;
}

async function getResourceFromLocal(
  musicInfo: MusicInfo,
): Promise<MusicResource> {
  const cachedData = await musicDao.find({ title: musicInfo.mediaTitle });
  if (cachedData[0]) {
    return {
      title: cachedData[0].title,
      lyric: cachedData[0].lyric,
      lyricType: cachedData[0].lyricType,
    };
  } else {
    return null;
  }
}

const Resources = [AppleMusic, QQMusic];

async function getResourceFromRemote(
  musicInfo: MusicInfo,
): Promise<MusicResource | null> {
  for (const R of Resources) {
    const r = new R();
    const result = await r.getResource(musicInfo);
    const { lyric, lyricType } = result;
    if (lyric) {
      const simpleLyric: string = converter(lyric); // 繁体翻译简体
      musicDao.create({
        title: musicInfo.mediaTitle,
        lyricType,
        lyric: simpleLyric,
      });
      return { ...result, lyric: simpleLyric };
    }
  }
  return null;
}

export default getResource;
