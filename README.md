# Content Copilot POC

这是一个基于 Next.js + CopilotKit 构建的 AI 内容创作助手 Demo，用于调研验证 CopilotKit 的核心能力。

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- CopilotKit v1.63
- Zustand
- DeepSeek API

## 功能特性（CopilotKit 7大核心验证点）

1. **基础聊天连通性**：CopilotKit 与 DeepSeek API 的基础对话能力
2. **工具调用（Function Calling）**：AI 可以调用创建/更新/删除/发布文章等工具
3. **Generative UI**：在聊天中渲染自定义 React 组件（文章预览卡片、大纲卡片、正文预览卡片）
4. **Human-in-the-Loop (HITL)**：
   - 多步工作流确认（大纲确认 → 正文预览确认 → 保存）
   - 危险操作弹窗确认（删除、发布）
5. **实时上下文感知**：`useCopilotReadable` 提供编辑器实时内容（包括未保存修改）给 AI
6. **Copilot 模式切换**：支持 Sidebar 和 Popup 两种 UI 模式
7. **线程隔离**：不同文章使用独立 threadId，聊天历史互相隔离

## 环境要求

- Bun（推荐）或 Node.js 18+

## 快速开始

1. **安装依赖**
   ```bash
   bun install
   ```

2. **配置环境变量**
   复制 `.env.example` 为 `.env.local`，填入你的 `DEEPSEEK_API_KEY`：
   ```bash
   cp .env.example .env.local
   # 编辑 .env.local，替换 your_deepseek_api_key_here 为你的实际 API Key
   ```

3. **启动开发服务器**
   ```bash
   bun dev
   ```
   ⚠️ **注意：不要加 `--turbo` 参数，Turbopack 与 CopilotKit 存在兼容性问题**

4. **访问应用**
   打开 http://localhost:3000

## ⚠️ 重要提醒

**不要使用 `next dev --turbo`**，Turbopack 与 CopilotKit 存在兼容性问题，会导致运行时错误。请直接使用 `bun dev`。

## 推荐演示流程（Demo 脚本）

1. 页面加载后，查看左侧示例文章列表，点击选择一篇，体验手动编辑、保存、Markdown预览
2. 点击右上角切换按钮，体验 Copilot Sidebar 和 Popup 模式
3. 在 Copilot 中发送"你好"，验证基础聊天连通 DeepSeek
4. 说"帮我新建一篇关于 React 最佳实践的文章"，看 AI 调用工具创建文章，聊天中渲染预览卡片
5. 点击预览卡片上的"编辑此文"，验证主界面切换到该文章
6. 在编辑器中输入一些内容（不保存），问 AI"帮我优化当前文章的开头"，验证 AI 能看到未保存的内容（实时上下文）
7. 说"帮我写一篇关于 CopilotKit 使用指南的完整文章"，体验多步工作流：
   - AI 先生成大纲，渲染大纲卡片
   - 点击"确认大纲"或"重新生成"（HITL 模式1）
   - AI 生成正文后渲染正文预览卡片
   - 点击"保存文章"
   - 文章保存到列表，显示最终预览卡片
8. 尝试让 AI 删除或发布文章，验证弹窗确认（HITL 模式2）
9. 切换不同文章聊天，验证线程隔离：A文章的聊天历史在B文章看不到

## 项目结构说明

```
content-copilot-poc/
├── app/                          # Next.js App Router
│   ├── api/                      # API 路由
│   │   ├── articles/             # 文章 CRUD API
│   │   └── copilotkit/           # CopilotKit Runtime 端点
│   ├── globals.css               # 全局样式
│   ├── layout.tsx                # 根布局
│   ├── page.tsx                  # 主页面
│   └── providers.tsx             # CopilotKit Provider
├── components/                   # React 组件
│   ├── generative/               # Copilot Generative UI 组件
│   │   ├── ArticleContentPreview.tsx  # 正文预览卡片
│   │   ├── ArticlePreviewCard.tsx     # 文章预览卡片
│   │   └── OutlineDisplay.tsx         # 大纲展示卡片
│   ├── ui/                       # shadcn/ui 基础组件
│   ├── ArticleEditor.tsx         # 文章编辑器组件
│   ├── ArticleList.tsx           # 文章列表组件
│   └── CopilotActions.tsx        # Copilot Actions 定义（核心）
├── lib/                          # 工具库
│   ├── articles-db.ts            # JSON 文件数据库
│   ├── hitl.tsx                  # 确认对话框 Hook
│   ├── store.ts                  # Zustand 状态管理
│   └── utils.ts                  # 工具函数
├── types/                        # TypeScript 类型定义
│   └── article.ts
├── public/                       # 静态资源
├── data/                         # 数据目录（运行时生成，已在 .gitignore）
│   └── articles.json             # 文章数据存储
├── .env.example                  # 环境变量示例
├── .env.local                    # 本地环境变量（不提交）
└── package.json
```

## 注意事项

- 这是一个 POC（概念验证）项目，数据存储在 `data/articles.json` 文件中，仅用于演示目的
- 不适合生产环境使用
- 首次运行时会自动创建 `data/` 目录和初始示例文章
