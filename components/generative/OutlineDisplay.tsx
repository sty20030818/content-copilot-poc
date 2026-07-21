'use client';

import { useState, useEffect, KeyboardEvent } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, RefreshCw, Loader2 } from 'lucide-react';

interface OutlineDisplayProps {
  outline: string[];
  topic?: string;
  onConfirm?: () => void;
  onRegenerate?: () => void;
  onCancel?: () => void;
  onEditItem?: (index: number, newValue: string) => void;
  status?: 'generating' | 'waitingForConfirm' | 'confirmed';
}

export function OutlineDisplay({
  outline,
  topic,
  onConfirm,
  onRegenerate,
  onCancel,
  onEditItem,
  status = 'generating',
}: OutlineDisplayProps) {
  const [editingValues, setEditingValues] = useState<string[]>(outline);

  useEffect(() => {
    setEditingValues(outline);
  }, [outline]);

  const handleItemBlur = (index: number) => {
    if (onEditItem && editingValues[index] !== outline[index]) {
      onEditItem(index, editingValues[index]);
    }
  };

  const handleItemKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Enter') {
      handleItemBlur(index);
      (e.target as HTMLInputElement).blur();
    }
  };

  if (status === 'generating') {
    return (
      <Card className="max-w-md w-full my-3 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            文章大纲
          </CardTitle>
          <CardDescription>{topic ? `主题：${topic} - 生成中...` : '生成中...'}</CardDescription>
        </CardHeader>
        {outline.length > 0 && (
          <CardContent>
            <ol className="space-y-2.5">
              {outline.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium text-muted-foreground shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        )}
      </Card>
    );
  }

  return (
    <Card className="max-w-md w-full my-3 shadow-sm">
      <CardHeader>
        <CardTitle>文章大纲</CardTitle>
        {(topic || status === 'confirmed') && (
          <CardDescription className={status === 'confirmed' ? 'flex items-center gap-1 text-green-600' : ''}>
            {status === 'confirmed' && <Check className="size-3" />}
            {status === 'confirmed' ? '已确认' : topic && `主题：${topic}`}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ol className="space-y-2.5">
          {editingValues.map((item, index) => (
            <li key={index} className="flex items-center gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium text-muted-foreground shrink-0">
                {index + 1}
              </span>
              {onEditItem ? (
                <Input
                  value={item}
                  onChange={(e) => {
                    const newValues = [...editingValues];
                    newValues[index] = e.target.value;
                    setEditingValues(newValues);
                  }}
                  onBlur={() => handleItemBlur(index)}
                  onKeyDown={(e) => handleItemKeyDown(e, index)}
                  className="flex-1 h-8"
                />
              ) : (
                <span className="text-sm flex-1 leading-relaxed">{item}</span>
              )}
            </li>
          ))}
        </ol>
      </CardContent>
      {status === 'waitingForConfirm' && (
        <CardFooter className="gap-2 justify-end">
          {onCancel && (
            <Button size="sm" variant="ghost" onClick={onCancel}>
              取消
            </Button>
          )}
          {onRegenerate && (
            <Button size="sm" variant="secondary" onClick={onRegenerate}>
              <RefreshCw className="w-4 h-4 mr-1.5" />
              重新生成
            </Button>
          )}
          <Button size="sm" onClick={onConfirm}>
            <Check className="w-4 h-4 mr-1.5" />
            确认大纲
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
