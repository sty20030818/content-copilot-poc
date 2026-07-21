'use client';

import { useMemo } from 'react';
import { useCopilotAction, useCopilotAdditionalInstructions, useCopilotReadable } from '@copilotkit/react-core';
import { useArticleStore } from '@/lib/store';
import { toast } from 'sonner';
import { ArticlePreviewCard } from './generative/ArticlePreviewCard';
import { OutlineDisplay } from './generative/OutlineDisplay';
import { ArticleContentPreview } from './generative/ArticleContentPreview';
import { useConfirmDialog } from '@/lib/hitl';

export function CopilotActions() {
  const { articles, selectedArticleId, createArticle, updateArticle, deleteArticle, publishArticle, selectArticle } = useArticleStore();
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const articlesSummary = useMemo(() => {
    return articles.map(a => ({
      id: a.id,
      title: a.title,
      status: a.status,
      updatedAt: a.updatedAt,
    }));
  }, [articles]);

  useCopilotReadable({
    description: '当前所有文章的列表摘要，包含每篇文章的 id、标题、状态和更新时间。用户问"我有哪些文章"时可以参考这个列表。',
    value: articlesSummary,
  }, [articlesSummary]);

  useCopilotAdditionalInstructions({
    instructions: `
【工具调用规则 - 极其重要】
⚠️ **绝对不要在调用工具之前先用文字向用户确认！**
- delete_article、publish_article：这两个工具内部已经自动弹出确认对话框，你只需要直接调用即可，不要先发文字问用户。
- generate_outline、preview_generated_article：直接调用工具展示 UI 卡片，卡片上自带按钮，不要文字预确认。
- 用户确认通过 UI 按钮交互完成，不是通过聊天文字。

【完整文章生成工作流 - 严格按此执行】
当用户说"帮我写一篇关于[主题]的完整文章"、"帮我生成文章"、"写一篇文章"等类似请求时，必须严格按照以下步骤执行，**绝对不能跳过任何确认步骤直接创建文章**：

1. **第一步 - 生成大纲**：根据主题构思清晰大纲，3-6 个章节，标题简洁明确。
2. **第二步 - 展示大纲等待确认**：调用 generate_outline 工具，传入 topic 和 outline 数组。
   ⚠️ 调用后工具会等待用户点击按钮，返回 JSON 结果，不要继续执行！
3. **第三步 - 根据工具返回的 userChoice 处理**：
   - userChoice === 'confirmed'：大纲通过，进入正文生成阶段
   - userChoice === 'regenerate'：重新构思不同结构大纲，再次调用 generate_outline
   - userChoice === 'cancelled'：礼貌回应并停止流程
4. **第四步 - 生成正文并预览**：大纲确认后，撰写完整 Markdown 文章内容，调用 preview_generated_article 预览，不要直接 create_article！
   ⚠️ 工具会等待用户点击按钮，返回 JSON 结果。
5. **第五步 - 根据工具返回的 userChoice 处理**：
   - userChoice === 'save'：调用 create_article 保存文章，使用预览时的 title 和 content
   - userChoice === 'regenerate'：重新撰写正文，再次调用 preview_generated_article 预览
6. **第六步 - 完成**：create_article 成功后，最终预览卡片自动显示。

【其他 Generative UI 规则】
1. 仅在用户点击「保存文章」按钮后（工具返回 userChoice='save'）才调用 create_article。
2. 查看已存在文章时调用 show_article_preview。
3. 删除/发布文章直接调用对应工具，工具自动弹确认框。

【Human-in-the-Loop 说明】
- generate_outline 和 preview_generated_article 使用 renderAndWaitForResponse，调用后会暂停等待用户点击按钮，返回包含 userChoice 的 JSON 结果。
- 工具返回结果是结构化 JSON，不是自然语言消息，根据 userChoice 判断下一步操作。
    `,
  });

  useCopilotAction({
    name: 'create_article',
    description: '创建一篇新文章，创建后自动切换到该文章进行编辑',
    parameters: [
      {
        name: 'title',
        type: 'string',
        description: '文章标题',
        required: true,
      },
      {
        name: 'content',
        type: 'string',
        description: '文章初始内容，Markdown 格式（可选）',
        required: false,
      },
    ],
    handler: async ({ title, content }) => {
      const newArticle = await createArticle({ title, content: content || '' });
      toast.success(`文章"${title}"创建成功`);
      if (newArticle) {
        return { articleId: newArticle.id, article: newArticle };
      }
      return `文章"${title}"已创建成功，并已自动切换到该文章进行编辑。你可以继续帮用户撰写或修改内容。`;
    },
    render: ({ status, result }) => {
      if (status === 'complete' && result && result.article) {
        const latestArticle = articles.find((a) => a.id === result.articleId) || result.article;
        return (
          <ArticlePreviewCard
            article={latestArticle}
            onEdit={() => selectArticle(result.articleId)}
            onPublish={async () => {
              const confirmed = await confirm({
                title: '发布确认',
                message: '确定要发布这篇文章吗？发布后文章将变为公开状态。',
                confirmText: '发布',
              });
              if (confirmed) {
                await publishArticle(result.articleId);
              }
            }}
            onDelete={async () => {
              const confirmed = await confirm({
                title: '删除确认',
                message: '确定要删除这篇文章吗？此操作不可撤销。',
                confirmText: '删除',
              });
              if (confirmed) {
                await deleteArticle(result.articleId);
              }
            }}
          />
        );
      }
      if (status === 'inProgress' || status === 'executing') {
        return <div className="text-sm text-muted-foreground my-2">正在创建文章...</div>;
      }
      return <></>;
    },
  });

  useCopilotAction({
    name: 'update_article',
    description: '更新指定文章的标题或内容。如果用户说"修改当前文章"，使用当前选中的文章 id。',
    parameters: [
      {
        name: 'id',
        type: 'string',
        description: '文章 ID',
        required: true,
      },
      {
        name: 'title',
        type: 'string',
        description: '新标题（可选）',
        required: false,
      },
      {
        name: 'content',
        type: 'string',
        description: '新内容（可选）',
        required: false,
      },
    ],
    handler: async ({ id, title, content }) => {
      const updates: { title?: string; content?: string } = {};
      if (title !== undefined) updates.title = title;
      if (content !== undefined) updates.content = content;

      if (Object.keys(updates).length === 0) {
        return '没有提供要更新的字段，请指定 title 或 content';
      }

      await updateArticle(id, updates);
      toast.success('文章已更新');
      return '文章已成功更新。';
    },
  });

  useCopilotAction({
    name: 'delete_article',
    description: '删除一篇文章。**直接调用此工具，绝对不要先用文字询问用户确认！**工具内部会自动弹出图形化确认对话框等待用户点击，你只需要调用即可，不要做任何文字预确认。',
    parameters: [
      {
        name: 'id',
        type: 'string',
        description: '要删除的文章 ID',
        required: true,
      },
    ],
    handler: async ({ id }) => {
      const confirmed = await confirm({
        title: '删除确认',
        message: '确定要删除这篇文章吗？此操作不可撤销。',
        confirmText: '删除',
      });
      if (!confirmed) {
        return '用户取消了删除操作';
      }
      await deleteArticle(id);
      toast.success('文章已删除');
      return '文章已成功删除。';
    },
  });

  useCopilotAction({
    name: 'publish_article',
    description: '发布一篇文章，将状态从草稿改为已发布。**直接调用此工具，绝对不要先用文字询问用户确认！**工具内部会自动弹出图形化确认对话框等待用户点击，你只需要调用即可，不要做任何文字预确认。',
    parameters: [
      {
        name: 'id',
        type: 'string',
        description: '要发布的文章 ID',
        required: true,
      },
    ],
    handler: async ({ id }) => {
      const confirmed = await confirm({
        title: '发布确认',
        message: '确定要发布这篇文章吗？发布后文章将变为公开状态。',
        confirmText: '发布',
      });
      if (!confirmed) {
        return '用户取消了发布操作';
      }
      await publishArticle(id);
      toast.success('文章已发布');
      return '文章已成功发布。';
    },
  });

  useCopilotAction({
    name: 'select_article',
    description: '切换当前选中/正在编辑的文章',
    parameters: [
      {
        name: 'id',
        type: 'string',
        description: '要切换到的文章 ID',
        required: true,
      },
    ],
    handler: async ({ id }) => {
      selectArticle(id);
      const article = articles.find((a) => a.id === id);
      if (article) {
        return `已切换到文章"${article.title}"（ID: ${id}）。`;
      }
      return `已切换到文章 ID: ${id}。`;
    },
  });

  useCopilotAction({
    name: 'list_articles',
    description: '获取所有文章的列表，包括 id、标题、状态。当用户问"我有哪些文章"时调用。',
    parameters: [],
    handler: async () => {
      const summary = articles.map((a) => ({
        id: a.id,
        title: a.title,
        status: a.status,
      }));
      return JSON.stringify(summary, null, 2);
    },
  });

  useCopilotAction({
    name: 'get_current_article',
    description: '获取当前正在编辑的文章详情。当用户说"当前文章"且你不知道是哪篇时调用。注意：优先使用 useCopilotReadable 提供的上下文，这个 action 作为备用。',
    parameters: [],
    handler: async () => {
      if (!selectedArticleId) {
        return '当前没有选中的文章';
      }
      const article = articles.find((a) => a.id === selectedArticleId);
      if (!article) {
        return '未找到当前选中的文章';
      }
      return JSON.stringify(article, null, 2);
    },
  });

  useCopilotAction({
    name: 'show_article_preview',
    description: '在聊天中显示一篇文章的预览卡片，当你创建完文章、或用户要求查看某篇文章时调用',
    parameters: [
      {
        name: 'articleId',
        type: 'string',
        description: '要预览的文章 ID',
        required: true,
      },
    ],
    handler: async ({ articleId }) => {
      return { success: true };
    },
    render: ({ args, status }) => {
      if (status === 'inProgress' || status === 'executing') {
        return <div className="text-sm text-muted-foreground my-2">正在加载文章预览...</div>;
      }
      const article = articles.find((a) => a.id === args.articleId);
      if (!article) {
        return <div className="text-sm text-destructive my-2">文章不存在</div>;
      }
      return (
        <ArticlePreviewCard
          article={article}
          onEdit={() => selectArticle(article.id)}
          onPublish={
            article.status === 'draft'
              ? async () => {
                  const confirmed = await confirm({
                    title: '发布确认',
                    message: '确定要发布这篇文章吗？发布后文章将变为公开状态。',
                    confirmText: '发布',
                  });
                  if (confirmed) {
                    await publishArticle(article.id);
                  }
                }
              : undefined
          }
          onDelete={async () => {
            const confirmed = await confirm({
              title: '删除确认',
              message: '确定要删除这篇文章吗？此操作不可撤销。',
              confirmText: '删除',
            });
            if (confirmed) {
              await deleteArticle(article.id);
            }
          }}
        />
      );
    },
  });

  useCopilotAction({
    name: 'generate_outline',
    description: '根据主题生成文章大纲，在聊天中展示大纲供用户确认。用户点击确认/重新生成/取消按钮后工具才会返回结果。',
    parameters: [
      {
        name: 'topic',
        type: 'string',
        description: '文章主题',
        required: true,
      },
      {
        name: 'outline',
        type: 'string[]',
        description: 'AI 生成的大纲条目数组',
        required: true,
      },
    ],
    renderAndWaitForResponse: ({ args, respond, status }) => {
      const respondFn = respond as ((result: unknown) => void) | undefined;
      const onConfirm = () => {
        toast.success('大纲已确认');
        respondFn?.({
          userChoice: 'confirmed',
          message: '用户已确认大纲，请根据大纲生成完整 Markdown 文章正文，然后调用 preview_generated_article 预览正文，绝对不要直接调用 create_article。',
        });
      };
      const onRegenerate = () => {
        toast.info('请重新生成大纲');
        respondFn?.({
          userChoice: 'regenerate',
          message: '用户对当前大纲不满意，请重新构思一个结构不同的大纲，再次调用 generate_outline 展示。',
        });
      };
      const onCancel = () => {
        toast.info('已取消');
        respondFn?.({
          userChoice: 'cancelled',
          message: '用户取消了文章生成，请礼貌回应并停止流程。',
        });
      };
      const hasOutline = args.outline && args.outline.length > 0;
      return (
        <OutlineDisplay
          outline={args.outline || []}
          topic={args.topic}
          status={hasOutline ? 'waitingForConfirm' : 'generating'}
          onConfirm={onConfirm}
          onRegenerate={onRegenerate}
          onCancel={onCancel}
        />
      );
    },
  });

  useCopilotAction({
    name: 'preview_generated_article',
    description: '在聊天中预览生成好的文章全文（Markdown 格式），供用户确认后再保存。用户点击保存/重新生成按钮后工具才会返回结果。不要直接调用 create_article，必须先调用此工具预览！',
    parameters: [
      {
        name: 'title',
        type: 'string',
        description: '文章标题',
        required: true,
      },
      {
        name: 'content',
        type: 'string',
        description: '完整的 Markdown 文章内容',
        required: true,
      },
    ],
    renderAndWaitForResponse: ({ args, respond, status }) => {
      const respondFn = respond as ((result: unknown) => void) | undefined;
      const onSave = () => {
        toast.success('正在保存文章...');
        respondFn?.({
          userChoice: 'save',
          message: '用户确认预览效果不错，请调用 create_article 保存这篇文章，标题和内容使用刚才预览的版本。',
        });
      };
      const onRegenerate = () => {
        toast.info('请重新生成正文');
        respondFn?.({
          userChoice: 'regenerate',
          message: '用户对正文不满意，请重新生成文章正文，调整风格/结构让内容更充实，再次调用 preview_generated_article 预览。',
        });
      };
      if (!args.title || !args.content) {
        return <div className="text-sm text-muted-foreground my-2">正在准备文章预览...</div>;
      }
      return (
        <ArticleContentPreview
          title={args.title}
          content={args.content}
          onSave={onSave}
          onRegenerate={onRegenerate}
        />
      );
    },
  });

  return ConfirmDialog;
}
