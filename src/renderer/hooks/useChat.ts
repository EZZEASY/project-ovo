import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Message, Emotion } from '../../types';

interface UseChatOptions {
  onEmotionChange?: (emotion: Emotion) => void;
}

export function useChat({ onEmotionChange }: UseChatOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);

  // 从响应文本分析情感
  const analyzeEmotion = useCallback((text: string): Emotion => {
    const lowerText = text.toLowerCase();

    if (/[😊😄🎉开心高兴快乐棒]/.test(text) || /哈哈|嘿嘿/.test(text)) {
      return 'happy';
    }
    if (/[😢😭难过伤心]/.test(text) || /抱歉|对不起/.test(text)) {
      return 'sad';
    }
    if (/[😮😲惊讶]/.test(text) || /哇|天哪/.test(text)) {
      return 'surprised';
    }
    if (/[🤔思考]/.test(text) || /让我想想|这个问题/.test(text)) {
      return 'thinking';
    }
    if (/[😍❤️喜欢爱]/.test(text)) {
      return 'loving';
    }
    if (/[🎊🎉太棒了激动]/.test(text)) {
      return 'excited';
    }
    if (/[😕困惑]/.test(text) || /不太明白|不确定/.test(text)) {
      return 'confused';
    }

    return 'neutral';
  }, []);

  // 加载历史消息
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const stored = await window.electronAPI?.store.get('chatMessages');
        if (stored && Array.isArray(stored)) {
          setMessages(stored as Message[]);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    };
    loadMessages();
  }, []);

  // 保存消息到存储
  const saveMessages = useCallback(async (msgs: Message[]) => {
    try {
      // 只保留最近100条消息
      const toSave = msgs.slice(-100);
      await window.electronAPI?.store.set('chatMessages', toSave);
    } catch (error) {
      console.error('Failed to save messages:', error);
    }
  }, []);

  // 发送消息
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isTyping) return;

    // 添加用户消息
    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsTyping(true);
    onEmotionChange?.('thinking');

    // 准备发送给AI的消息历史
    const chatHistory = newMessages.slice(-20).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      // 使用流式响应
      let fullResponse = '';

      const unsubscribeDelta = window.electronAPI?.ai.onStreamDelta((text) => {
        fullResponse += text;
        setCurrentResponse(fullResponse);
      });

      const unsubscribeEnd = window.electronAPI?.ai.onStreamEnd(() => {
        const assistantMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: fullResponse,
          timestamp: Date.now(),
          emotion: analyzeEmotion(fullResponse),
        };

        const finalMessages = [...newMessages, assistantMessage];
        setMessages(finalMessages);
        saveMessages(finalMessages);
        setIsTyping(false);
        setCurrentResponse('');
        onEmotionChange?.(assistantMessage.emotion || 'neutral');

        unsubscribeDelta?.();
        unsubscribeEnd?.();
        unsubscribeError?.();
      });

      const unsubscribeError = window.electronAPI?.ai.onStreamError((error) => {
        console.error('AI stream error:', error);

        // 如果流式失败，尝试非流式请求
        fallbackToNonStream(chatHistory, newMessages);

        unsubscribeDelta?.();
        unsubscribeEnd?.();
        unsubscribeError?.();
      });

      await window.electronAPI?.ai.chatStream(chatHistory);
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      onEmotionChange?.('confused');
    }
  }, [messages, isTyping, analyzeEmotion, onEmotionChange, saveMessages]);

  // 非流式回退
  const fallbackToNonStream = async (
    chatHistory: Array<{ role: string; content: string }>,
    currentMessages: Message[]
  ) => {
    try {
      const result = await window.electronAPI?.ai.chat(chatHistory);

      if (result?.success && result.response) {
        const assistantMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: result.response,
          timestamp: Date.now(),
          emotion: analyzeEmotion(result.response),
        };

        const finalMessages = [...currentMessages, assistantMessage];
        setMessages(finalMessages);
        saveMessages(finalMessages);
        onEmotionChange?.(assistantMessage.emotion || 'neutral');
      } else {
        // 显示错误消息
        const errorMessage: Message = {
          id: uuidv4(),
          role: 'assistant',
          content: result?.error || '抱歉，我现在无法回复。请检查API设置或网络连接。',
          timestamp: Date.now(),
          emotion: 'sad',
        };

        const finalMessages = [...currentMessages, errorMessage];
        setMessages(finalMessages);
        onEmotionChange?.('sad');
      }
    } catch (error) {
      console.error('Fallback error:', error);
    } finally {
      setIsTyping(false);
      setCurrentResponse('');
    }
  };

  // 清空消息
  const clearMessages = useCallback(async () => {
    setMessages([]);
    await window.electronAPI?.store.set('chatMessages', []);
    onEmotionChange?.('neutral');
  }, [onEmotionChange]);

  // 取消当前请求
  const cancelRequest = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsTyping(false);
    setCurrentResponse('');
  }, []);

  return {
    messages,
    isTyping,
    currentResponse,
    sendMessage,
    clearMessages,
    cancelRequest,
  };
}
