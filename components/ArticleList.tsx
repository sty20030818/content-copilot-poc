'use client';

import { Plus, Trash, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Article } from '@/types/article';

interface ArticleListProps {
  articles: Article[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

export function ArticleList({ articles, selectedId, onSelect, onNew, onDelete }: ArticleListProps) {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <Button
        onClick={onNew}
        className="w-full justify-start"
        aria-label="新建文章"
      >
        <Plus className="w-4 h-4 mr-2" />
        新建文章
      </Button>

      <h2 className="text-sm font-medium text-muted-foreground px-1">文章列表</h2>

      <div className="flex-1 overflow-y-auto space-y-1 -mx-1 px-1">
        {articles.length === 0 ? (
          <div className="text-center py-12 flex flex-col items-center gap-3">
            <FileText className="w-10 h-10 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">还没有文章</p>
            <Button size="sm" variant="secondary" onClick={onNew}>
              <Plus className="w-4 h-4 mr-1" />
              新建第一篇文章
            </Button>
          </div>
        ) : (
          articles.map((article) => (
            <div
              key={article.id}
              className={`p-3 rounded-md cursor-pointer transition-colors group ${
                selectedId === article.id
                  ? 'bg-accent shadow-sm'
                  : 'hover:bg-accent/50'
              }`}
              onClick={() => onSelect(article.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(article.id);
                }
              }}
              aria-label={`选择文章：${article.title}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate text-sm">{article.title}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant={article.status === 'draft' ? 'secondary' : 'default'} className="text-[10px] px-1.5 py-0">
                      {article.status === 'draft' ? '草稿' : '已发布'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(article.updatedAt)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 h-7 w-7 shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(article.id);
                  }}
                  aria-label={`删除文章：${article.title}`}
                >
                  <Trash className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
