import React from 'react';

interface StatusBarProps {
  isConnected: boolean;
  voiceEnabled: boolean;
  isListening: boolean;
}

export function StatusBar({ isConnected, voiceEnabled, isListening }: StatusBarProps) {
  return (
    <div className="h-6 px-4 flex items-center justify-between text-xs text-slate-500 bg-ovo-darker/50 border-t border-ovo-primary/10">
      {/* 左侧状态 */}
      <div className="flex items-center gap-3">
        {/* 连接状态 */}
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          <span>{isConnected ? '已连接' : '未配置API'}</span>
        </div>

        {/* 语音状态 */}
        {voiceEnabled && (
          <div className="flex items-center gap-1.5">
            <svg
              className={`w-3 h-3 ${isListening ? 'text-ovo-accent' : 'text-slate-500'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
            <span>{isListening ? '录音中' : '语音就绪'}</span>
          </div>
        )}
      </div>

      {/* 右侧信息 */}
      <div className="flex items-center gap-2">
        <span className="text-slate-600">24h 在线</span>
      </div>
    </div>
  );
}
