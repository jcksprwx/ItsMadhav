import { describe, expect, it } from 'vitest';
import { articleFrontmatterSchema } from '@/lib/validation';

describe('articleFrontmatterSchema', () => {
  it('accepts valid article frontmatter', () => {
    const result = articleFrontmatterSchema.safeParse({
      title: 'Valid Technology Explainer Headline',
      description: 'A detailed description that satisfies the minimum length requirement.',
      category: 'Android',
      tags: ['Android', 'Privacy'],
      author: 'Madhav',
      publishedAt: '2026-12-15',
      draft: false,
    });
    expect(result.success).toBe(true);
  });

  it('rejects missing required fields', () => {
    const result = articleFrontmatterSchema.safeParse({
      title: 'Short',
      category: 'Android',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid categories', () => {
    const result = articleFrontmatterSchema.safeParse({
      title: 'Valid Technology Explainer Headline',
      description: 'A detailed description that satisfies the minimum length requirement.',
      category: 'Unknown Category',
      author: 'Madhav',
      publishedAt: '2026-12-15',
    });
    expect(result.success).toBe(false);
  });

  it('rejects malformed canonical URLs', () => {
    const result = articleFrontmatterSchema.safeParse({
      title: 'Valid Technology Explainer Headline',
      description: 'A detailed description that satisfies the minimum length requirement.',
      category: 'Windows',
      author: 'Madhav',
      publishedAt: '2026-12-15',
      canonicalURL: 'not-a-valid-url',
    });
    expect(result.success).toBe(false);
  });
});
