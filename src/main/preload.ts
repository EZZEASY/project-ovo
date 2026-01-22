import { contextBridge, ipcRenderer } from 'electron';

// 暴露给渲染进程的API
const electronAPI = {
  // 窗口控制
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    close: () => ipcRenderer.invoke('window:close'),
    toggleMaximize: () => ipcRenderer.invoke('window:toggle-maximize'),
    setAlwaysOnTop: (value: boolean) => ipcRenderer.invoke('window:set-always-on-top', value),
    setOpacity: (value: number) => ipcRenderer.invoke('window:set-opacity', value),
    startDrag: () => ipcRenderer.invoke('window:start-drag'),
  },

  // 配置存储
  store: {
    get: (key: string) => ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store:delete', key),
    getAll: () => ipcRenderer.invoke('store:get-all'),
  },

  // Shell操作
  shell: {
    openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
  },

  // 应用信息
  app: {
    getVersion: () => ipcRenderer.invoke('app:get-version'),
    getPath: (name: string) => ipcRenderer.invoke('app:get-path', name),
  },

  // 文件操作
  file: {
    read: (path: string) => ipcRenderer.invoke('file:read', path),
    write: (path: string, content: string) => ipcRenderer.invoke('file:write', path, content),
    select: (options: unknown) => ipcRenderer.invoke('file:select', options),
  },

  // 数据库
  db: {
    getPath: () => ipcRenderer.invoke('db:get-path'),
  },

  // 通知
  notification: {
    show: (title: string, body: string) => ipcRenderer.invoke('notification:show', title, body),
  },

  // AI对话
  ai: {
    chat: (messages: Array<{ role: string; content: string }>) =>
      ipcRenderer.invoke('ai:chat', messages),
    chatStream: (messages: Array<{ role: string; content: string }>) =>
      ipcRenderer.invoke('ai:chat-stream', messages),
    onStreamDelta: (callback: (text: string) => void) => {
      const listener = (_: unknown, text: string) => callback(text);
      ipcRenderer.on('ai:stream-delta', listener);
      return () => ipcRenderer.removeListener('ai:stream-delta', listener);
    },
    onStreamEnd: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on('ai:stream-end', listener);
      return () => ipcRenderer.removeListener('ai:stream-end', listener);
    },
    onStreamError: (callback: (error: string) => void) => {
      const listener = (_: unknown, error: string) => callback(error);
      ipcRenderer.on('ai:stream-error', listener);
      return () => ipcRenderer.removeListener('ai:stream-error', listener);
    },
  },

  // 事件监听
  on: (channel: string, callback: (...args: unknown[]) => void) => {
    const validChannels = [
      'voice-enabled-changed',
      'open-settings',
      'ai:stream-delta',
      'ai:stream-end',
      'ai:stream-error',
    ];
    if (validChannels.includes(channel)) {
      const listener = (_: unknown, ...args: unknown[]) => callback(...args);
      ipcRenderer.on(channel, listener);
      return () => ipcRenderer.removeListener(channel, listener);
    }
    return () => {};
  },

  // 移除事件监听
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// 类型声明
export type ElectronAPI = typeof electronAPI;
