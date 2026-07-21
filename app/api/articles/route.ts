import { NextResponse } from 'next/server';
import { listArticles, createArticle } from '@/lib/articles-db';

export async function GET() {
  const articles = await listArticles();
  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { title, content } = body as { title?: string; content?: string };

  if (!title || title.trim() === '') {
    return NextResponse.json({ error: '标题不能为空' }, { status: 400 });
  }

  const article = await createArticle({
    title: title.trim(),
    content: content ?? '',
  });

  return NextResponse.json({ article }, { status: 201 });
}
