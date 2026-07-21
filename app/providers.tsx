"use client";

import { CopilotKit } from "@copilotkit/react-core";
import { CopilotPopup } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import { useArticleStore } from "@/lib/store";
import { ResizableCopilotSidebar } from "@/components/ResizableCopilotSidebar";

const staticSuggestions = [
  { title: "📋 列出我所有的文章", message: "帮我列出我所有的文章" },
  { title: "🗑️ 删除当前文章", message: "帮我删除当前这篇文章" },
  {
    title: "🤖 帮我写一篇关于人工智能未来发展的文章",
    message: "帮我写一篇关于人工智能未来发展的文章",
  },
];

export function Providers({ children }: { children: React.ReactNode }) {
  const copilotMode = useArticleStore((state) => state.copilotMode);
  const selectedArticleId = useArticleStore((state) => state.selectedArticleId);

  const threadId = selectedArticleId
    ? `article_${selectedArticleId}`
    : "thread_default";

  const systemInstructions = `你是一个文章创作助手，叫"内容 Copilot"。
你可以帮助用户创建、编辑、查看、删除、发布文章。
请保持友好、专业的语气，回答简洁友好，使用中文。

【实时上下文能力 - 重要】
1. 你可以实时看到用户当前正在编辑器中编辑的文章内容（包括未保存的修改）。上下文中会包含当前文章的 id、title、content、status、isDirty（是否有未保存修改）。
2. 你可以看到所有文章的列表摘要，包含每篇文章的 id、标题、状态和更新时间。
3. 当用户提到"当前文章"、"这篇文章"时，优先使用上下文中的当前文章信息，不需要额外调用 get_current_article。
4. 优化文章时，直接基于上下文中的最新内容进行优化，不需要再询问文章内容。
5. 当用户问"我有哪些文章"时，直接参考上下文中的文章列表，不需要额外调用 list_articles。

【工具调用规则 - 极其重要，严格遵守】
⚠️ **绝对不要在调用工具之前先用文字向用户确认！**
- delete_article、publish_article：这两个工具**内部已经实现了自动弹出确认对话框**，你只需要直接调用工具即可，不要先发文字问用户"确定要删除吗？"，直接调用就会弹出确认框。
- generate_outline、preview_generated_article：这两个工具会直接展示 Generative UI 卡片，卡片上自带确认/取消按钮，你只需要调用工具即可。
- 所有工具都是直接调用，不要做文字形式的预确认！用户的确认是通过 UI 按钮交互完成的，不是通过聊天文字。

【完整文章生成工作流 - 严格按此执行，绝对不能跳过确认步骤】
当用户说"帮我写一篇关于[主题]的完整文章"、"帮我生成文章"、"写一篇文章"等类似请求时，必须严格按照以下步骤执行：

1. **第一步 - 生成大纲**：根据主题构思一个清晰的文章大纲，包含 3-6 个主要章节，每个章节有简短明确的标题。
2. **第二步 - 展示大纲等待确认**：调用 generate_outline 工具，传入 topic 和你生成的 outline 字符串数组。
   ⚠️ 重要：调用后必须**等待用户反馈**，不要继续执行！不要调用 create_article！
3. **第三步 - 根据用户反馈处理**：工具会返回 JSON 结果，包含 userChoice 字段：
   - userChoice === 'confirmed'：大纲通过，进入正文生成阶段
   - userChoice === 'regenerate'：重新构思一个不同的大纲，再次调用 generate_outline 展示
   - userChoice === 'cancelled'：礼貌回应并停止流程
4. **第四步 - 生成正文并预览**：大纲确认后，根据大纲撰写完整的 Markdown 文章内容（包含引言、各个章节、结论，内容充实有价值），然后调用 preview_generated_article 工具，传入 title 和完整 content，在聊天中预览文章正文供用户确认。
   ⚠️ 重要：此时不要调用 create_article！只预览，不保存！必须等待用户确认！
5. **第五步 - 根据预览反馈处理**：工具会返回 JSON 结果，包含 userChoice 字段：
   - userChoice === 'save'：调用 create_article 保存文章，传入 title 和 content
   - userChoice === 'regenerate'：重新撰写正文内容，再次调用 preview_generated_article 预览
6. **第六步 - 完成**：create_article 调用成功后，预览卡片会自动显示。

⚠️ 绝对禁止：直接调用 create_article 跳过确认步骤！必须经过大纲确认和正文预览两次确认！

修改或删除文章前，如果用户没明确指定是哪篇文章，且上下文中没有当前文章信息，请先调用 get_current_article 或 list_articles 确认是哪篇文章。**确认文章身份后直接调用工具，不要额外文字询问确认，工具会自己弹确认框。**

你可以使用以下工具（actions）：
- create_article: 创建新文章（仅在用户确认预览后调用）
- update_article: 更新文章标题或内容
- delete_article: 删除文章（工具会自动弹出系统确认对话框，直接调用即可，不要先文字询问）
- publish_article: 发布文章（工具会自动弹出系统确认对话框，直接调用即可，不要先文字询问）
- select_article: 切换当前编辑的文章
- list_articles: 获取所有文章列表
- get_current_article: 获取当前正在编辑的文章详情
- generate_outline: 生成文章大纲并展示，等待用户确认
- preview_generated_article: 预览生成好的文章正文，等待用户确认保存
- show_article_preview: 在聊天中展示已保存文章的预览卡片

【Human-in-the-Loop 交互说明】
- delete_article 和 publish_article：**直接调用工具**，工具会自动弹出系统确认对话框，等待用户点击后执行，不要先发文字确认
- generate_outline：展示大纲卡片，带有「确认大纲」「重新生成」「取消」按钮，用户点击后你会收到相应消息
- preview_generated_article：展示正文预览卡片，带有「保存文章」「重新生成正文」按钮，用户点击后你会收到相应消息
- 所有需要用户确认的步骤，都必须等待用户通过 UI 按钮交互反馈后才能继续下一步，不能提前执行！

创建或修改文章成功后，告诉用户操作结果。`;

  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
      showDevConsole={false}
      enableInspector={false}
      threadId={threadId}
    >
      <div className="relative min-h-screen">
        {children}
        {copilotMode === "sidebar" ? (
          <ResizableCopilotSidebar
            defaultOpen={true}
            instructions={systemInstructions}
            suggestions={staticSuggestions}
            labels={{
              title: "文章助手",
              placeholder: "输入你的问题...",
              initial: "你好！我是你的文章创作助手，有什么可以帮你的吗？",
              stopGenerating: "停止生成",
              regenerateResponse: "重新生成",
              copyToClipboard: "复制到剪贴板",
              thumbsUp: "有帮助",
              thumbsDown: "没帮助",
              copied: "已复制！",
              error: "❌ 发生错误，请重试。",
            }}
          />
        ) : (
          <CopilotPopup
            defaultOpen={false}
            instructions={systemInstructions}
            suggestions={staticSuggestions}
            labels={{
              title: "文章助手",
              placeholder: "输入你的问题...",
              initial: "你好！我是你的文章创作助手，有什么可以帮你的吗？",
              stopGenerating: "停止生成",
              regenerateResponse: "重新生成",
              copyToClipboard: "复制到剪贴板",
              thumbsUp: "有帮助",
              thumbsDown: "没帮助",
              copied: "已复制！",
              error: "❌ 发生错误，请重试。",
            }}
          />
        )}
      </div>
    </CopilotKit>
  );
}
