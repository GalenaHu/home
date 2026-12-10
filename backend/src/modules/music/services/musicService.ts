import getResource from "./resources";
import { MusicInfo } from "../types/music";

/**
 * Service用来处理逻辑，返回结果给Controller
 */
class Service {
  async getResource(musicInfo: MusicInfo) {
    return await getResource(musicInfo);
  }
}

const service = new Service();

export default service;
