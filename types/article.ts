export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  title: string;
  content: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
}
