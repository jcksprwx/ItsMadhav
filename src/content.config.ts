import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_NAMES } from './lib/categories';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z
      .string()
      .min(10, 'Article title must be at least 10 characters long.')
      .max(120, 'Article title should stay under 120 characters for SEO and readability.'),
    description: z
      .string()
      .min(20, 'Article description must be at least 20 characters long.')
      .max(220, 'Article description should stay under 220 characters for meta tags.'),
    category: z.enum(CATEGORY_NAMES),
    tags: z.array(z.string().min(1)).default([]),
    author: z.string().min(2, 'Author name is required.'),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    trending: z.boolean().default(false),
    breaking: z.boolean().default(false),
    draft: z.boolean().default(false),
    articleType: z.enum(['article', 'news', 'guide', 'tutorial']).default('article'),
    coverImage: z.string().optional(),
    thumbnail: z.string().optional(),
    coverImageAlt: z.string().optional(),
    coverImageCaption: z.string().optional(),
    canonicalURL: z
      .string()
      .refine(
        (val) => val === '' || /^https?:\/\/.+/.test(val),
        'canonicalURL must be empty or a valid http(s) URL.'
      )
      .optional(),
    readingTime: z.string().optional(),
  }),
});

export const collections = { articles };
