import type { APIRoute } from 'astro';
import { getAllPublishedArticles } from '@/lib/content';
import { formatDate, getArticleUrl } from '@/lib/articles';

export const GET: APIRoute = async () => {
  const articles = await getAllPublishedArticles();
  const payload = articles.map((a) => ({
    title: a.title,
    description: a.description,
    category: a.category,
    tags: a.tags,
    url: getArticleUrl(a.slug),
    date: formatDate(a.publishedAt),
    readingTime: a.readingTimeLabel,
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
