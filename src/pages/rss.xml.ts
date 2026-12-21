import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getAllPublishedArticles } from '@/lib/content';
import { siteConfig } from '@/lib/site';

export async function GET(context: APIContext) {
  const articles = await getAllPublishedArticles();
  return rss({
    title: siteConfig.name,
    description: siteConfig.description,
    site: context.site || siteConfig.url,
    items: articles.map((article) => ({
      title: article.title,
      description: article.description,
      pubDate: article.publishedAt,
      link: `/articles/${article.slug}`,
      categories: [article.category, ...article.tags],
      author: article.author,
    })),
    customData: `<language>${siteConfig.language}</language>`,
  });
}
