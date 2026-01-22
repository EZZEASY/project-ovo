import type { Emotion } from '../types';

// 情感关键词映射
const emotionKeywords: Record<Emotion, string[]> = {
  happy: [
    '开心', '高兴', '快乐', '棒', '太好了', '哈哈', '嘿嘿', '不错',
    '厉害', '赞', '好的', '可以', '没问题', '当然', '😊', '😄', '🎉',
  ],
  sad: [
    '难过', '伤心', '抱歉', '对不起', '遗憾', '可惜', '失望',
    '不好意思', '糟糕', '😢', '😭', '💔',
  ],
  surprised: [
    '哇', '天哪', '真的吗', '不会吧', '惊讶', '意外', '没想到',
    '居然', '竟然', '😮', '😲', '🤯',
  ],
  thinking: [
    '让我想想', '思考', '考虑', '分析', '研究', '看看',
    '嗯', '这个问题', '🤔', '💭',
  ],
  excited: [
    '太棒了', '激动', '兴奋', '期待', '迫不及待', '超级',
    '非常', '特别', '🎊', '🎉', '🔥',
  ],
  confused: [
    '不太明白', '困惑', '不确定', '不清楚', '什么意思',
    '能解释', '没懂', '😕', '🤷',
  ],
  loving: [
    '喜欢', '爱', '温暖', '感谢', '谢谢', '亲爱的',
    '宝贝', '❤️', '💕', '😍', '🥰',
  ],
  neutral: [],
};

// 从文本分析情感
export function analyzeEmotion(text: string): Emotion {
  const lowerText = text.toLowerCase();

  // 计算每种情感的匹配分数
  const scores: Record<Emotion, number> = {
    neutral: 0,
    happy: 0,
    sad: 0,
    surprised: 0,
    thinking: 0,
    excited: 0,
    confused: 0,
    loving: 0,
  };

  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        scores[emotion as Emotion] += 1;
      }
    }
  }

  // 找到得分最高的情感
  let maxEmotion: Emotion = 'neutral';
  let maxScore = 0;

  for (const [emotion, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      maxEmotion = emotion as Emotion;
    }
  }

  return maxEmotion;
}

// 根据情感获取表情动作
export function getEmotionAction(emotion: Emotion): {
  expression: string;
  motion?: string;
  sound?: string;
} {
  const actions: Record<Emotion, { expression: string; motion?: string; sound?: string }> = {
    neutral: { expression: 'normal' },
    happy: { expression: 'smile', motion: 'bounce', sound: 'happy.mp3' },
    sad: { expression: 'sad', motion: 'droop' },
    surprised: { expression: 'surprised', motion: 'jump', sound: 'surprise.mp3' },
    thinking: { expression: 'think', motion: 'tilt' },
    excited: { expression: 'excited', motion: 'dance', sound: 'excited.mp3' },
    confused: { expression: 'confused', motion: 'scratch' },
    loving: { expression: 'love', motion: 'heart', sound: 'love.mp3' },
  };

  return actions[emotion];
}

// 生成情感化的回复前缀
export function getEmotionPrefix(emotion: Emotion): string {
  const prefixes: Record<Emotion, string[]> = {
    neutral: [''],
    happy: ['太好了！', '哈哈，', '嘿嘿，', ''],
    sad: ['唉，', '抱歉，', ''],
    surprised: ['哇！', '天哪！', '真的吗？', ''],
    thinking: ['让我想想...', '嗯...', ''],
    excited: ['太棒了！', '哇塞！', ''],
    confused: ['嗯？', '这个...', ''],
    loving: ['谢谢你~', '很高兴~', ''],
  };

  const options = prefixes[emotion];
  return options[Math.floor(Math.random() * options.length)];
}

// 情感过渡（平滑切换）
export function transitionEmotion(from: Emotion, to: Emotion, progress: number): Emotion {
  if (progress >= 1) return to;
  if (progress <= 0) return from;

  // 简单的阈值过渡
  return progress > 0.5 ? to : from;
}

// 判断是否应该改变情感
export function shouldChangeEmotion(current: Emotion, detected: Emotion): boolean {
  // 如果是同一情感，不需要改变
  if (current === detected) return false;

  // neutral 可以随时切换到其他情感
  if (current === 'neutral') return true;

  // thinking 状态下收到回复应该切换
  if (current === 'thinking') return true;

  // 其他情况都允许切换
  return true;
}
