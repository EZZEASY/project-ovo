import React, { useState, useRef, useEffect } from 'react';
import type { Message } from '../../types';

interface ChatPanelProps {
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (text: string) => void;
  onVoiceToggle: () => void;
  isListening: boolean;
  voiceEnabled: boolean;
}

export function ChatPanel({
  messages,
  isTyping,
  onSendMessage,
  onVoiceToggle,
  isListening,
  voiceEnabled,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isTyping) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <div className="text-4xl mb-4">👋</div>
            <p className="text-sm">你好！我是OVO，很高兴认识你</p>
            <p className="text-xs text-slate-600 mt-2">试着和我说点什么吧~</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} message-bubble`}
            >
              <div
                className={`max-w-[85%] px-4 py-2 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-ovo-primary text-white rounded-br-md'
                    : 'glass text-slate-200 rounded-bl-md'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                <p
                  className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-white/60' : 'text-slate-500'
                  }`}
                >
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}

        {/* 打字指示器 */}
        {isTyping && (
          <div className="flex justify-start message-bubble">
            <div className="glass px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="p-4 border-t border-ovo-primary/10">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          {/* 语音按钮 */}
          {voiceEnabled && (
            <button
              type="button"
              onClick={onVoiceToggle}
              className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isListening
                  ? 'bg-ovo-accent text-white glow-accent'
                  : 'bg-ovo-primary/20 text-ovo-primary hover:bg-ovo-primary/30'
              }`}
              title={isListening ? '停止录音' : '开始录音'}
            >
              {isListening ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="1" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>
          )}

          {/* 文本输入框 */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入消息..."
              disabled={isTyping}
              rows={1}
              className="w-full px-4 py-2.5 bg-ovo-dark/50 border border-ovo-primary/20 rounded-2xl text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:border-ovo-primary/50 input-glow transition-all disabled:opacity-50"
              style={{ maxHeight: '120px' }}
            />
          </div>

          {/* 发送按钮 */}
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-ovo-primary text-white flex items-center justify-center transition-all hover:bg-ovo-primary/80 disabled:opacity-50 disabled:cursor-not-allowed btn-glow"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>

        {/* 快捷操作 */}
        <div className="flex items-center gap-2 mt-2 px-1">
          <button className="text-xs text-slate-500 hover:text-ovo-primary transition-colors">
            #提醒
          </button>
          <button className="text-xs text-slate-500 hover:text-ovo-primary transition-colors">
            #天气
          </button>
          <button className="text-xs text-slate-500 hover:text-ovo-primary transition-colors">
            #笑话
          </button>
        </div>
      </div>
    </div>
  );
}
