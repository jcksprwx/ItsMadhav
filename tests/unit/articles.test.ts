import { describe, expect, it } from 'vitest';
import {
  assertUniqueSlugs,
  calculateReadingTime,
  formatDate,
  getArticleSlugFromId,
  isArticlePublished,
  selectRelatedArticles,
  sortArticlesByDate,
} from '@/lib/articles';
import { CATEGORIES, getCategoryByName, getCategoryBySlug, slugify } from '@/lib/categories';
import { buildArticleJsonLd, buildPageTitle } from '@/lib/seo';

describe('article utilities', () => {
  it('calculates reading time accurately', () => {
    expect(calculateReadingTime('')).toBe('1 min read');
    const longText = Array(440).fill('technology').join(' ');
    expect(calculateReadingTime(longText)).toBe('2 min read');
  });

  it('derives clean slugs from content collection IDs', () => {
    expect(getArticleSlugFromId('android/android-privacy-security-checklist.md')).toBe(
      'android-privacy-security-checklist'
    );
    expect(getArticleSlugFromId('ai/My_Guide.mdx')).toBe('my-guide');
  });

  it('excludes draft and future-dated articles', () => {
    const now = new Date('2026-12-21T00:00:00Z');
    expect(isArticlePublished({ draft: true, publishedAt: new Date('2026-12-01') }, now)).toBe(false);
    expect(isArticlePublished({ draft: false, publishedAt: new Date('2099-01-01') }, now)).toBe(false);
    expect(isArticlePublished({ draft: false, publishedAt: new Date('2026-12-10') }, now)).toBe(true);
  });

  it('detects duplicate slugs across articles', () => {
    expect(() =>
      assertUniqueSlugs([
        { slug: 'same-slug', id: 'android/same-slug.md' },
        { slug: 'same-slug', id: 'windows/same-slug.md' },
      ])
    ).toThrow(/Duplicate article slug/);
  });

  it('sorts articles newest first', () => {
    const sorted = sortArticlesByDate([
      { publishedAt: new Date('2026-01-01') },
      { publishedAt: new Date('2026-12-15') },
      { publishedAt: new Date('2026-06-10') },
    ]);
    expect(sorted[0].publishedAt.toISOString()).toContain('2026-12-15');
  });

  it('selects related articles by category and shared tags', () => {
    const current = {
      slug: 'current',
      category: 'Android',
      tags: ['Security', 'Privacy'],
      publishedAt: new Date('2026-12-10'),
    };
    const all = [
      current,
      {
        slug: 'unrelated',
        category: 'Gaming & Entertainment Tech',
        tags: ['VRR'],
        publishedAt: new Date('2026-12-15'),
      },
      {
        slug: 'same-cat-and-tag',
        category: 'Android',
        tags: ['Security'],
        publishedAt: new Date('2026-12-01'),
      },
      {
        slug: 'shared-tag',
        category: 'Cybersecurity & Privacy',
        tags: ['Privacy'],
        publishedAt: new Date('2026-12-05'),
      },
    ];
    const related = selectRelatedArticles(current, all, 2);
    expect(related[0].slug).toBe('same-cat-and-tag');
    expect(related[1].slug).toBe('shared-tag');
  });

  it('formats dates deterministically in IST (Asia/Kolkata)', () => {
    expect(formatDate(new Date('2026-12-21T00:00:00Z'), 'short')).toBe('21 Dec 2026');
    expect(formatDate(new Date('2026-12-21T20:00:00Z'), 'short')).toBe('22 Dec 2026');
  });
});

describe('categories and SEO helpers', () => {
  it('defines all 12 required categories', () => {
    expect(CATEGORIES.length).toBe(12);
    expect(getCategoryBySlug('android')?.name).toBe('Android');
    expect(getCategoryByName('Windows')?.slug).toBe('windows');
    expect(slugify('AI & Open Source')).toBe('ai-open-source');
  });

  it('builds valid page titles and article JSON-LD', () => {
    expect(buildPageTitle()).toBe('ItsMadhav — Technology. Explained. Updated.');
    expect(buildPageTitle('Android Guide')).toBe('Android Guide | ItsMadhav');

    const newsSchema = buildArticleJsonLd({
      title: 'Test News',
      description: 'Test news description for schema verification.',
      url: 'https://itsmadhav.in/articles/test-news',
      author: 'Madhav',
      publishedAt: new Date('2026-12-15'),
      category: 'Technology',
      articleType: 'news',
    });
    expect(newsSchema['@type']).toBe('NewsArticle');

    const guideSchema = buildArticleJsonLd({
      title: 'Test Guide',
      description: 'Test guide description for schema verification.',
      url: 'https://itsmadhav.in/articles/test-guide',
      author: 'Madhav',
      publishedAt: new Date('2026-12-15'),
      category: 'Guides & Explainers',
      articleType: 'guide',
    });
    expect(guideSchema['@type']).toBe('Article');
  });
});
