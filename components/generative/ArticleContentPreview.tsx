'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, RefreshCw, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ArticleContentPreviewProps {
  title: string;
  content: string;
  onSave?: () => void;
  onRegenerate?: () => void;
}

export function ArticleContentPreview({ title, content, onSave, onRegenerate }: ArticleContentPreviewProps) {
  return (
    <Card className="max-w-md w-full my-3 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 line-clamp-2">
          <FileText className="size-4 shrink-0" />
          {title}
        </CardTitle>
        <CardDescription>文章预览（未保存）</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="max-h-72 overflow-y-auto border rounded-lg p-4 bg-muted/30">
          <div className="markdown-preview text-sm">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
      </CardContent>
      <CardFooter className="gap-2 justify-end">
        {onRegenerate && (
          <Button size="sm" variant="secondary" onClick={onRegenerate}>
            <RefreshCw className="w-4 h-4 mr-1.5" />
            重新生成正文
          </Button>
        )}
        {onSave && (
          <Button size="sm" onClick={onSave}>
            <Save className="w-4 h-4 mr-1.5" />
            保存文章
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
