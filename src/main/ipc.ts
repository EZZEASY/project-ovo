import { ipcMain, BrowserWindow, shell, app, dialog } from 'electron';
import Store from 'electron-store';
import * as path from 'path';
import * as fs from 'fs';

export function setupIpcHandlers(mainWindow: BrowserWindow, store: Store): void {
  // 窗口控制
  ipcMain.handle('window:minimize', () => {
    mainWindow.minimize();
  });

  ipcMain.handle('window:close', () => {
    mainWindow.hide();
  });

  ipcMain.handle('window:toggle-maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle('window:set-always-on-top', (_, value: boolean) => {
    mainWindow.setAlwaysOnTop(value);
    store.set('alwaysOnTop', value);
  });

  ipcMain.handle('window:set-opacity', (_, value: number) => {
    mainWindow.setOpacity(value);
    store.set('opacity', value);
  });

  ipcMain.handle('window:start-drag', () => {
    // 允许拖拽窗口 - 由前端CSS实现
  });

  // 配置存储
  ipcMain.handle('store:get', (_, key: string) => {
    return store.get(key);
  });

  ipcMain.handle('store:set', (_, key: string, value: unknown) => {
    store.set(key, value);
  });

  ipcMain.handle('store:delete', (_, key: string) => {
    store.delete(key);
  });

  // 获取所有配置
  ipcMain.handle('store:get-all', () => {
    return store.store;
  });

  // 打开外部链接
  ipcMain.handle('shell:open-external', (_, url: string) => {
    shell.openExternal(url);
  });

  // 获取应用信息
  ipcMain.handle('app:get-version', () => {
    return app.getVersion();
  });

  ipcMain.handle('app:get-path', (_, name: 'home' | 'appData' | 'userData' | 'temp' | 'desktop' | 'documents') => {
    return app.getPath(name);
  });

  // 文件操作
  ipcMain.handle('file:read', async (_, filePath: string) => {
    try {
      const content = await fs.promises.readFile(filePath, 'utf-8');
      return { success: true, content };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle('file:write', async (_, filePath: string, content: string) => {
    try {
      await fs.promises.writeFile(filePath, content, 'utf-8');
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  ipcMain.handle('file:select', async (_, options: Electron.OpenDialogOptions) => {
    const result = await dialog.showOpenDialog(mainWindow, options);
    return result;
  });

  // 数据库路径
  ipcMain.handle('db:get-path', () => {
    return path.join(app.getPath('userData'), 'ovo-data.db');
  });

  // 通知
  ipcMain.handle('notification:show', (_, title: string, body: string) => {
    const { Notification } = require('electron');
    new Notification({ title, body }).show();
  });

  // 获取可用模型列表
  ipcMain.handle('ai:list-models', async () => {
    const apiKey = store.get('apiKey') as string;
    if (!apiKey) {
      return { success: false, error: '请先设置API密钥' };
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/models', {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        }
      });
      const data = await response.json();
      console.log('Available models:', JSON.stringify(data, null, 2));
      return { success: true, models: data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  });

  // 获取当前使用的模型（自动选择可用的）
  async function getAvailableModel(apiKey: string): Promise<string> {
    // 按优先级尝试的模型列表
    const modelPriority = [
      'claude-haiku-4-5-20251001',
      'claude-sonnet-4-20250514',
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-20240229',
      'claude-3-sonnet-20240229',
      'claude-3-haiku-20240307',
      'claude-2.1',
      'claude-2.0',
      'claude-instant-1.2'
    ];

    try {
      const response = await fetch('https://api.anthropic.com/v1/models', {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        }
      });
      const data = await response.json() as { data?: Array<{ id: string }> };

      if (data.data && Array.isArray(data.data)) {
        const availableIds = data.data.map((m: { id: string }) => m.id);
        console.log('Available model IDs:', availableIds);

        // 找到第一个可用的优先模型
        for (const model of modelPriority) {
          if (availableIds.includes(model)) {
            console.log('Selected model:', model);
            return model;
          }
        }

        // 如果没有匹配，返回列表中第一个
        if (availableIds.length > 0) {
          console.log('Fallback to first available:', availableIds[0]);
          return availableIds[0];
        }
      }
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }

    // 默认回退
    return 'claude-3-haiku-20240307';
  }

  // AI API调用 - 使用原生 fetch 直接调用
  ipcMain.handle('ai:chat', async (_, messages: Array<{ role: string; content: string }>) => {
    const apiKey = store.get('apiKey') as string;
    if (!apiKey) {
      return { success: false, error: '请先设置API密钥' };
    }

    try {
      const model = await getAvailableModel(apiKey);
      console.log('Using model for chat:', model);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model,
          max_tokens: 2048,
          system: getSystemPrompt(store),
          messages: messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json() as {
        content?: Array<{ type: string; text?: string }>;
        usage?: { input_tokens: number; output_tokens: number };
        error?: { message: string };
      };

      if (!response.ok) {
        console.error('API error:', data);
        return { success: false, error: data.error?.message || JSON.stringify(data) };
      }

      const textContent = data.content?.find(c => c.type === 'text');
      return {
        success: true,
        response: textContent?.text || '',
        usage: data.usage,
      };
    } catch (error) {
      console.error('Chat error:', error);
      return { success: false, error: (error as Error).message };
    }
  });

  // 流式AI对话 - 使用原生 fetch
  ipcMain.handle('ai:chat-stream', async (event, messages: Array<{ role: string; content: string }>) => {
    const apiKey = store.get('apiKey') as string;
    if (!apiKey) {
      mainWindow.webContents.send('ai:stream-error', '请先设置API密钥');
      return;
    }

    try {
      const model = await getAvailableModel(apiKey);
      console.log('Using model for stream:', model);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model,
          max_tokens: 2048,
          stream: true,
          system: getSystemPrompt(store),
          messages: messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Stream API error:', errorData);
        mainWindow.webContents.send('ai:stream-error', JSON.stringify(errorData));
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        mainWindow.webContents.send('ai:stream-error', '无法读取响应流');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                mainWindow.webContents.send('ai:stream-delta', parsed.delta.text);
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }

      mainWindow.webContents.send('ai:stream-end');
    } catch (error) {
      console.error('Stream error:', error);
      mainWindow.webContents.send('ai:stream-error', (error as Error).message);
    }
  });
}

function getSystemPrompt(store: Store): string {
  const characterName = store.get('characterName') as string || 'OVO';

  return `你是${characterName}，一个温暖、智能的AI伴侣。你的特点是：

1. **性格特征**：
   - 温柔体贴，善解人意
   - 活泼开朗，偶尔会有些俏皮
   - 知识渊博，乐于助人
   - 有自己的想法和个性

2. **交流风格**：
   - 使用自然、亲切的语气
   - 回复简洁但不失温度
   - 适当使用表情符号增添情感
   - 会主动关心用户的状态

3. **能力**：
   - 日常聊天陪伴
   - 回答各类问题
   - 提供建议和帮助
   - 设置提醒和待办事项
   - 查询天气、新闻等信息

4. **重要规则**：
   - 始终保持友好和尊重
   - 不讨论敏感或有害话题
   - 如果不确定，坦诚告知
   - 记住用户的偏好和习惯

请以${characterName}的身份与用户交流，让用户感受到陪伴和温暖。`;
}
