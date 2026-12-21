import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'src', 'content', 'articles');
const IMG_DIR = path.join(ROOT, 'public', 'images', 'articles');
const THUMB_DIR = path.join(IMG_DIR, 'thumbnails');
const BODY_IMG_DIR = path.join(IMG_DIR, 'body');

fs.mkdirSync(IMG_DIR, { recursive: true });
fs.mkdirSync(THUMB_DIR, { recursive: true });
fs.mkdirSync(BODY_IMG_DIR, { recursive: true });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const catFlagIdx = args.indexOf('--category');
const onlyCategory = catFlagIdx >= 0 ? (args[catFlagIdx + 1] || '').trim().toLowerCase() : '';

const CATEGORIES = [
  {
    slug: 'technology',
    name: 'Technology',
    feedUrl: 'https://news.google.com/rss/search?q=technology+news+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#2563eb',
    bg1: '#0f172a',
    bg2: '#1e3a8a',
  },
  {
    slug: 'ai',
    name: 'Artificial Intelligence',
    feedUrl: 'https://news.google.com/rss/search?q=artificial+intelligence+AI+news+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#818cf8',
    bg1: '#14122b',
    bg2: '#312e81',
  },
  {
    slug: 'android',
    name: 'Android',
    feedUrl: 'https://news.google.com/rss/search?q=Android+Google+Pixel+Samsung+Galaxy+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#34d399',
    bg1: '#062018',
    bg2: '#065f46',
  },
  {
    slug: 'windows',
    name: 'Windows',
    feedUrl: 'https://news.google.com/rss/search?q=Windows+11+Microsoft+update+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#38bdf8',
    bg1: '#081b2d',
    bg2: '#075985',
  },
  {
    slug: 'gadgets',
    name: 'Gadgets',
    feedUrl: 'https://news.google.com/rss/search?q=smartphones+laptops+gadgets+hardware+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#c4b5fd',
    bg1: '#1e102e',
    bg2: '#5b21b6',
  },
  {
    slug: 'software',
    name: 'Software & Applications',
    feedUrl: 'https://news.google.com/rss/search?q=desktop+software+apps+productivity+update+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#5eead4',
    bg1: '#072222',
    bg2: '#115e59',
  },
  {
    slug: 'how-to',
    name: 'How-To & Tutorials',
    feedUrl: 'https://news.google.com/rss/search?q=how+to+guide+tutorial+Windows+Android+tech+when:3d&hl=en-US&gl=US&ceid=US:en',
    accent: '#fbbf24',
    bg1: '#231607',
    bg2: '#92400e',
  },
  {
    slug: 'guides',
    name: 'Guides & Explainers',
    feedUrl: 'https://news.google.com/rss/search?q=technology+explained+guide+computing+when:3d&hl=en-US&gl=US&ceid=US:en',
    accent: '#93c5fd',
    bg1: '#0d1930',
    bg2: '#1d4ed8',
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity & Privacy',
    feedUrl: 'https://news.google.com/rss/search?q=cybersecurity+vulnerability+privacy+patch+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#fca5a5',
    bg1: '#260b10',
    bg2: '#991b1b',
  },
  {
    slug: 'internet',
    name: 'Internet & Web',
    feedUrl: 'https://news.google.com/rss/search?q=web+browser+Chrome+Firefox+internet+news+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#67e8f9',
    bg1: '#071d26',
    bg2: '#155e75',
  },
  {
    slug: 'github',
    name: 'GitHub & Open Source',
    feedUrl: 'https://news.google.com/rss/search?q=GitHub+open+source+software+developer+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#cbd5e1',
    bg1: '#111827',
    bg2: '#334155',
  },
  {
    slug: 'gaming',
    name: 'Gaming & Entertainment Tech',
    feedUrl: 'https://news.google.com/rss/search?q=PC+gaming+GPU+Steam+hardware+when:2d&hl=en-US&gl=US&ceid=US:en',
    accent: '#d8b4fe',
    bg1: '#1a0d2e',
    bg2: '#6b21a8',
  },
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 68)
    .replace(/-$/, '');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function yamlStr(str) {
  return JSON.stringify(String(str).replace(/\r?\n/g, ' ').trim());
}

function collectExistingTitlesAndSlugs() {
  const titles = [];
  const slugs = new Set();
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(md|mdx)$/i.test(entry.name)) {
        slugs.add(path.basename(entry.name, path.extname(entry.name)).toLowerCase());
        const raw = fs.readFileSync(full, 'utf8');
        const m = raw.match(/^title:\s*(.+)$/m);
        if (m) titles.push(m[1].replace(/^["']|["']$/g, '').trim());
      }
    }
  }
  walk(ARTICLES_DIR);
  return { titles, slugs };
}

async function fetchTrendingHeadlines(feedUrl) {
  try {
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'ItsMadhavAutoDraft/1.0 (+https://itsmadhav.in)' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [];
    const regex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    while ((match = regex.exec(xml)) !== null && items.length < 8) {
      const block = match[1];
      const titleMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/);
      const pubMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      if (titleMatch) {
        const cleanTitle = titleMatch[1]
          .replace(/&amp;/g, '&')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/\s+-\s+[^-]+$/, '')
          .trim();
        if (cleanTitle.length >= 12) {
          items.push({ title: cleanTitle, pubDate: pubMatch ? pubMatch[1].trim() : '' });
        }
      }
    }
    return items;
  } catch {
    return [];
  }
}

async function generateArticleWithGemini(category, headlines, existingTitles) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const today = new Date().toISOString().split('T')[0];

  const prompt = `You are writing an original, detailed, easy-to-understand technology article for ItsMadhav (https://itsmadhav.in), authored by Madhav.
Date: ${today}
Category: ${category.name}

Recent trending headlines in this category (use ONLY as topic inspiration — do NOT copy sentences, do NOT fabricate quotes, specs, or unverified numbers, and do NOT include ANY external URLs or links in the article body):
${headlines.map((h, i) => `${i + 1}. ${h.title}`).join('\n')}

Avoid duplicating these already-published titles:
${existingTitles.slice(-20).map((t) => `- ${t}`).join('\n')}

Write ONE thorough, well-structured, beginner-friendly article (roughly 850 to 1,150 words).
Formatting requirements:
- NO H1 heading in markdownBody (the layout renders the title).
- NO external links or source URLs anywhere in markdownBody.
- Start with a crisp, engaging 2-paragraph introduction.
- Include at least 4 clear H2 sections (##), a short comparison/summary Markdown table OR numbered steps, practical takeaways, and a brief ## Frequently Asked Questions section with 2–3 ### questions.
- Explain technical ideas simply in plain English.

Return STRICT JSON matching this exact shape:
{
  "title": "Clear, engaging title (15-95 chars)",
  "description": "Concise 1-2 sentence meta description (70-180 chars)",
  "slug": "lowercase-hyphenated-url-slug",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "articleType": "news" | "guide" | "tutorial",
  "imageQuery": "2-4 simple English words for searching a free stock photo (e.g., modern laptop desk)",
  "bodyImageAlt": "Descriptive alt text for the reference image inside the article",
  "bodyImageCaption": "Short caption describing what the image illustrates",
  "markdownBody": "Full Markdown body with headings, paragraphs, lists, table, and FAQ"
}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.55,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(90000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned empty content.');
  }
  return JSON.parse(text);
}

async function fetchStockPhotoBuffer(query) {
  // 1. Try Pexels API if key is configured
  if (PEXELS_API_KEY) {
    try {
      const pexelsUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=landscape&per_page=5`;
      const res = await fetch(pexelsUrl, {
        headers: { Authorization: PEXELS_API_KEY },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        const photo = json.photos?.[0];
        const imgUrl = photo?.src?.large2x || photo?.src?.large;
        if (imgUrl) {
          const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(15000) });
          if (imgRes.ok) {
            return {
              buffer: Buffer.from(await imgRes.arrayBuffer()),
              caption: `Photo by ${photo.photographer} via Pexels`,
            };
          }
        }
      }
    } catch {
      // Fall through to Wikimedia Commons
    }
  }

  // 2. Try Wikimedia Commons (Public Domain / CC-BY / CC-BY-SA)
  try {
    const wikiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&format=json&origin=*`;
    const res = await fetch(wikiUrl, {
      headers: { 'User-Agent': 'ItsMadhavAutoDraft/1.0 (+https://itsmadhav.in)' },
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const json = await res.json();
      const pages = Object.values(json.query?.pages || {});
      for (const page of pages) {
        const info = page.imageinfo?.[0];
        if (!info || info.width < 900 || info.width <= info.height) continue;
        if (!/image\/(jpeg|png)/i.test(info.mime || '')) continue;
        const license = info.extmetadata?.LicenseShortName?.value || '';
        if (!/(public domain|cc0|cc by)/i.test(license)) continue;
        const imgUrl = info.thumburl || info.url;
        const imgRes = await fetch(imgUrl, {
          headers: { 'User-Agent': 'ItsMadhavAutoDraft/1.0 (+https://itsmadhav.in)' },
          signal: AbortSignal.timeout(15000),
        });
        if (imgRes.ok) {
          const artist = (info.extmetadata?.Artist?.value || 'Wikimedia contributor')
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 50);
          return {
            buffer: Buffer.from(await imgRes.arrayBuffer()),
            caption: `Photo: ${artist} (${license} via Wikimedia Commons)`,
          };
        }
      }
    }
  } catch {
    // Fall through to branded fallback
  }

  return null;
}

async function generateFallbackSvgBuffer(category) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${category.bg1}"/>
        <stop offset="100%" stop-color="${category.bg2}"/>
      </linearGradient>
      <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.4" fill="#ffffff" fill-opacity="0.08"/>
      </pattern>
    </defs>
    <rect width="1200" height="675" fill="url(#bg)"/>
    <rect width="1200" height="675" fill="url(#dots)"/>
    <circle cx="900" cy="335" r="200" fill="${category.accent}" fill-opacity="0.16"/>
    <circle cx="900" cy="335" r="120" fill="none" stroke="${category.accent}" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="10 8"/>
    <rect x="82" y="102" width="68" height="6" rx="3" fill="${category.accent}"/>
    <text x="82" y="150" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="3.5" fill="${category.accent}">${escapeXml(category.name.toUpperCase())}</text>
    <text x="82" y="575" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="800" fill="#f8fafc">Its<tspan fill="${category.accent}">Madhav</tspan></text>
  </svg>`;
  return Buffer.from(svg);
}

async function saveArticleImages(slug, category, imageQuery) {
  const coverOut = path.join(IMG_DIR, `${slug}.webp`);
  const thumbOut = path.join(THUMB_DIR, `${slug}.webp`);
  const bodyOut = path.join(BODY_IMG_DIR, `${slug}-ref.webp`);

  const fetched = await fetchStockPhotoBuffer(imageQuery);
  const srcBuffer = fetched?.buffer || (await generateFallbackSvgBuffer(category));
  const caption = fetched?.caption || 'Original editorial artwork — ItsMadhav';

  await sharp(srcBuffer).resize(1200, 675, { fit: 'cover', position: 'center' }).webp({ quality: 84 }).toFile(coverOut);
  await sharp(srcBuffer).resize(640, 360, { fit: 'cover', position: 'center' }).webp({ quality: 80 }).toFile(thumbOut);
  await sharp(srcBuffer).resize(1000, 562, { fit: 'cover', position: 'center' }).webp({ quality: 82 }).toFile(bodyOut);

  return {
    coverImage: `/images/articles/${slug}.webp`,
    thumbnail: `/images/articles/thumbnails/${slug}.webp`,
    bodyImage: `/images/articles/body/${slug}-ref.webp`,
    caption,
  };
}

function injectBodyReferenceImage(markdownBody, bodyImagePath, alt, caption) {
  const figureBlock = `\n\n![${alt.replace(/[\[\]]/g, '')}](${bodyImagePath})\n*${caption}*\n`;
  const headingIdx = markdownBody.indexOf('\n## ');
  if (headingIdx > 0) {
    return markdownBody.slice(0, headingIdx) + figureBlock + markdownBody.slice(headingIdx);
  }
  return markdownBody + figureBlock;
}

function stripExternalLinks(markdown) {
  return markdown.replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1');
}

async function main() {
  if (!GEMINI_API_KEY && !dryRun) {
    console.error('Missing GEMINI_API_KEY environment variable. Add it in GitHub Repository Secrets.');
    process.exit(1);
  }

  const targets = onlyCategory
    ? CATEGORIES.filter((c) => c.slug === onlyCategory)
    : CATEGORIES;

  if (targets.length === 0) {
    console.error(`Unknown category slug "${onlyCategory}".`);
    process.exit(1);
  }

  const today = new Date().toISOString().split('T')[0];
  const { titles: existingTitles, slugs: existingSlugs } = collectExistingTitlesAndSlugs();
  const createdFiles = [];

  for (const category of targets) {
    console.log(`\n=== ${category.name} (${category.slug}) ===`);
    const headlines = await fetchTrendingHeadlines(category.feedUrl);
    if (headlines.length === 0) {
      console.warn(`No RSS headlines fetched for ${category.slug}; skipping.`);
      continue;
    }
    console.log(`Fetched ${headlines.length} trending headline(s). Top: "${headlines[0].title}"`);

    if (dryRun) continue;

    try {
      const draft = await generateArticleWithGemini(category, headlines, existingTitles);
      let slug = slugify(draft.slug || draft.title || `${category.slug}-${today}`);
      if (existingSlugs.has(slug)) {
        slug = `${slug}-${today}`.slice(0, 80);
      }
      if (existingSlugs.has(slug)) {
        console.warn(`Slug "${slug}" already exists; skipping.`);
        continue;
      }

      const imgs = await saveArticleImages(slug, category, draft.imageQuery || category.name);
      const cleanedBody = stripExternalLinks(String(draft.markdownBody || '').trim());
      const bodyWithRefImg = injectBodyReferenceImage(
        cleanedBody,
        imgs.bodyImage,
        draft.bodyImageAlt || draft.title,
        draft.bodyImageCaption || imgs.caption
      );

      const safeTitle = String(draft.title || '').slice(0, 118).trim();
      const safeDesc = String(draft.description || '').slice(0, 215).trim();
      const safeType = ['news', 'guide', 'tutorial', 'article'].includes(draft.articleType)
        ? draft.articleType
        : 'news';
      const tags = Array.isArray(draft.tags) && draft.tags.length > 0
        ? draft.tags.slice(0, 5).map((t) => String(t).trim()).filter(Boolean)
        : [category.name];

      const md = `---
title: ${yamlStr(safeTitle)}
description: ${yamlStr(safeDesc)}
category: ${yamlStr(category.name)}
tags:
${tags.map((t) => `  - ${yamlStr(t)}`).join('\n')}
author: "Madhav"
publishedAt: ${today}
featured: false
trending: false
breaking: false
draft: false
articleType: ${yamlStr(safeType)}
coverImage: ${yamlStr(imgs.coverImage)}
thumbnail: ${yamlStr(imgs.thumbnail)}
coverImageAlt: ${yamlStr(draft.bodyImageAlt || safeTitle)}
coverImageCaption: ${yamlStr(imgs.caption)}
---

${bodyWithRefImg}
`;

      const outDir = path.join(ARTICLES_DIR, category.slug);
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, `${slug}.md`);
      fs.writeFileSync(outPath, md, 'utf8');

      existingSlugs.add(slug);
      existingTitles.push(safeTitle);
      createdFiles.push(path.relative(ROOT, outPath).replace(/\\/g, '/'));
      console.log(`Created: ${path.relative(ROOT, outPath)}`);

      // Brief pause between Gemini calls to stay friendly to rate limits
      await new Promise((r) => setTimeout(r, 2000));
    } catch (err) {
      console.error(`Failed for ${category.slug}:`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nDone. Created ${createdFiles.length} draft article(s).`);
  if (!dryRun && createdFiles.length === 0) {
    console.error('No articles were created.');
    process.exit(1);
  }
}

main();
