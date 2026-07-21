'use client';

import { create } from 'zustand';
import type { Article, ArticleStatus } from '@/types/article';

type CopilotMode = 'sidebar' | 'popup';

interface ArticleStore {
  articles: Article[];
  selectedArticleId: string | null;
  copilotMode: CopilotMode;
  setArticles: (articles: Article[]) => void;
  selectArticle: (id: string | null) => void;
  toggleCopilotMode: () => void;
  fetchArticles: () => Promise<void>;
  createArticle: (data: { title: string; content: string }) => Promise<Article | null>;
  updateArticle: (id: string, updates: { title?: string; content?: string; status?: ArticleStatus }) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  publishArticle: (id: string) => Promise<void>;
}

export const useArticleStore = create<ArticleStore>((set, get) => ({
  articles: [],
  selectedArticleId: null,
  copilotMode: 'sidebar',

  setArticles: (articles) => set({ articles }),

  selectArticle: (id) => set({ selectedArticleId: id }),

  toggleCopilotMode: () => {
    const current = get().copilotMode;
    set({ copilotMode: current === 'sidebar' ? 'popup' : 'sidebar' });
  },

  fetchArticles: async () => {
    try {
      const res = await fetch('/api/articles');
      if (!res.ok) return;
      const { articles } = await res.json();
      const currentId = get().selectedArticleId;
      set({
        articles,
        selectedArticleId: currentId && articles.some((a: Article) => a.id === currentId)
          ? currentId
          : articles[0]?.id ?? null,
      });
    } catch {
      // 静默失败，保持空数组
    }
  },

  createArticle: async (data) => {
    const res = await fetch('/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) return null;
    const { article } = await res.json();
    await get().fetchArticles();
    set({ selectedArticleId: article.id });
    return article;
  },

  updateArticle: async (id, updates) => {
    await fetch(`/api/articles/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    await get().fetchArticles();
  },

  deleteArticle: async (id) => {
    await fetch(`/api/articles/${id}`, { method: 'DELETE' });
    await get().fetchArticles();
  },

  publishArticle: async (id) => {
    await fetch(`/api/articles/${id}/publish`, { method: 'POST' });
    await get().fetchArticles();
  },
}));
