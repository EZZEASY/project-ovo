import React, { useState } from 'react';

interface Settings {
  apiKey: string;
  voiceEnabled: boolean;
  characterName: string;
  alwaysOnTop: boolean;
  opacity: number;
}

interface SettingsPanelProps {
  settings: Settings;
  onUpdateSetting: (key: keyof Settings, value: unknown) => void;
  onClose: () => void;
  onClearMessages: () => void;
}

export function SettingsPanel({
  settings,
  onUpdateSetting,
  onClose,
  onClearMessages,
}: SettingsPanelProps) {
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey || '');

  const handleSaveApiKey = () => {
    onUpdateSetting('apiKey', apiKeyInput);
  };

  const handleOpacityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    onUpdateSetting('opacity', value);
    window.electronAPI?.window.setOpacity(value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="w-[90%] max-w-md glass rounded-2xl overflow-hidden animate-slide-up">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ovo-primary/20">
          <h2 className="text-lg font-medium gradient-text">设置</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 设置内容 */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* API密钥设置 */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Claude API 密钥</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="sk-ant-..."
                  className="w-full px-4 py-2 bg-ovo-dark/50 border border-ovo-primary/20 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-ovo-primary/50"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showApiKey ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 bg-ovo-primary text-white text-sm rounded-lg hover:bg-ovo-primary/80 transition-colors"
              >
                保存
              </button>
            </div>
            <p className="text-xs text-slate-500">
              获取密钥：
              <button
                onClick={() => window.electronAPI?.shell.openExternal('https://console.anthropic.com/')}
                className="text-ovo-accent hover:underline ml-1"
              >
                Anthropic Console
              </button>
            </p>
          </div>

          {/* 角色名称 */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">角色名称</label>
            <input
              type="text"
              value={settings.characterName}
              onChange={(e) => onUpdateSetting('characterName', e.target.value)}
              placeholder="OVO"
              className="w-full px-4 py-2 bg-ovo-dark/50 border border-ovo-primary/20 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-ovo-primary/50"
            />
          </div>

          {/* 窗口透明度 */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              窗口透明度: {Math.round(settings.opacity * 100)}%
            </label>
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              value={settings.opacity}
              onChange={handleOpacityChange}
              className="w-full h-2 bg-ovo-dark rounded-lg appearance-none cursor-pointer accent-ovo-primary"
            />
          </div>

          {/* 开关选项 */}
          <div className="space-y-4">
            {/* 语音功能 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-300">语音功能</p>
                <p className="text-xs text-slate-500">启用语音输入和输出</p>
              </div>
              <button
                onClick={() => onUpdateSetting('voiceEnabled', !settings.voiceEnabled)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.voiceEnabled ? 'bg-ovo-primary' : 'bg-slate-600'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.voiceEnabled ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* 窗口置顶 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-300">窗口置顶</p>
                <p className="text-xs text-slate-500">保持窗口在最上层</p>
              </div>
              <button
                onClick={() => {
                  onUpdateSetting('alwaysOnTop', !settings.alwaysOnTop);
                  window.electronAPI?.window.setAlwaysOnTop(!settings.alwaysOnTop);
                }}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.alwaysOnTop ? 'bg-ovo-primary' : 'bg-slate-600'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.alwaysOnTop ? 'translate-x-6' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 危险操作 */}
          <div className="pt-4 border-t border-ovo-primary/20 space-y-3">
            <button
              onClick={() => {
                if (confirm('确定要清空所有聊天记录吗？')) {
                  onClearMessages();
                }
              }}
              className="w-full px-4 py-2 bg-red-500/20 text-red-400 text-sm rounded-lg hover:bg-red-500/30 transition-colors"
            >
              清空聊天记录
            </button>
          </div>
        </div>

        {/* 底部信息 */}
        <div className="px-6 py-4 border-t border-ovo-primary/20 text-center">
          <p className="text-xs text-slate-500">
            OVO AI Companion v1.0.0
          </p>
          <p className="text-xs text-slate-600 mt-1">
            快捷键: Cmd/Ctrl + Shift + O 显示/隐藏窗口
          </p>
        </div>
      </div>
    </div>
  );
}
