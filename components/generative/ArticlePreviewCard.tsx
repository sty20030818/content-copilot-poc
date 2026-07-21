'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Send, Trash } from 'lucide-react';
import type { Article } from '@/types/article';

interface ArticlePreviewCardProps {
  article: Article;
  onEdit?: () => void;
  onPublish?: () => void;
  onDelete?: () => void;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function stripMarkdown(text: string, maxLength: number = 100) {
  const plain = text
    .replace(/[#*`>\-\[\]()!_~]/g, '')
    .replace(/\n+/g, ' ')
    .trim();
  return plain.length > maxLength ? plain.slice(0, maxLength) + '...' : plain;
}

export function ArticlePreviewCard({ article, onEdit, onPublish, onDelete }: ArticlePreviewCardProps) {
  const isDraft = article.status === 'draft';

  return (
    <Card className="max-w-md w-full my-3 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="line-clamp-2">{article.title}</CardTitle>
        <CardDescription className="flex items-center gap-2">
          <Badge variant={isDraft ? 'secondary' : 'default'}>
            {isDraft ? '草稿' : '已发布'}
          </Badge>
          <span>{formatDate(article.createdAt)}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
          {stripMarkdown(article.content, 100) || '暂无内容'}
        </p>
      </CardContent>
      <CardFooter className="gap-2 flex-wrap">
        <Button size="sm" onClick={onEdit}>
          <Edit className="w-4 h-4 mr-1.5" />
          编辑此文
        </Button>
        {isDraft && onPublish && (
          <Button size="sm" variant="secondary" onClick={onPublish}>
            <Send className="w-4 h-4 mr-1.5" />
            发布
          </Button>
        )}
        {onDelete && (
          <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={onDelete}>
            <Trash className="w-4 h-4 mr-1.5" />
            删除
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
