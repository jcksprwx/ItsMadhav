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
  const updated = articles[0]?.updatedAt || articles[0]?.publishedAt || new Date();

  const entries = articles
    .map((article) => {
      const url = `${site}/articles/${article.slug}`;
      const entryUpdated = (article.updatedAt || article.publishedAt).toISOString();
      return `  <entry>
    <title>${escapeXml(article.title)}</title>
    <id>${escapeXml(url)}</id>
    <link href="${escapeXml(url)}" />
    <published>${article.publishedAt.toISOString()}</published>
    <updated>${entryUpdated}</updated>
    <author><name>${escapeXml(article.author)}</name></author>
    <category term="${escapeXml(article.category)}" />
    <summary>${escapeXml(article.description)}</summary>
  </entry>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(siteConfig.name)}</title>
  <subtitle>${escapeXml(siteConfig.description)}</subtitle>
  <id>${escapeXml(site)}/</id>
  <link href="${escapeXml(site)}/atom.xml" rel="self" />
  <link href="${escapeXml(site)}/" />
  <updated>${updated.toISOString()}</updated>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  });
}
