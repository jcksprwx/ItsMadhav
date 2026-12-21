import { getCollection, type CollectionEntry } from 'astro:content';
import {
  type ArticleMeta,
  assertUniqueSlugs,
  countWords,
  getArticleSlugFromId,
  getEffectiveReadingTime,
  isArticlePublished,
  sortArticlesByDate,
} from './articles';

export type ArticleEntry = CollectionEntry<'articles'>;

export interface EnrichedArticle extends ArticleMeta {
  entry: ArticleEntry;
  readingTimeLabel: string;
  wordCount: number;
}

export async function getAllPublishedArticles(now: Date = new Date()): Promise<EnrichedArticle[]> {
  const entries = await getCollection('articles');

  const mapped: EnrichedArticle[] = entries.map((entry) => {
    const slug = getArticleSlugFromId(entry.id);
    const body = entry.body ?? '';
    return {
      id: entry.id,
      slug,
      title: entry.data.title,
      description: entry.data.description,
      category: entry.data.category,
      tags: entry.data.tags,
      author: entry.data.author,
      publishedAt: entry.data.publishedAt,
      updatedAt: entry.data.updatedAt,
      featured: entry.data.featured,
      trending: entry.data.trending,
      breaking: entry.data.breaking,
      draft: entry.data.draft,
      articleType: entry.data.articleType,
      coverImage: entry.data.coverImage,
      thumbnail: entry.data.thumbnail,
      coverImageAlt: entry.data.coverImageAlt,
      coverImageCaption: entry.data.coverImageCaption,
      canonicalURL: entry.data.canonicalURL,
      readingTime: entry.data.readingTime,
      readingTimeLabel: getEffectiveReadingTime({ readingTime: entry.data.readingTime, body }),
      wordCount: countWords(body),
      body,
      entry,
    };
  });

  // Always check slug uniqueness across ALL articles (including drafts)
  assertUniqueSlugs(mapped);

  // Filter out drafts and future-dated articles
  const published = mapped.filter((article) => isArticlePublished(article, now));

  return sortArticlesByDate(published);
}

export function getFeaturedArticles(articles: EnrichedArticle[], count = 4): EnrichedArticle[] {
  const manual = articles.filter((a) => a.featured);
  if (manual.length >= count) {
    return manual.slice(0, count);
  }
  const used = new Set(manual.map((a) => a.slug));
  const fallback = articles.filter((a) => !used.has(a.slug));
  return [...manual, ...fallback].slice(0, count);
}

export function getTrendingArticles(articles: EnrichedArticle[], count = 5): EnrichedArticle[] {
  // Strictly manually curated — do not invent popularity metrics
  return articles.filter((a) => a.trending).slice(0, count);
}

export function getBreakingArticle(articles: EnrichedArticle[]): EnrichedArticle | undefined {
  return articles.find((a) => a.breaking);
}
