# Home

家庭信息屏：矩阵时钟、音乐封面与同步歌词，以及人脸检测相关界面。前端使用 React / Vite，后端使用 Koa / TypeScript，通过 WebSocket 推送音乐信息。

## 项目结构

- `frontend/`：信息屏界面。
- `backend/`：音乐与提醒接口、WebSocket 服务及 MySQL 访问。
- 时钟统一使用 npm 包 [`matrix-clock`](https://www.npmjs.com/package/matrix-clock)，不在本仓库复制实现。

## 前端

```sh
cd frontend
npm ci
cp .env.example .env.local
# 编辑 .env.local，配置后端地址、MediaPipe WASM/模型及默认背景资源。
npm run dev
```

生产构建运行 `npm run build`，类型检查运行 `npm run tsc`。

## 后端

```sh
cd backend
npm install
cp .env.example .env
cp nodemon.example.json nodemon.json
# 编辑 .env，填写本机 MySQL 和 Home Assistant 配置。
npm start
```

后端需要配置可用的 MySQL 数据库与相应业务表。本仓库不包含数据库数据、密码或现有设备的本地配置。

使用 PM2 时，复制 `ecosystem.config.example.js` 为 `ecosystem.config.js`，然后运行 `npm run build` 和 `npm run pro`。

本机 `.env*`、`nodemon.json`、`ecosystem.config.js`、依赖及构建目录均不提交；示例文件可以提交。
