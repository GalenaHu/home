/**
 * Controller用于接受数据、返回数据给前端
 */
import { Context } from "koa";

/**
 * 返回hello world
 * @param ctx
 */
export const allNeedReminder = async (ctx: Context) => {
  ctx.status = 200;
};
