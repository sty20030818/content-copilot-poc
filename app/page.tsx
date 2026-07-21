"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { Sparkles, MessageSquare, PanelRight } from "lucide-react";
import { ArticleList } from "@/components/ArticleList";
import { ArticleEditor } from "@/components/ArticleEditor";
import { CopilotActions } from "@/components/CopilotActions";
import { Button } from "@/components/ui/button";
import { useArticleStore } from "@/lib/store";

export default function Home() {
  const {
    articles,
    selectedArticleId,
    selectArticle,
    createArticle,
    updateArticle,
    deleteArticle,
    publishArticle,
    fetchArticles,
    copilotMode,
    toggleCopilotMode,
  } = useArticleStore();

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const selectedArticle =
    articles.find((a) => a.id === selectedArticleId) ?? null;

  const handleNewArticle = async () => {
    try {
      await createArticle({ title: "无标题文章", content: "" });
      toast.success("创建成功");
    } catch {
      toast.error("创建失败");
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (window.confirm("确定要删除这篇文章吗？")) {
      try {
        await deleteArticle(id);
        toast.success("删除成功");
      } catch {
        toast.error("删除失败");
      }
    }
  };

  const handleSave = async (title: string, content: string) => {
    if (!selectedArticle) return;
    try {
      await updateArticle(selectedArticle.id, { title, content });
      toast.success("保存成功");
    } catch {
      toast.error("保存失败");
    }
  };

  const handlePublish = async () => {
    if (!selectedArticle) return;
    try {
      await publishArticle(selectedArticle.id);
      toast.success("发布成功");
    } catch {
      toast.error("发布失败");
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <CopilotActions />
      <header className="h-14 border-b bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40 pr-20">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
          <h1 className="font-bold text-lg">Content Copilot POC</h1>
          <span className="text-xs text-muted-foreground hidden sm:inline ml-2">
            在右侧聊天中让 AI 帮你创作文章
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCopilotMode}
            aria-label={
              copilotMode === "sidebar" ? "切换到弹窗模式" : "切换到侧边栏模式"
            }
            title={
              copilotMode === "sidebar" ? "切换到弹窗模式" : "切换到侧边栏模式"
            }
            className="transition-colors"
          >
            {copilotMode === "sidebar" ? (
              <MessageSquare className="w-4 h-4 mr-2" />
            ) : (
              <PanelRight className="w-4 h-4 mr-2" />
            )}
            {copilotMode === "sidebar" ? "弹窗模式" : "侧边栏模式"}
          </Button>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-75 border-r bg-muted/20 p-4 overflow-y-auto shrink-0">
          <ArticleList
            articles={articles}
            selectedId={selectedArticleId}
            onSelect={selectArticle}
            onNew={handleNewArticle}
            onDelete={handleDeleteArticle}
          />
        </aside>
        <main className="flex-1 flex flex-col overflow-y-auto">
          <ArticleEditor
            article={selectedArticle}
            onSave={handleSave}
            onPublish={handlePublish}
            onNew={handleNewArticle}
          />
        </main>
      </div>
    </div>
  );
}
