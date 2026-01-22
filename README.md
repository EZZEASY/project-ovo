# OVO - 24小时全息AI伴侣

一个基于 Electron + React + Claude API 的桌面 AI 伴侣应用。

## 功能特性

- 🤖 智能对话 - 基于 Claude API 的自然语言交互
- 🎭 情感表达 - 根据对话内容显示不同表情
- 🎤 语音交互 - 支持语音输入和语音输出
- 📌 系统托盘 - 最小化到托盘，24小时待命
- ⌨️ 快捷键 - `Cmd/Ctrl + Shift + O` 快速唤醒
- 🎨 精美UI - 玻璃态设计，支持透明度调节

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API 密钥

在应用设置中配置你的 Claude API 密钥，或创建 `.env` 文件：

```env
ANTHROPIC_API_KEY=your_api_key_here
```

### 3. 开发模式

```bash
npm run dev
```

### 4. 构建应用

```bash
npm run package
```

## 技术栈

- **框架**: Electron 28 + React 18
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **AI**: Claude API (Anthropic)
- **语音**: Web Speech API
- **构建**: Vite + esbuild

## 项目结构

```
project-ovo/
├── src/
│   ├── main/           # Electron 主进程
│   │   ├── index.ts    # 主进程入口
│   │   ├── preload.ts  # 预加载脚本
│   │   ├── tray.ts     # 系统托盘
│   │   └── ipc.ts      # IPC 通信
│   ├── renderer/       # React 渲染进程
│   │   ├── App.tsx     # 主组件
│   │   ├── components/ # UI 组件
│   │   └── hooks/      # React Hooks
│   ├── services/       # 服务层
│   ├── types/          # TypeScript 类型
│   └── utils/          # 工具函数
├── assets/             # 静态资源
└── scripts/            # 构建脚本
```

## 使用说明

1. **设置 API 密钥**: 点击设置图标，输入你的 Claude API 密钥
2. **开始对话**: 在输入框输入消息或点击麦克风按钮语音输入
3. **快捷键**: 使用 `Cmd/Ctrl + Shift + O` 快速显示/隐藏窗口
4. **系统托盘**: 关闭窗口会最小化到托盘，右键托盘图标可以退出

## 快捷命令

在对话中可以使用以下快捷命令：

- `#提醒` - 设置提醒（开发中）
- `#天气` - 查询天气（需配置天气API）
- `#笑话` - 听个笑话

## 开发指南

### 添加新的 AI 功能

1. 在 `src/services/assistant.ts` 中添加命令解析
2. 在 `src/main/ipc.ts` 中的系统提示词中添加能力描述
3. 在前端添加相应的 UI 交互

### 自定义虚拟形象

目前使用简单的 Canvas 绘制表情，未来计划支持：
- Live2D 模型
- VRM 3D 模型

## 许可证

MIT License

## 致谢

- [Anthropic](https://anthropic.com) - Claude AI
- [Electron](https://electronjs.org)
- [React](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
