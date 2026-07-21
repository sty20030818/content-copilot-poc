'use client';

import { useEffect, useMemo, useState } from 'react';
import { Save, Send, PenTool, Plus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useCopilotReadable } from '@copilotkit/react-core';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Article } from '@/types/article';

interface ArticleEditorProps {
  article: Article | null;
  onSave: (title: string, content: string) => void;
  onPublish: () => void;
  onNew: () => void;
}

export function ArticleEditor({ article, onSave, onPublish, onNew }: ArticleEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [article]);

  const isDirty = useMemo(() => {
    if (!article) return false;
    return title !== article.title || content !== article.content;
  }, [article, title, content]);

  const currentArticleContext = useMemo(() => {
    if (!article) return null;
    return {
      id: article.id,
      title,
      content,
      status: article.status,
      isDirty,
    };
  }, [article?.id, title, content, article?.status, isDirty]);

  useCopilotReadable({
    description: '用户当前正在编辑器中编辑的文章。title 和 content 是编辑器中的实时内容，可能包含尚未保存的修改。isDirty 为 true 表示有未保存的修改。用户提到"当前文章"、"这篇文章"时指的就是这篇。',
    value: currentArticleContext,
  }, [currentArticleContext]);

  if (!article) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <div className="text-center max-w-sm">
          <PenTool className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" aria-hidden="true" />
          <h3 className="text-lg font-medium mb-2">选择或新建一篇文章</h3>
          <p className="text-sm text-muted-foreground mb-6">
            从左侧列表选择文章，或点击右上角 Copilot 按钮让 AI 帮你创作
          </p>
          <Button onClick={onNew} size="lg">
            <Plus className="w-4 h-4 mr-2" />
            新建文章
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4 p-6 max-w-4xl mx-auto w-full">
      <Tabs defaultValue="edit" className="flex flex-col h-full">
        <TabsList className="mb-4 self-start">
          <TabsTrigger value="edit">编辑</TabsTrigger>
          <TabsTrigger value="preview">预览</TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="flex flex-col flex-1 gap-4 mt-0">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入文章标题..."
            className="text-2xl font-bold border-none shadow-none focus-visible:ring-0 px-0 h-auto text-foreground placeholder:text-muted-foreground/60"
          />
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="开始写作...支持 Markdown 格式"
            className="flex-1 min-h-[400px] resize-none border-none shadow-none focus-visible:ring-0 px-0 leading-relaxed text-base placeholder:text-muted-foreground/60"
          />
          <div className="flex items-center justify-between gap-2 pt-4 border-t mt-2">
            <div className="flex items-center gap-2">
              {isDirty && (
                <span className="text-xs text-amber-600 flex items-center gap-1">
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  有未保存的修改
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => onSave(title, content)} disabled={!isDirty}>
                <Save className="w-4 h-4 mr-2" />
                保存草稿
              </Button>
              {article.status === 'draft' ? (
                <Button onClick={onPublish}>
                  <Send className="w-4 h-4 mr-2" />
                  发布
                </Button>
              ) : (
                <Badge variant="default" className="bg-green-600 h-9 px-3">已发布</Badge>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="flex-1 mt-0 overflow-y-auto">
          <div className="markdown-preview pb-8">
            <h1 className="!mt-0">{title || '无标题'}</h1>
            <ReactMarkdown>{content || '*暂无内容*'}</ReactMarkdown>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
