# Article Publishing Guide

ItsMadhav uses a **manual, Git-based publishing workflow**. There is no database or admin panel—every article is a validated Markdown (`.md`) or MDX (`.mdx`) file committed to GitHub.

## 1. Create an Article

Place your file inside the matching category folder under `src/content/articles/`:

```text
src/content/articles/
├── ai/
├── android/
├── cybersecurity/
├── gadgets/
├── gaming/
├── github/
├── guides/
├── how-to/
├── internet/
├── software/
├── technology/
└── windows/
```

The filename (without `.md`/`.mdx`) becomes the permanent URL slug:

`src/content/articles/android/my-android-guide.md` → `https://itsmadhav.in/articles/my-android-guide`

Use lowercase letters, numbers, and hyphens only. Duplicate slugs across folders are rejected automatically.

## 2. Add Frontmatter Metadata

Every article starts with YAML frontmatter validated by Zod (`src/lib/validation.ts`):

```yaml
---
title: "Clear, Accurate Article Headline"
description: "A concise 1–2 sentence summary between 20 and 220 characters."
category: "Android"
tags:
  - Android
  - Security
author: "ItsMadhav Editorial Team"
publishedAt: 2026-12-21
updatedAt: 2026-12-21
featured: false
trending: false
breaking: false
draft: true
articleType: "guide"
coverImage: "/images/covers/android.svg"
coverImageAlt: "Descriptive alt text for screen readers"
coverImageCaption: "Illustration: ItsMadhav Editorial Graphics"
canonicalURL: ""
---
```

### Required Fields
- `title` (10–120 chars)
- `description` (20–220 chars)
- `category` (must match one of the 12 defined category names exactly)
- `author`
- `publishedAt` (`YYYY-MM-DD`)

### Optional Fields
- `updatedAt` — displayed when newer than `publishedAt`
- `tags` — array of strings
- `featured` — displays article in homepage hero / Editor's Picks
- `trending` — manually curates article into Trending Reading sidebar
- `breaking` — displays article in the dismissible top bulletin strip
- `draft` — when `true`, completely excluded from builds, RSS, Atom, sitemap, and search
- `articleType` — `"article"`, `"news"`, `"guide"`, or `"tutorial"` (only `"news"` emits `NewsArticle` JSON-LD)
- `coverImage`, `coverImageAlt`, `coverImageCaption`
- `canonicalURL` — only set if republishing with an external canonical source
- `readingTime` — optional manual override (otherwise calculated automatically)

## 3. Add Images

Place article images under `public/images/` (prefer WebP/AVIF for photos or optimized SVGs for diagrams). Reference them with root-relative paths like `/images/my-photo.webp` and always include descriptive `coverImageAlt` text.

## 4. Preview Locally

```bash
npm run dev
```

Open `http://localhost:4321` to inspect desktop and mobile layouts, dark/light themes, and the table of contents.

## 5. Validate Content

Before committing:

```bash
npm run validate:content
npm run check
npm test
npm run build
```

This verifies required fields, valid category names, unique slugs, image existence, and production build integrity.

## 6. Publish via GitHub

1. Flip `draft: false` in the frontmatter.
2. Confirm `publishedAt` is today's date or earlier (future-dated articles will not publish prematurely).
3. Commit and push to `main` (or open a Pull Request for review).
4. GitHub Actions validates the build, and Cloudflare Pages deploys automatically.

## 7. Correct an Article

Edit the Markdown file, update `updatedAt` to the current date, add a brief correction note if the change is factual/material, and commit the fix.

## 8. Unpublish or Archive

Set `draft: true` and push to `main` to remove an article from the live site, feeds, sitemap, and search index while keeping its full history in Git.
