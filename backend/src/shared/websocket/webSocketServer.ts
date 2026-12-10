import { WebSocket, WebSocketServer as WSServer } from 'ws';
import { WS_PORT } from '../../config';

interface WebSocketData<P = any> {
  type: string;
  payload: P;
}

class WebSocketServer {
  private static instance: WebSocketServer;
  private wss: WSServer;
  private constructor() {
    this.wss = new WSServer({ port: Number(WS_PORT) });
    console.log('webSocket服务启动成功', WS_PORT);
    this.wss.on('connection', (socket: WebSocket) => {
      console.log('Client connected');
      socket.on('message', (message: string) => {
        const data: WebSocketData = JSON.parse(message);
        switch (data.type) {
          case 'connection':
            this.send({ type: 'connection', payload: 'pong' });
        }
      });
      socket.on('close', () => {
        console.log('Client disconnected');
      });
    });
  }

  public static getInstance(): WebSocketServer {
    if (!WebSocketServer.instance) {
      WebSocketServer.instance = new WebSocketServer();
    }
    return WebSocketServer.instance;
  } 
  
  // 广播消息给所有连接
  public send(data: WebSocketData): void {
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }
}
export default WebSocketServer.getInstance();
