import { siteConfig, getAuthorProfile } from './site';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildCanonicalUrl(path: string, customCanonical?: string): string {
  if (customCanonical && customCanonical.trim()) {
    return customCanonical.trim();
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${siteConfig.url}${normalizedPath === '/' ? '/' : normalizedPath}`;
}

export function buildPageTitle(title?: string): string {
  if (!title || title.trim() === siteConfig.name) {
    return `${siteConfig.name} — ${siteConfig.tagline}`;
  }
  if (title.includes(siteConfig.name)) {
    return title;
  }
  return `${title} | ${siteConfig.name}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}/logos/itsmadhav-logo-light.svg`,
    },
    sameAs: [siteConfig.social.x].filter(Boolean),
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    alternateName: ['itsmadhav.in'],
    description: siteConfig.description,
    url: siteConfig.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteConfig.url}${item.url}`,
    })),
  };
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  url: string;
  author: string;
  publishedAt: Date;
  updatedAt?: Date;
  image?: string;
  category: string;
  tags?: string[];
  articleType?: 'article' | 'news' | 'guide' | 'tutorial';
}

export function buildArticleJsonLd(input: ArticleSchemaInput) {
  const author = getAuthorProfile(input.author);
  const schemaType = input.articleType === 'news' ? 'NewsArticle' : 'Article';
  const absoluteImage = input.image
    ? input.image.startsWith('http')
      ? input.image
      : `${siteConfig.url}${input.image}`
    : `${siteConfig.url}/images/og-default.png`;

  return {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline: input.title,
    description: input.description,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    url: input.url,
    image: [absoluteImage],
    datePublished: input.publishedAt.toISOString(),
    dateModified: (input.updatedAt || input.publishedAt).toISOString(),
    articleSection: input.category,
    keywords: input.tags?.join(', '),
    author: {
      '@type': 'Person',
      name: author.name,
      url: `${siteConfig.url}${author.url}`,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/logos/itsmadhav-logo-light.svg`,
      },
    },
  };
}
