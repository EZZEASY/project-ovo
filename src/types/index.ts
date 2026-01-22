// 消息类型
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  emotion?: Emotion;
}

// 情感类型
export type Emotion =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'surprised'
  | 'thinking'
  | 'excited'
  | 'confused'
  | 'loving';

// 情感映射到动作
export interface EmotionAction {
  expression: string;
  motion?: string;
  sound?: string;
}

// 助理任务类型
export interface Task {
  id: string;
  type: 'reminder' | 'todo' | 'event';
  title: string;
  description?: string;
  dueTime?: number;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

// 提醒类型
export interface Reminder {
  id: string;
  title: string;
  message: string;
  time: number;
  repeat?: 'none' | 'daily' | 'weekly' | 'monthly';
  enabled: boolean;
}

// 配置类型
export interface AppConfig {
  windowBounds: { width: number; height: number; x?: number; y?: number };
  alwaysOnTop: boolean;
  opacity: number;
  autoLaunch: boolean;
  apiKey: string;
  voiceEnabled: boolean;
  characterName: string;
  theme: 'light' | 'dark' | 'auto';
  language: 'zh-CN' | 'en-US';
  ttsVoice: string;
  wakeWord: string;
}

// 角色配置
export interface CharacterConfig {
  name: string;
  personality: string;
  voiceId: string;
  modelPath?: string;
  expressions: Record<Emotion, string>;
}

// 对话历史
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

// 天气数据
export interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

// API响应类型
export interface AIResponse {
  success: boolean;
  response?: string;
  error?: string;
  emotion?: Emotion;
  actions?: AIAction[];
}

// AI可执行的动作
export interface AIAction {
  type: 'reminder' | 'search' | 'open_url' | 'play_sound' | 'notification';
  payload: Record<string, unknown>;
}

// 语音识别结果
export interface SpeechResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}

// 3D模型状态
export interface ModelState {
  loaded: boolean;
  currentEmotion: Emotion;
  isSpeaking: boolean;
  isListening: boolean;
}
