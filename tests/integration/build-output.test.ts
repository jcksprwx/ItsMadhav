import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '@/lib/categories';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const hasDist = fs.existsSync(DIST_DIR);

describe.skipIf(!hasDist)('production build output verification', () => {
  it('generates homepage, feeds, sitemap, search, and security config files', () => {
    const requiredFiles = [
      'index.html',
      'topics/index.html',
      'search/index.html',
      'category/index.html',
      'rss.xml',
      'atom.xml',
      'sitemap.xml',
      'sitemap-pages.xml',
      'sitemap-posts-2026-12.xml',
      'robots.txt',
      '_headers',
      '_redirects',
      '404.html',
      'pagefind/pagefind.js',
    ];
    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(DIST_DIR, rel)), `Expected dist/${rel} to exist`).toBe(true);
    }
  });

  it('generates all 12 dedicated category pages', () => {
    for (const cat of CATEGORIES) {
      const catFile = path.join(DIST_DIR, 'category', cat.slug, 'index.html');
      expect(fs.existsSync(catFile), `Missing category page: dist/category/${cat.slug}/index.html`).toBe(true);
    }
  });

  it('generates all legal and editorial policy pages', () => {
    const pages = [
      'about',
      'contact',
      'privacy-policy',
      'terms',
      'disclaimer',
      'editorial-policy',
      'corrections-policy',
      'copyright-policy',
    ];
    for (const page of pages) {
      expect(fs.existsSync(path.join(DIST_DIR, page, 'index.html')), `Missing ${page} page`).toBe(true);
    }
  });

  it('strictly excludes draft and future-dated articles from dist, RSS, Atom, and sitemap', () => {
    const draftPath = path.join(DIST_DIR, 'articles', 'draft-example-android-update', 'index.html');
    const futurePath = path.join(DIST_DIR, 'articles', 'future-scheduled-editorial-note', 'index.html');
    expect(fs.existsSync(draftPath), 'Draft article must NOT be built').toBe(false);
    expect(fs.existsSync(futurePath), 'Future-dated article must NOT be built').toBe(false);

    const rss = fs.readFileSync(path.join(DIST_DIR, 'rss.xml'), 'utf8');
    const atom = fs.readFileSync(path.join(DIST_DIR, 'atom.xml'), 'utf8');
    const sitemapIndex = fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
    const decPostsSitemap = fs.readFileSync(path.join(DIST_DIR, 'sitemap-posts-2026-12.xml'), 'utf8');
    expect(rss).not.toContain('draft-example-android-update');
    expect(rss).not.toContain('future-scheduled-editorial-note');
    expect(atom).not.toContain('draft-example-android-update');
    expect(atom).not.toContain('future-scheduled-editorial-note');
    expect(sitemapIndex).toContain('https://itsmadhav.in/sitemap-pages.xml');
    expect(sitemapIndex).toContain('https://itsmadhav.in/sitemap-posts-2026-12.xml');
    expect(sitemapIndex).not.toContain('2099-01');
    expect(decPostsSitemap).not.toContain('draft-example-android-update');
    expect(decPostsSitemap).not.toContain('future-scheduled-editorial-note');
    expect(decPostsSitemap).toContain('https://itsmadhav.in/articles/how-modern-os-updates-work');
  });

  it('includes valid SEO tags and JSON-LD on homepage and article pages', () => {
    const homeHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
    expect(homeHtml).toContain('application/ld+json');
    expect(homeHtml).toContain('rel="canonical"');
    expect(homeHtml).toContain('og:title');
    expect(homeHtml).toContain('ItsMadhav');

    const articleHtml = fs.readFileSync(
      path.join(DIST_DIR, 'articles', 'how-modern-os-updates-work', 'index.html'),
      'utf8'
    );
    expect(articleHtml).toContain('BreadcrumbList');
    expect(articleHtml).toContain('On this page');
    expect(articleHtml).toContain('reading-progress');
  });
});
