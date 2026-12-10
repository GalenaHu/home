/**
 * Controller用于接受数据、返回数据给前端
 */
import { Context } from "koa";
import service from "../services/musicService";
import { MusicRequestBody } from "../types/music";
import musicInfoHelper from "../utils/musicInfoHelper";
import websocket from "../../../shared/websocket/webSocketServer";
import { HA_HOST } from "../../../config";

/**
 * @param ctx
 */
export const musicChange = async (ctx: Context) => {
  const requestBody = ctx.request.body as MusicRequestBody;
  const curMusicInfo = musicInfoHelper.getMediaPlayerInfo(requestBody);

  websocket.send({
    type: "music/info",
    payload: {
      ...curMusicInfo,
      entityPicture: `${HA_HOST}${curMusicInfo.entityPicture}`,
    },
  });
  if (curMusicInfo.mediaStatus === "playing") {
    const resource = await service.getResource(curMusicInfo);
    websocket.send({ type: "music/resource", payload: resource });
  }
  ctx.status = 200;
};
