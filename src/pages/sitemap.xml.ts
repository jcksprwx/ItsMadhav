import type { APIContext } from 'astro';
import { getAllPublishedArticles } from '@/lib/content';
import { siteConfig } from '@/lib/site';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(context: APIContext) {
  const site = (context.site?.toString() || siteConfig.url).replace(/\/$/, '');
  const articles = await getAllPublishedArticles();

  // Group published posts by YYYY-MM and track latest lastmod per month
  const months = new Map<string, string>();
  let latestDate = new Date().toISOString().split('T')[0];

  if (articles.length > 0) {
    latestDate = (articles[0].updatedAt || articles[0].publishedAt).toISOString().split('T')[0];
  }

  for (const article of articles) {
    const month = article.publishedAt.toISOString().slice(0, 7); // YYYY-MM
    const mod = (article.updatedAt || article.publishedAt).toISOString().split('T')[0];
    const currentLatest = months.get(month);
    if (!currentLatest || mod > currentLatest) {
      months.set(month, mod);
    }
  }

  const sortedMonths = [...months.entries()].sort((a, b) => b[0].localeCompare(a[0]));

  const entries: Array<{ loc: string; lastmod: string }> = [
    { loc: `${site}/sitemap-pages.xml`, lastmod: latestDate },
    ...sortedMonths.map(([month, lastmod]) => ({
      loc: `${site}/sitemap-posts-${month}.xml`,
      lastmod,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <sitemap>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </sitemap>`
  )
  .join('\n')}
</sitemapindex>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
