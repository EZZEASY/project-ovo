export interface ElectronAPI {
  window: {
    minimize: () => Promise<void>;
    close: () => Promise<void>;
    toggleMaximize: () => Promise<void>;
    setAlwaysOnTop: (value: boolean) => Promise<void>;
    setOpacity: (value: number) => Promise<void>;
    startDrag: () => Promise<void>;
  };
  store: {
    get: (key: string) => Promise<unknown>;
    set: (key: string, value: unknown) => Promise<void>;
    delete: (key: string) => Promise<void>;
    getAll: () => Promise<Record<string, unknown>>;
  };
  shell: {
    openExternal: (url: string) => Promise<void>;
  };
  app: {
    getVersion: () => Promise<string>;
    getPath: (name: string) => Promise<string>;
  };
  file: {
    read: (path: string) => Promise<{ success: boolean; content?: string; error?: string }>;
    write: (path: string, content: string) => Promise<{ success: boolean; error?: string }>;
    select: (options: unknown) => Promise<Electron.OpenDialogReturnValue>;
  };
  db: {
    getPath: () => Promise<string>;
  };
  notification: {
    show: (title: string, body: string) => Promise<void>;
  };
  ai: {
    chat: (messages: Array<{ role: string; content: string }>) => Promise<{
      success: boolean;
      response?: string;
      error?: string;
      usage?: { input_tokens: number; output_tokens: number };
    }>;
    chatStream: (messages: Array<{ role: string; content: string }>) => Promise<void>;
    onStreamDelta: (callback: (text: string) => void) => () => void;
    onStreamEnd: (callback: () => void) => () => void;
    onStreamError: (callback: (error: string) => void) => () => void;
  };
  on: (channel: string, callback: (...args: unknown[]) => void) => () => void;
  removeAllListeners: (channel: string) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
