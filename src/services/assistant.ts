import { v4 as uuidv4 } from 'uuid';

// 助理命令解析器
export interface ParsedCommand {
  type: 'reminder' | 'todo' | 'weather' | 'search' | 'time' | 'joke' | 'unknown';
  params: Record<string, string | number | boolean>;
  originalText: string;
}

// 解析用户输入中的命令
export function parseCommand(text: string): ParsedCommand | null {
  const normalizedText = text.toLowerCase().trim();

  // 提醒命令
  // 例如: "提醒我明天上午9点开会" "10分钟后提醒我喝水"
  const reminderPatterns = [
    /提醒我?(.+?)([0-9]+)\s*(分钟|小时|天)后(.+)/,
    /([0-9]+)\s*(分钟|小时|天)后提醒我?(.+)/,
    /提醒我?(.+)/,
  ];

  for (const pattern of reminderPatterns) {
    const match = normalizedText.match(pattern);
    if (match) {
      return {
        type: 'reminder',
        params: {
          content: match[match.length - 1] || text,
          rawMatch: match[0],
        },
        originalText: text,
      };
    }
  }

  // 待办命令
  // 例如: "添加待办：完成报告" "记一下要买牛奶"
  const todoPatterns = [
    /添加待办[：:]\s*(.+)/,
    /新建待办[：:]\s*(.+)/,
    /记一下[：:]?\s*(.+)/,
    /待办[：:]\s*(.+)/,
  ];

  for (const pattern of todoPatterns) {
    const match = normalizedText.match(pattern);
    if (match) {
      return {
        type: 'todo',
        params: { title: match[1] },
        originalText: text,
      };
    }
  }

  // 天气查询
  if (/天气|气温|下雨|温度/.test(normalizedText)) {
    const cityMatch = normalizedText.match(/(.+?)的?天气/);
    return {
      type: 'weather',
      params: { city: cityMatch?.[1] || '' },
      originalText: text,
    };
  }

  // 时间查询
  if (/几点|时间|日期|今天|星期/.test(normalizedText)) {
    return {
      type: 'time',
      params: {},
      originalText: text,
    };
  }

  // 笑话
  if (/笑话|搞笑|开心一下/.test(normalizedText)) {
    return {
      type: 'joke',
      params: {},
      originalText: text,
    };
  }

  return null;
}

// 执行助理命令
export async function executeCommand(command: ParsedCommand): Promise<string> {
  switch (command.type) {
    case 'time':
      return getTimeResponse();

    case 'joke':
      return getRandomJoke();

    case 'weather':
      return `抱歉，天气查询功能需要配置天气API。你可以问我其他问题~`;

    case 'reminder':
      return `好的，我记住了！不过提醒功能还在开发中，暂时无法设置提醒。`;

    case 'todo':
      return `待办事项"${command.params.title}"已添加！（功能开发中）`;

    default:
      return '';
  }
}

// 获取时间回复
function getTimeResponse(): string {
  const now = new Date();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const dateStr = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const weekDay = weekDays[now.getDay()];

  return `现在是 ${dateStr} 星期${weekDay} ${timeStr} ⏰`;
}

// 获取随机笑话
function getRandomJoke(): string {
  const jokes = [
    '为什么程序员总是分不清万圣节和圣诞节？因为 Oct 31 = Dec 25 🎃',
    '一个SQL语句走进酒吧，看到两张桌子，于是问：可以JOIN吗？',
    '为什么Java开发者戴眼镜？因为他们看不到C# 😎',
    '有一天，0和1在聊天。0说："我好空虚。" 1说："那是因为你nothing啊。"',
    '一个字节走进酒吧，酒保问他要什么。字节说："让我来一杯，不要overflow。"',
    '"Knock knock." "谁啊？" "很长的停顿..." "Java。"',
    '世上有10种人：懂二进制的和不懂的。',
    'Bug的最高境界：不是找不到，而是找到了也不知道怎么修。',
    '程序员最讨厌的四件事：写注释、别人不写注释、写文档、别人不写文档。',
    '什么是递归？请参见"什么是递归"。',
  ];

  return jokes[Math.floor(Math.random() * jokes.length)];
}

// 提取时间信息
export function parseTimeFromText(text: string): Date | null {
  const now = new Date();

  // 解析相对时间
  const relativeMatch = text.match(/(\d+)\s*(分钟|小时|天)后/);
  if (relativeMatch) {
    const amount = parseInt(relativeMatch[1]);
    const unit = relativeMatch[2];
    const result = new Date(now);

    switch (unit) {
      case '分钟':
        result.setMinutes(result.getMinutes() + amount);
        break;
      case '小时':
        result.setHours(result.getHours() + amount);
        break;
      case '天':
        result.setDate(result.getDate() + amount);
        break;
    }

    return result;
  }

  // 解析具体时间
  const timeMatch = text.match(/(\d{1,2})[点:：](\d{0,2})/);
  if (timeMatch) {
    const result = new Date(now);
    result.setHours(parseInt(timeMatch[1]));
    result.setMinutes(timeMatch[2] ? parseInt(timeMatch[2]) : 0);
    result.setSeconds(0);

    // 如果时间已过，设为明天
    if (result <= now) {
      result.setDate(result.getDate() + 1);
    }

    return result;
  }

  // 明天
  if (text.includes('明天')) {
    const result = new Date(now);
    result.setDate(result.getDate() + 1);

    const morningMatch = text.match(/上午|早上/);
    const afternoonMatch = text.match(/下午|晚上/);

    if (morningMatch) {
      result.setHours(9, 0, 0, 0);
    } else if (afternoonMatch) {
      result.setHours(14, 0, 0, 0);
    } else {
      result.setHours(9, 0, 0, 0);
    }

    return result;
  }

  return null;
}

// 格式化时间显示
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = timestamp - now;

  if (diff < 0) {
    return '已过期';
  }

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (days > 0) {
    return `${days}天后`;
  } else if (hours > 0) {
    return `${hours}小时后`;
  } else if (minutes > 0) {
    return `${minutes}分钟后`;
  } else {
    return '即将到来';
  }
}
