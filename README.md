# ItsMadhav

**Technology. Explained. Updated.**

ItsMadhav (`https://itsmadhav.in`) is a static-first, premium technology news and knowledge publication built with **Astro**, **TypeScript**, **Tailwind CSS**, **React** (minimal interactive islands), **Content Collections**, and **Pagefind** static search.

## Features

- **Premium Editorial Design**: Warm paper light theme and deep charcoal/navy dark theme with electric-blue accents, fluid typography (`clamp()`), and Newsreader / Inter / JetBrains Mono font pairing.
- **12 Dedicated Categories**: Technology, Artificial Intelligence, Android, Windows, Gadgets, Software & Applications, How-To & Tutorials, Guides & Explainers, Cybersecurity & Privacy, Internet & Web, GitHub & Open Source, and Gaming & Entertainment Tech.
- **Git-Based Publishing**: Articles live as validated Markdown/MDX files in `src/content/articles/` with strict Zod schema validation, duplicate slug detection, automatic reading time, draft exclusion, and future-date exclusion.
- **Rich Article Experience**: Reading progress bar, automatic Table of Contents with active heading highlight, Shiki dual-theme syntax highlighting, related articles, share buttons, tags, author bios, and optional Giscus discussions.
- **Fast Static Search**: Pagefind overlay (`Ctrl+K` / `⌘K`) and dedicated `/search` page with category filtering.
- **SEO & Feeds**: Canonical URLs, Open Graph, Twitter/X Cards, JSON-LD (`Organization`, `WebSite`, `Article`/`NewsArticle`, `BreadcrumbList`), XML sitemap, `robots.txt`, RSS (`/rss.xml`), and Atom (`/atom.xml`).
- **Privacy & Security**: Static-only hosting with Cloudflare `_headers` (CSP, HSTS, Referrer-Policy, X-Content-Type-Options, Permissions-Policy), `_redirects`, and zero exposed secrets.
- **Graceful Optional Integrations**: Cloudflare Web Analytics, external newsletter endpoint, Google AdSense placements (hidden when disabled), and Giscus comments.

## Tech Stack

- [Astro](https://astro.build/) + [MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [React 19](https://react.dev/) (only for `ThemeToggle` and `SearchModal` islands)
- [Pagefind](https://pagefind.app/) static search
- [Vitest](https://vitest.dev/) unit & build-output integration tests
- Hosting: GitHub + Cloudflare Pages

## Quick Start

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Validate article frontmatter and images
npm run validate:content

# Run Astro & TypeScript checks
npm run check

# Run unit tests
npm test

# Build production site + Pagefind search index
npm run build

# Preview built production site locally
npm run preview
```

## Repository Structure

```text
itsmadhav/
├── .github/workflows/ci.yml    # Automated validation, tests, and build
├── public/
│   ├── images/covers/          # Branded SVG cover graphics for all 12 categories
│   ├── images/og-default.svg   # Default Open Graph image
│   ├── logos/                  # Light & dark ItsMadhav SVG logos
│   ├── _headers                # Cloudflare Pages security & cache headers
│   ├── _redirects              # Cloudflare Pages canonical redirects
│   ├── favicon.svg
│   └── robots.txt
├── scripts/
│   ├── generate-covers.mjs     # Generates category editorial SVG covers
│   └── validate-content.mjs    # Validates frontmatter, slugs, and cover images
├── src/
│   ├── components/             # Header, Footer, Cards, SearchModal, ThemeToggle, etc.
│   ├── content/articles/       # Markdown/MDX articles organized by category
│   ├── layouts/                # Base, Article, Category, and EditorialPage layouts
│   ├── lib/                    # Site config, categories, article utils, SEO, Zod schema
│   ├── pages/                  # Routes, feeds, search, legal/editorial pages
│   ├── styles/                 # Design tokens and global editorial stylesheet
│   └── content.config.ts       # Astro Content Collections configuration
├── tests/
│   ├── unit/                   # Utility, category, SEO, and schema unit tests
│   └── integration/            # Built dist/ output verification tests
├── ARTICLE-PUBLISHING.md
├── CONTRIBUTING.md
├── DEPLOYMENT.md
├── EDITORIAL-GUIDELINES.md
└── LICENSE
```

## Documentation

- [Article Publishing Guide](ARTICLE-PUBLISHING.md)
- [Editorial Guidelines](EDITORIAL-GUIDELINES.md)
- [Deployment Guide (GitHub & Cloudflare Pages)](DEPLOYMENT.md)
- [Contributing Guide](CONTRIBUTING.md)
