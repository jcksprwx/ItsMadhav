import type { APIContext, GetStaticPaths } from 'astro';
import { getAllPublishedArticles, type EnrichedArticle } from '@/lib/content';
import { siteConfig } from '@/lib/site';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const getStaticPaths: GetStaticPaths = async () => {
  const articles = await getAllPublishedArticles();
  const byMonth = new Map<string, EnrichedArticle[]>();

  for (const article of articles) {
    const month = article.publishedAt.toISOString().slice(0, 7); // YYYY-MM
    const list = byMonth.get(month) || [];
    list.push(article);
    byMonth.set(month, list);
  }

  return [...byMonth.entries()].map(([month, monthArticles]) => ({
    params: { month },
    props: { monthArticles },
  }));
};

export async function GET(context: APIContext) {
  const site = (context.site?.toString() || siteConfig.url).replace(/\/$/, '');
  const { monthArticles } = context.props as { monthArticles: EnrichedArticle[] };

  const urlsXml = monthArticles
    .map((article) => {
      const mod = (article.updatedAt || article.publishedAt).toISOString().split('T')[0];
      return `  <url>
    <loc>${escapeXml(`${site}/articles/${article.slug}`)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${article.featured ? '0.9' : '0.8'}</priority>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
