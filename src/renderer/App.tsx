import React, { useState, useEffect, useCallback } from 'react';
import { TitleBar } from './components/TitleBar';
import { Avatar } from './components/Avatar';
import { ChatPanel } from './components/ChatPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { StatusBar } from './components/StatusBar';
import { useChat } from './hooks/useChat';
import { useVoice } from './hooks/useVoice';
import { useSettings } from './hooks/useSettings';
import type { Emotion } from '../types';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>('neutral');
  const [isListening, setIsListening] = useState(false);

  const { settings, updateSetting, isLoading: settingsLoading } = useSettings();
  const { messages, isTyping, sendMessage, clearMessages } = useChat({
    onEmotionChange: setCurrentEmotion,
  });
  const { startListening, stopListening, isSupported: voiceSupported } = useVoice({
    onResult: (text) => {
      if (text.trim()) {
        sendMessage(text);
      }
    },
    onStart: () => setIsListening(true),
    onEnd: () => setIsListening(false),
  });

  // 监听打开设置事件
  useEffect(() => {
    const cleanup = window.electronAPI?.on('open-settings', () => {
      setShowSettings(true);
    });
    return cleanup;
  }, []);

  const handleVoiceToggle = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const handleSendMessage = useCallback((text: string) => {
    sendMessage(text);
  }, [sendMessage]);

  if (settingsLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-ovo-darker">
        <div className="text-ovo-primary animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-ovo-darker via-ovo-dark to-ovo-darker rounded-2xl overflow-hidden border border-ovo-primary/20">
      {/* 标题栏 */}
      <TitleBar onSettingsClick={() => setShowSettings(true)} />

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 虚拟形象区域 */}
        <div className="h-[280px] flex-shrink-0 relative">
          <Avatar
            emotion={currentEmotion}
            isListening={isListening}
            isSpeaking={isTyping}
          />
        </div>

        {/* 聊天区域 */}
        <div className="flex-1 overflow-hidden">
          <ChatPanel
            messages={messages}
            isTyping={isTyping}
            onSendMessage={handleSendMessage}
            onVoiceToggle={handleVoiceToggle}
            isListening={isListening}
            voiceEnabled={settings.voiceEnabled && voiceSupported}
          />
        </div>
      </div>

      {/* 状态栏 */}
      <StatusBar
        isConnected={!!settings.apiKey}
        voiceEnabled={settings.voiceEnabled}
        isListening={isListening}
      />

      {/* 设置面板 */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onUpdateSetting={updateSetting}
          onClose={() => setShowSettings(false)}
          onClearMessages={clearMessages}
        />
      )}
    </div>
  );
}

export default App;
