import { useRef } from 'react';

const WEBSOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL;
const HEART_BEAT_INTERVAL = 60 * 1000;
const PONG_TIMEOUT = 5 * 1000;
const RECONNECT_BASE_DELAY = 1000; // 初始 1s
const RECONNECT_MAX_DELAY = 30_000; // 最大 30s

export interface WebSocketData<P = any> {
  type: string;
  payload: P;
}

type WebSocketCallback<P = any> = (data: P) => void;

class WebSocketHelper {
  private static instance: WebSocketHelper;
  private ws!: WebSocket;
  private callbacks: Map<string, WebSocketCallback[]>;
  private onErrors: Map<string, (message: string) => void>;

  private heartBeatIntervalId: ReturnType<typeof setInterval> | null = null;
  private pongTimeoutId: ReturnType<typeof setTimeout> | null = null;

  private reconnectAttempts = 0;
  private isManuallyClosed = false;

  private constructor() {
    this.callbacks = new Map();
    this.onErrors = new Map();
    this.send = this.send.bind(this);
    this.register = this.register.bind(this);
    this.unRegister = this.unRegister.bind(this);
    this.setOnError = this.setOnError.bind(this);
    this.close = this.close.bind(this);
    this.connect();
  }

  public static getInstance() {
    if (!this.instance) {
      this.instance = new WebSocketHelper();
    }
    return this.instance;
  }

  private connect() {
    this.ws = new WebSocket(WEBSOCKET_URL);

    this.ws.onopen = this.onOpen;
    this.ws.onmessage = this.onMessage;
    this.ws.onerror = this.onError;
    this.ws.onclose = this.onClose;
  }

  public send<P>(data: WebSocketData<P>) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      this.triggerErrors('WebSocket 未连接，消息发送失败');
    }
  }

  public register<P>(type: string, action: WebSocketCallback<P>) {
    const list = this.callbacks.get(type) || [];
    list.push(action);
    this.callbacks.set(type, list);
  }

  public unRegister(type: string, action?: WebSocketCallback) {
    if (!this.callbacks.has(type)) return;
    if (!action) {
      this.callbacks.delete(type);
      return;
    }
    const newList = this.callbacks.get(type)!.filter((cb) => cb !== action);
    this.callbacks.set(type, newList);
  }

  public setOnError(module: string, onError: (message: string) => void) {
    this.onErrors.set(module, onError);
  }

  public close() {
    this.isManuallyClosed = true;
    this.clearHeartBeat();
    this.clearPongTimeout();
    this.ws.close();
  }


  private triggerErrors(message: string) {
    console.error('WebSocket error:', message);
    this.onErrors.forEach((fn) => fn(message));
  }

  private onOpen = () => {
    console.log('WebSocket connected');
    this.reconnectAttempts = 0; // 重置重连次数
    this.heartBeat();
  };

  private onMessage = (event: MessageEvent) => {
    try {
      const data: WebSocketData = JSON.parse(event.data);
      const list = this.callbacks.get(data.type) || [];
      list.forEach((cb) => cb(data.payload));
      if (data.type === 'connection' && data.payload === 'pong') {
        this.clearPongTimeout();
      }
    } catch (e) {
      console.error('onMessage parse error:', e);
    }
  };

  private onError = () => {
    this.triggerErrors('WebSocket 发生错误');
  };

  private onClose = () => {
    this.triggerErrors('WebSocket 连接关闭');
    this.clearHeartBeat();
    this.clearPongTimeout();

    if (!this.isManuallyClosed) {
      this.reconnect();
    }
  };

  private heartBeat = () => {
    this.clearHeartBeat();
    this.heartBeatIntervalId = setInterval(() => {
      this.send({ type: 'connection', payload: 'ping' });
      this.clearPongTimeout();
      this.pongTimeoutId = setTimeout(() => {
        this.triggerErrors('WebSocket 心跳超时');
        this.ws.close(); // 触发重连
      }, PONG_TIMEOUT);
    }, HEART_BEAT_INTERVAL);
  };

  private clearHeartBeat = () => {
    if (this.heartBeatIntervalId) {
      clearInterval(this.heartBeatIntervalId);
      this.heartBeatIntervalId = null;
    }
  };

  private clearPongTimeout = () => {
    if (this.pongTimeoutId) {
      clearTimeout(this.pongTimeoutId);
      this.pongTimeoutId = null;
    }
  };

  /** 自动重连（指数退避） */
  private reconnect() {
    const delay = Math.min(
      RECONNECT_BASE_DELAY * Math.pow(2, this.reconnectAttempts),
      RECONNECT_MAX_DELAY
    );
    console.log(
      `WebSocket 尝试重连，第 ${this.reconnectAttempts + 1} 次，${delay}ms 后`
    );
    setTimeout(() => {
      if (!this.isManuallyClosed) {
        this.reconnectAttempts++;
        this.connect();
      }
    }, delay);
  }
}

const useWebSocket = () => {
  const wsHelper = useRef<WebSocketHelper>(WebSocketHelper.getInstance());
  return {
    send: wsHelper.current.send,
    register: wsHelper.current.register,
    unRegister: wsHelper.current.unRegister,
  };
};

export default useWebSocket;
