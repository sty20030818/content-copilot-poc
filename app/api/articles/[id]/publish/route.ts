import { NextResponse } from 'next/server';
import { updateArticle } from '@/lib/articles-db';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await updateArticle(id, { status: 'published' });
  if (!article) {
    return NextResponse.json({ error: '文章不存在' }, { status: 404 });
  }
  return NextResponse.json({ article });
}
