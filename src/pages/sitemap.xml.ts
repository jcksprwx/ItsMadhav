import type { APIContext } from 'astro';
import { getAllPublishedArticles } from '@/lib/content';
import { CATEGORIES } from '@/lib/categories';
import { siteConfig } from '@/lib/site';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export async function GET(context: APIContext) {
  const site = (context.site?.toString() || siteConfig.url).replace(/\/$/, '');
  const articles = await getAllPublishedArticles();
  const latestArticleDate = (articles[0]?.updatedAt || articles[0]?.publishedAt || new Date())
    .toISOString()
    .split('T')[0];

  const entries: SitemapEntry[] = [
    { loc: `${site}/`, lastmod: latestArticleDate, changefreq: 'daily', priority: '1.0' },
    { loc: `${site}/news`, lastmod: latestArticleDate, changefreq: 'daily', priority: '0.9' },
    { loc: `${site}/category`, lastmod: latestArticleDate, changefreq: 'weekly', priority: '0.8' },
  ];

  // Category pages
  for (const cat of CATEGORIES) {
    entries.push({
      loc: `${site}/category/${cat.slug}`,
      lastmod: latestArticleDate,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // Published articles (drafts & future-dated articles are already excluded)
  for (const article of articles) {
    const mod = (article.updatedAt || article.publishedAt).toISOString().split('T')[0];
    entries.push({
      loc: `${site}/articles/${article.slug}`,
      lastmod: mod,
      changefreq: 'monthly',
      priority: article.featured ? '0.9' : '0.8',
    });
  }

  // Paginated news archive pages (if > 1 page)
  const totalPages = Math.ceil(articles.length / siteConfig.postsPerPage);
  for (let page = 2; page <= totalPages; page++) {
    entries.push({
      loc: `${site}/news/${page}`,
      lastmod: latestArticleDate,
      changefreq: 'weekly',
      priority: '0.6',
    });
  }

  // Legal & editorial pages
  const staticPages = [
    'about',
    'contact',
    'editorial-policy',
    'corrections-policy',
    'privacy-policy',
    'terms',
    'disclaimer',
    'copyright-policy',
  ];
  for (const page of staticPages) {
    entries.push({
      loc: `${site}/${page}`,
      changefreq: 'monthly',
      priority: '0.4',
    });
  }

  const urlsXml = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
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
