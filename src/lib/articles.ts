export interface ArticleMeta {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  publishedAt: Date;
  updatedAt?: Date;
  featured: boolean;
  trending: boolean;
  breaking: boolean;
  draft: boolean;
  articleType: 'article' | 'news' | 'guide' | 'tutorial';
  coverImage?: string;
  thumbnail?: string;
  coverImageAlt?: string;
  coverImageCaption?: string;
  canonicalURL?: string;
  readingTime?: string;
  body?: string;
}

export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_~>\-\[\]()!|]/g, ' ');
  return cleaned.trim().split(/\s+/).filter(Boolean).length;
}

export function calculateReadingTime(text: string, wordsPerMinute = 220): string {
  const words = countWords(text);
  if (words === 0) return '1 min read';
  const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
  return `${minutes} min read`;
}

export function getEffectiveReadingTime(article: { readingTime?: string; body?: string }): string {
  if (article.readingTime && article.readingTime.trim()) {
    return article.readingTime.trim();
  }
  return calculateReadingTime(article.body || '');
}

export function getArticleSlugFromId(id: string): string {
  // Remove leading category folder if present and strip file extension
  const noExt = id.replace(/\.(md|mdx)$/i, '');
  const parts = noExt.split('/');
  const filename = parts[parts.length - 1] || noExt;
  return filename
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isArticlePublished(
  article: { draft?: boolean; publishedAt: Date },
  now: Date = new Date()
): boolean {
  if (article.draft === true) return false;
  // Exclude future-dated articles (compare end of local/UTC day safely)
  const publishedTime = article.publishedAt.getTime();
  return publishedTime <= now.getTime();
}

export function sortArticlesByDate<T extends { publishedAt: Date; updatedAt?: Date }>(
  articles: T[]
): T[] {
  return [...articles].sort((a, b) => {
    const pubDiff = b.publishedAt.getTime() - a.publishedAt.getTime();
    if (pubDiff !== 0) return pubDiff;
    const aUpdated = a.updatedAt ? a.updatedAt.getTime() : a.publishedAt.getTime();
    const bUpdated = b.updatedAt ? b.updatedAt.getTime() : b.publishedAt.getTime();
    return bUpdated - aUpdated;
  });
}

export function formatDate(date: Date, style: 'long' | 'short' = 'short'): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

export function selectRelatedArticles<
  T extends { slug: string; category: string; tags: string[]; publishedAt: Date }
>(current: T, allPublished: T[], limit = 3): T[] {
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));

  const scored = allPublished
    .filter((a) => a.slug !== current.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.category.toLowerCase() === current.category.toLowerCase()) {
        score += 4;
      }
      for (const tag of candidate.tags) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 2;
        }
      }
      return { candidate, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.candidate.publishedAt.getTime() - a.candidate.publishedAt.getTime();
    });

  const selected = scored.slice(0, limit).map((item) => item.candidate);

  if (selected.length < limit) {
    const used = new Set([current.slug, ...selected.map((s) => s.slug)]);
    const fallback = sortArticlesByDate(allPublished).filter((a) => !used.has(a.slug));
    selected.push(...fallback.slice(0, limit - selected.length));
  }

  return selected;
}

export function assertUniqueSlugs(articles: Array<{ slug: string; id: string }>): void {
  const seen = new Map<string, string>();
  for (const article of articles) {
    const existing = seen.get(article.slug);
    if (existing) {
      throw new Error(
        `Duplicate article slug "${article.slug}" detected between "${existing}" and "${article.id}".`
      );
    }
    seen.set(article.slug, article.id);
  }
}

export function getArticleUrl(slug: string): string {
  return `/articles/${slug}`;
}

export function withImageVersion(src: string | undefined, version = '2'): string {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return src.includes('?') ? src : `${src}?v=${version}`;
}
