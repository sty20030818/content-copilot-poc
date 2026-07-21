import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Article, ArticleStatus } from '@/types/article';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'articles.json');

const now = () => new Date().toISOString();

const getInitialArticles = (): Article[] => {
  const t = now();
  return [
    {
      id: randomUUID(),
      title: 'React Server Components 入门指南',
      content: `# React Server Components 入门指南

React Server Components (RSC) 是 React 18 引入的革命性特性。

## 核心优势

- **零客户端 JavaScript**：服务端组件不会发送到浏览器
- **直接访问后端**：可以直接查询数据库
- **自动代码分割**：更好的性能表现

## 示例代码

\`\`\`tsx
// 这是一个 Server Component
async function BlogPosts() {
  const posts = await db.posts.findMany();
  return posts.map(post => <Post key={post.id} post={post} />);
}
\`\`\`
`,
      status: 'draft',
      createdAt: t,
      updatedAt: t,
    },
    {
      id: randomUUID(),
      title: 'AI 辅助编程：提升开发效率的新范式',
      content: `# AI 辅助编程：提升开发效率的新范式

随着 AI 技术的快速发展，AI 辅助编程正在改变我们的开发方式。

## 常用工具

- GitHub Copilot
- Claude
- Cursor
- TRAE

## 最佳实践

1. **清晰的提示词**：给 AI 足够的上下文
2. **代码审查**：AI 生成的代码仍需人工审核
3. **逐步迭代**：从小片段开始，逐步完善

> AI 是强大的助手，但不是替代品。
`,
      status: 'draft',
      createdAt: t,
      updatedAt: t,
    },
    {
      id: randomUUID(),
      title: 'Tailwind CSS v4 新特性解析',
      content: `# Tailwind CSS v4 新特性解析

Tailwind CSS v4 带来了全新的引擎和诸多改进。

## 主要更新

- **更快的构建速度**：基于 Oxide 引擎
- **原生 CSS 变量**：更好的主题定制
- **零配置**：开箱即用
- **容器查询**：原生支持

## 性能提升

相比 v3，v4 的构建速度提升了 **10 倍以上**，同时产物体积更小。
`,
      status: 'draft',
      createdAt: t,
      updatedAt: t,
    },
  ];
};

export async function getDb(): Promise<Article[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as Article[];
  } catch {
    const initial = getInitialArticles();
    await saveDb(initial);
    return initial;
  }
}

export async function saveDb(articles: Article[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(articles, null, 2), 'utf-8');
}

export async function listArticles(): Promise<Article[]> {
  return getDb();
}

export async function getArticle(id: string): Promise<Article | undefined> {
  const articles = await getDb();
  return articles.find((a) => a.id === id);
}

export async function createArticle(data: { title: string; content: string }): Promise<Article> {
  const articles = await getDb();
  const t = now();
  const newArticle: Article = {
    id: randomUUID(),
    title: data.title,
    content: data.content,
    status: 'draft',
    createdAt: t,
    updatedAt: t,
  };
  articles.unshift(newArticle);
  await saveDb(articles);
  return newArticle;
}

export async function updateArticle(
  id: string,
  updates: { title?: string; content?: string; status?: ArticleStatus }
): Promise<Article | null> {
  const articles = await getDb();
  const index = articles.findIndex((a) => a.id === id);
  if (index === -1) return null;
  const updated: Article = {
    ...articles[index],
    ...updates,
    updatedAt: now(),
  };
  articles[index] = updated;
  await saveDb(articles);
  return updated;
}

export async function deleteArticle(id: string): Promise<boolean> {
  const articles = await getDb();
  const filtered = articles.filter((a) => a.id !== id);
  if (filtered.length === articles.length) return false;
  await saveDb(filtered);
  return true;
}
