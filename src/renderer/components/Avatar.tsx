import React, { useEffect, useRef, useState } from 'react';
import type { Emotion } from '../../types';

interface AvatarProps {
  emotion: Emotion;
  isListening: boolean;
  isSpeaking: boolean;
}

// 表情对应的颜色和动画
const emotionStyles: Record<Emotion, { color: string; bgGlow: string; animation: string }> = {
  neutral: { color: '#6366f1', bgGlow: 'rgba(99, 102, 241, 0.3)', animation: '' },
  happy: { color: '#22c55e', bgGlow: 'rgba(34, 197, 94, 0.3)', animation: 'animate-bounce' },
  sad: { color: '#64748b', bgGlow: 'rgba(100, 116, 139, 0.3)', animation: '' },
  surprised: { color: '#f59e0b', bgGlow: 'rgba(245, 158, 11, 0.3)', animation: 'animate-pulse' },
  thinking: { color: '#8b5cf6', bgGlow: 'rgba(139, 92, 246, 0.3)', animation: '' },
  excited: { color: '#ec4899', bgGlow: 'rgba(236, 72, 153, 0.3)', animation: 'animate-bounce' },
  confused: { color: '#f97316', bgGlow: 'rgba(249, 115, 22, 0.3)', animation: '' },
  loving: { color: '#ef4444', bgGlow: 'rgba(239, 68, 68, 0.3)', animation: 'animate-pulse' },
};

// 表情对应的眼睛形状
const emotionEyes: Record<Emotion, { left: string; right: string }> = {
  neutral: { left: '◉', right: '◉' },
  happy: { left: '◠', right: '◠' },
  sad: { left: '◡', right: '◡' },
  surprised: { left: '⊙', right: '⊙' },
  thinking: { left: '◉', right: '−' },
  excited: { left: '★', right: '★' },
  confused: { left: '◎', right: '◉' },
  loving: { left: '♥', right: '♥' },
};

// 表情对应的嘴巴
const emotionMouth: Record<Emotion, string> = {
  neutral: '‿',
  happy: '◡',
  sad: '︵',
  surprised: 'O',
  thinking: '~',
  excited: 'D',
  confused: '?',
  loving: '3',
};

export function Avatar({ emotion, isListening, isSpeaking }: AvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [blinkState, setBlinkState] = useState(false);
  const style = emotionStyles[emotion];
  const eyes = emotionEyes[emotion];
  const mouth = emotionMouth[emotion];

  // 眨眼动画
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinkState(true);
      setTimeout(() => setBlinkState(false), 150);
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // 绘制背景粒子效果
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
    }> = [];

    // 初始化粒子
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    let animationId: number;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > canvas.offsetWidth) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.offsetHeight) p.speedY *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* 背景粒子 */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* 发光背景 */}
      <div
        className="absolute w-48 h-48 rounded-full blur-3xl transition-all duration-500"
        style={{ backgroundColor: style.bgGlow }}
      />

      {/* 主角色容器 */}
      <div className={`relative z-10 ${style.animation}`}>
        {/* 外圈 - 听觉反馈 */}
        {isListening && (
          <>
            <div className="absolute inset-0 w-40 h-40 -m-4 rounded-full border-2 border-ovo-accent animate-ping opacity-30" />
            <div className="absolute inset-0 w-40 h-40 -m-4 rounded-full border border-ovo-accent/50 animate-pulse" />
          </>
        )}

        {/* 角色主体 */}
        <div
          className="w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl"
          style={{
            background: `linear-gradient(135deg, ${style.color}22, ${style.color}44)`,
            border: `3px solid ${style.color}`,
            boxShadow: `0 0 40px ${style.bgGlow}, inset 0 0 30px ${style.bgGlow}`,
          }}
        >
          {/* 眼睛 */}
          <div className="flex gap-6 mb-2 text-2xl transition-all duration-150">
            <span style={{ color: style.color }}>
              {blinkState ? '−' : eyes.left}
            </span>
            <span style={{ color: style.color }}>
              {blinkState ? '−' : eyes.right}
            </span>
          </div>

          {/* 嘴巴 */}
          <div
            className={`text-2xl transition-all duration-200 ${isSpeaking ? 'animate-pulse' : ''}`}
            style={{ color: style.color }}
          >
            {isSpeaking ? (
              <span className="inline-block animate-bounce">○</span>
            ) : (
              mouth
            )}
          </div>
        </div>

        {/* 状态指示 */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {isListening && (
            <div className="px-3 py-1 rounded-full bg-ovo-accent/20 border border-ovo-accent/50 flex items-center gap-2">
              <div className="voice-wave">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="text-xs text-ovo-accent">聆听中</span>
            </div>
          )}
          {isSpeaking && !isListening && (
            <div className="px-3 py-1 rounded-full bg-ovo-primary/20 border border-ovo-primary/50">
              <span className="text-xs text-ovo-primary">思考中</span>
            </div>
          )}
        </div>
      </div>

      {/* 角色名称 */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <span className="text-lg font-medium gradient-text">OVO</span>
      </div>
    </div>
  );
}
