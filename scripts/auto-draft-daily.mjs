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
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '';
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || '';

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
    feedUrl: 'https://news.google.com/rss/search?q=how+to+guide+Windows+OR+Android+tips+when:7d&hl=en-US&gl=US&ceid=US:en',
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

function parseSimpleFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data = {};
  let currentArrayKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (currentArrayKey && /^\s*-\s+/.test(line)) {
      data[currentArrayKey].push(line.replace(/^\s*-\s+/, '').trim().replace(/^["']|["']$/g, ''));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kv) {
      const key = kv[1];
      const val = kv[2].trim();
      if (val === '') {
        data[key] = [];
        currentArrayKey = key;
      } else {
        currentArrayKey = null;
        const clean = val.replace(/^["']|["']$/g, '');
        if (clean === 'true') data[key] = true;
        else if (clean === 'false') data[key] = false;
        else data[key] = clean;
      }
    }
  }
  return { data, body: match[2].trim() };
}

function tokenizeTitle(str) {
  const stop = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'your', 'about', 'what', 'when', 'how', 'why', 'are', 'new', 'more', 'all', 'year', 'guide']);
  return new Set(
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stop.has(w))
      .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w))
  );
}

function isNearDuplicateTitle(candidateTitle, existingTitles, threshold = 0.5) {
  const candTokens = tokenizeTitle(candidateTitle);
  if (candTokens.size === 0) return null;
  for (const existing of existingTitles) {
    const exTokens = tokenizeTitle(existing);
    if (exTokens.size === 0) continue;
    let overlap = 0;
    for (const t of candTokens) if (exTokens.has(t)) overlap++;
    const union = new Set([...candTokens, ...exTokens]).size;
    const minSize = Math.min(candTokens.size, exTokens.size);
    if (
      (union > 0 && overlap / union >= threshold) ||
      (minSize >= 3 && overlap / minSize >= 0.72)
    ) {
      return existing;
    }
  }
  return null;
}

function findOverlappingSlug(candidateSlug, existingSlugs) {
  for (const ex of existingSlugs) {
    if (ex === candidateSlug) return ex;
    const shorter = Math.min(ex.length, candidateSlug.length);
    if (shorter >= 18 && (candidateSlug.startsWith(`${ex}-`) || ex.startsWith(`${candidateSlug}-`))) {
      return ex;
    }
  }
  return null;
}

function collectExistingArticles() {
  const articles = [];
  const slugs = new Set();
  const bySlug = new Map();
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(md|mdx)$/i.test(entry.name)) {
        const slug = path.basename(entry.name, path.extname(entry.name)).toLowerCase();
        const raw = fs.readFileSync(full, 'utf8');
        const { data, body } = parseSimpleFrontmatter(raw);
        if (data.draft === true) continue;
        const info = {
          slug,
          filePath: full,
          title: String(data.title || slug),
          description: String(data.description || ''),
          category: String(data.category || ''),
          tags: Array.isArray(data.tags) ? data.tags : [],
          data,
          body,
        };
        slugs.add(slug);
        bySlug.set(slug, info);
        articles.push(info);
      }
    }
  }
  walk(ARTICLES_DIR);
  return { articles, slugs, bySlug, titles: articles.map((a) => a.title) };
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
    while ((match = regex.exec(xml)) !== null && items.length < 18) {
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

function getIstIsoTimestamp(date = new Date()) {
  const istMs = date.getTime() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().replace(/\.\d{3}Z$/, '+05:30');
}

function getIstDate(date = new Date()) {
  return getIstIsoTimestamp(date).split('T')[0];
}

async function generateArticleWithGemini(category, headlines, existingInCategory, allExistingTitles, excludedTopics = []) {
  const today = getIstDate();

  const existingSummary = existingInCategory
    .map((a) => `- slug: "${a.slug}" | title: "${a.title}" | summary: "${a.description}"`)
    .join('\n');

  const excludedBlock =
    excludedTopics.length > 0
      ? `\nREJECTED / DUPLICATE TOPICS (DO NOT write about any of these — pick a completely different headline from the list above):\n${excludedTopics.map((t) => `- ${t}`).join('\n')}\n`
      : '';

  const prompt = `You are the editor for ItsMadhav (https://itsmadhav.in), authored by Madhav.
Date: ${today}
Category: ${category.name}

Recent trending headlines in this category (use ONLY as topic inspiration — do NOT copy sentences, do NOT fabricate quotes, specs, or unverified numbers, and do NOT include ANY external URLs or links in the article body):
${headlines.map((h, i) => `${i + 1}. ${h.title}`).join('\n')}
${excludedBlock}
Existing published articles in "${category.name}":
${existingSummary || '(none yet)'}

Other recent titles across the site (never duplicate these either):
${allExistingTitles.slice(-25).map((t) => `- ${t}`).join('\n')}

CRITICAL DEDUPLICATION RULES:
1. Choose "action": "create" for a genuinely NEW trending headline that is NOT already covered above. If the top headline is already covered, move down the list and pick a DIFFERENT trending headline to write about!
2. Choose "action": "update" ONLY if a trending headline clearly adds major NEW facts/developments to an existing article in "${category.name}". Set "targetSlug" to that exact existing slug and return the refreshed, expanded full Markdown body.
3. Avoid returning "skip" unless literally EVERY headline in the list is already thoroughly covered with zero fresh angles.

When action is "create" or "update":
- Write a thorough, easy-to-understand article (roughly 850 to 1,150 words).
- NO H1 heading in markdownBody (layout renders title).
- NO external links or source URLs anywhere in markdownBody.
- Clear ## H2 sections, a helpful comparison/summary table or numbered steps, practical takeaways, and a brief ## Frequently Asked Questions section with 2–3 ### questions.

Return STRICT JSON matching this exact shape:
{
  "action": "create" | "update" | "skip",
  "targetSlug": "existing-slug-when-updating-else-empty-string",
  "reason": "Short 1-sentence reason for create/update/skip",
  "title": "Clear, engaging title (15-95 chars)",
  "description": "Concise 1-2 sentence meta description (70-180 chars)",
  "slug": "lowercase-hyphenated-url-slug",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "articleType": "news" | "guide" | "tutorial",
  "imageQuery": "2-4 simple English words for searching a free stock photo",
  "bodyImageAlt": "Descriptive alt text for the reference image inside the article",
  "bodyImageCaption": "Short caption describing what the image illustrates",
  "markdownBody": "Full Markdown body"
}`;

  const fallbackModels = [
    GEMINI_MODEL,
    'gemini-3.5-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
  ].filter((m, i, arr) => m && arr.indexOf(m) === i);

  let res = null;
  let lastErrText = '';
  const backoffMs = [5000, 10000, 20000, 30000];

  outer: for (const model of fallbackModels) {
    const modelEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
    const maxAttempts = model === GEMINI_MODEL ? 5 : 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        res = await fetch(modelEndpoint, {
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

        if (res.ok) {
          if (attempt > 1 || model !== GEMINI_MODEL) {
            console.log(`  Gemini succeeded with model "${model}" on attempt ${attempt}.`);
          }
          break outer;
        }

        lastErrText = await res.text();
        const isRetryable = res.status === 503 || res.status === 429 || res.status === 500 || res.status === 504;
        const isMissingModel = res.status === 404;

        if (isMissingModel) {
          console.warn(`  Model "${model}" unavailable (HTTP 404); trying next fallback model...`);
          break;
        }

        if (isRetryable && attempt < maxAttempts) {
          const wait = backoffMs[Math.min(attempt - 1, backoffMs.length - 1)];
          console.warn(`  Gemini HTTP ${res.status} on "${model}" (attempt ${attempt}/${maxAttempts}). Retrying in ${wait / 1000}s...`);
          await new Promise((r) => setTimeout(r, wait));
          continue;
        }

        if (isRetryable) {
          console.warn(`  Model "${model}" still returning HTTP ${res.status}; trying next fallback model...`);
          break;
        }

        // Non-retryable error (e.g., invalid key 401/403 or bad request 400)
        throw new Error(`Gemini API HTTP ${res.status}: ${lastErrText.slice(0, 300)}`);
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('Gemini API HTTP ')) throw err;
        lastErrText = err instanceof Error ? err.message : String(err);
        if (attempt < maxAttempts) {
          const wait = backoffMs[Math.min(attempt - 1, backoffMs.length - 1)];
          console.warn(`  Network/timeout error on "${model}" (attempt ${attempt}/${maxAttempts}): ${lastErrText}. Retrying in ${wait / 1000}s...`);
          await new Promise((r) => setTimeout(r, wait));
        }
      }
    }
  }

  if (!res || !res.ok) {
    throw new Error(`Gemini API unavailable across all fallback models: ${lastErrText.slice(0, 300)}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned empty content.');
  }
  const cleaned = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Strip unescaped ASCII control characters that occasionally appear inside long markdownBody strings
    const sanitized = cleaned.replace(/[\u0000-\u001F\u007F]/g, (ch) =>
      ch === '\n' || ch === '\r' || ch === '\t' ? ' ' : ''
    );
    return JSON.parse(sanitized);
  }
}

async function fetchStockPhotoBuffer(query, categoryName, excludeIds = new Set()) {
  const queries = [
    query,
    query.split(/\s+/).slice(0, 2).join(' '),
    categoryName.split(/[&,]/)[0].trim(),
  ].filter((q, i, arr) => q && q.length >= 3 && arr.indexOf(q) === i);

  // 0a. Try Unsplash API if access key is configured (editorial-grade landscape photography)
  if (UNSPLASH_ACCESS_KEY) {
    for (const q of queries) {
      try {
        const uUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&orientation=landscape&per_page=30`;
        const res = await fetch(uUrl, {
          headers: {
            Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
            'Accept-Version': 'v1',
          },
          signal: AbortSignal.timeout(12000),
        });
        if (res.ok) {
          const json = await res.json();
          for (const photo of json.results || []) {
            const photoId = `unsplash:${photo.id}`;
            if (excludeIds.has(photoId)) continue;
            const imgUrl = photo?.urls?.regular || photo?.urls?.full;
            if (!imgUrl) continue;
            const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(15000) });
            if (imgRes.ok) {
              excludeIds.add(photoId);
              console.log(`  Image source: Unsplash ("${q}") [${photoId}]`);
              return {
                buffer: Buffer.from(await imgRes.arrayBuffer()),
                caption: `Photo by ${photo.user?.name || 'Unsplash contributor'} on Unsplash`,
              };
            }
          }
        } else {
          console.warn(`  Unsplash HTTP ${res.status} for "${q}"`);
        }
      } catch (e) {
        console.warn(`  Unsplash lookup failed for "${q}":`, e.message);
      }
    }
  }

  // 0b. Try Pixabay API if key is configured (crisp, non-copyrighted stock photos)
  if (PIXABAY_API_KEY) {
    for (const q of queries) {
      try {
        const pbUrl = `https://pixabay.com/api/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${encodeURIComponent(q)}&image_type=photo&orientation=horizontal&min_width=1000&safesearch=true&per_page=30`;
        const res = await fetch(pbUrl, {
          headers: { 'User-Agent': 'ItsMadhavBot/1.0 (+https://itsmadhav.in)' },
          signal: AbortSignal.timeout(12000),
        });
        if (res.ok) {
          const json = await res.json();
          for (const hit of json.hits || []) {
            const photoId = `pixabay:${hit.id}`;
            if (excludeIds.has(photoId)) continue;
            const imgUrl = hit?.largeImageURL || hit?.webformatURL;
            if (!imgUrl) continue;
            const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(15000) });
            if (imgRes.ok) {
              excludeIds.add(photoId);
              console.log(`  Image source: Pixabay ("${q}") [${photoId}]`);
              return {
                buffer: Buffer.from(await imgRes.arrayBuffer()),
                caption: `Photo by ${hit.user || 'contributor'} via Pixabay`,
              };
            }
          }
        } else {
          console.warn(`  Pixabay HTTP ${res.status} for "${q}"`);
        }
      } catch (e) {
        console.warn(`  Pixabay lookup failed for "${q}":`, e.message);
      }
    }
  }

  // 1. Try Pexels API if key is configured
  if (PEXELS_API_KEY) {
    for (const q of queries) {
      try {
        const pexelsUrl = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=landscape&per_page=20`;
        const res = await fetch(pexelsUrl, {
          headers: { Authorization: PEXELS_API_KEY },
          signal: AbortSignal.timeout(12000),
        });
        if (res.ok) {
          const json = await res.json();
          for (const photo of json.photos || []) {
            const photoId = `pexels:${photo.id}`;
            if (excludeIds.has(photoId)) continue;
            const imgUrl = photo?.src?.large2x || photo?.src?.large;
            if (!imgUrl) continue;
            const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(15000) });
            if (imgRes.ok) {
              excludeIds.add(photoId);
              console.log(`  Image source: Pexels ("${q}") [${photoId}]`);
              return {
                buffer: Buffer.from(await imgRes.arrayBuffer()),
                caption: `Photo by ${photo.photographer} via Pexels`,
              };
            }
          }
        }
      } catch (e) {
        console.warn(`  Pexels lookup failed for "${q}":`, e.message);
      }
    }
  }

  // 2. Try Openverse API (free, no key — searches Wikimedia, Flickr CC, etc. with license filtering)
  for (const q of queries) {
    try {
      const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license_type=commercial,modification&size=large&aspect_ratio=wide&page_size=20`;
      const res = await fetch(ovUrl, {
        headers: { 'User-Agent': 'ItsMadhavBot/1.0 (https://itsmadhav.in; admin@itsmadhav.in)' },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        for (const item of json.results || []) {
          const photoId = `openverse:${item.id || item.url}`;
          if (excludeIds.has(photoId)) continue;
          if (!item.url || (item.width && item.width < 800)) continue;
          try {
            const imgRes = await fetch(item.url, {
              headers: { 'User-Agent': 'ItsMadhavBot/1.0 (https://itsmadhav.in; admin@itsmadhav.in)' },
              signal: AbortSignal.timeout(12000),
            });
            const ct = imgRes.headers.get('content-type') || '';
            if (imgRes.ok && /image\/(jpeg|png|webp)/i.test(ct)) {
              excludeIds.add(photoId);
              const creator = (item.creator || 'Openverse contributor').slice(0, 50);
              const license = (item.license || 'CC').toUpperCase();
              console.log(`  Image source: Openverse/${item.source || 'cc'} ("${q}")`);
              return {
                buffer: Buffer.from(await imgRes.arrayBuffer()),
                caption: `Photo: ${creator} (${license} via ${item.source || 'Openverse'})`,
              };
            }
          } catch {
            // Try next candidate
          }
        }
      } else {
        console.warn(`  Openverse HTTP ${res.status} for "${q}"`);
      }
    } catch (e) {
      console.warn(`  Openverse lookup failed for "${q}":`, e.message);
    }
  }

  // 3. Try Wikimedia Commons API directly
  for (const q of queries) {
    try {
      const wikiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&format=json&origin=*`;
      const res = await fetch(wikiUrl, {
        headers: { 'User-Agent': 'ItsMadhavBot/1.0 (https://itsmadhav.in; admin@itsmadhav.in)' },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        const pages = Object.values(json.query?.pages || {});
        for (const page of pages) {
          const photoId = `wikimedia:${page.pageid || page.title}`;
          if (excludeIds.has(photoId)) continue;
          const info = page.imageinfo?.[0];
          if (!info || info.width < 800 || info.width <= info.height) continue;
          if (!/image\/(jpeg|png)/i.test(info.mime || '')) continue;
          const license = info.extmetadata?.LicenseShortName?.value || '';
          if (!/(public domain|cc0|cc by)/i.test(license)) continue;
          const imgUrl = info.thumburl || info.url;
          const imgRes = await fetch(imgUrl, {
            headers: { 'User-Agent': 'ItsMadhavBot/1.0 (https://itsmadhav.in; admin@itsmadhav.in)' },
            signal: AbortSignal.timeout(15000),
          });
          if (imgRes.ok) {
            excludeIds.add(photoId);
            const artist = (info.extmetadata?.Artist?.value || 'Wikimedia contributor')
              .replace(/<[^>]+>/g, '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 50);
            console.log(`  Image source: Wikimedia Commons ("${q}")`);
            return {
              buffer: Buffer.from(await imgRes.arrayBuffer()),
              caption: `Photo: ${artist} (${license} via Wikimedia Commons)`,
            };
          }
        }
      } else {
        console.warn(`  Wikimedia HTTP ${res.status} for "${q}"`);
      }
    } catch (e) {
      console.warn(`  Wikimedia lookup failed for "${q}":`, e.message);
    }
  }

  console.warn(`  No stock/wiki image found for "${query}"; using branded artwork fallback.`);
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

const USED_PHOTOS_FILE = path.join(ROOT, 'scripts', 'used-photo-ids.json');

function loadUsedPhotoIds() {
  try {
    if (fs.existsSync(USED_PHOTOS_FILE)) {
      const arr = JSON.parse(fs.readFileSync(USED_PHOTOS_FILE, 'utf8'));
      if (Array.isArray(arr)) return new Set(arr.map(String));
    }
  } catch (e) {
    console.warn('Could not load used-photo-ids.json:', e.message);
  }
  return new Set();
}

function saveUsedPhotoIds(ids) {
  try {
    // Cap at the 2,000 most recent photo IDs so the JSON file stays tiny
    const list = Array.from(ids).slice(-2000);
    fs.writeFileSync(USED_PHOTOS_FILE, JSON.stringify(list, null, 2) + '\n', 'utf8');
  } catch (e) {
    console.warn('Could not save used-photo-ids.json:', e.message);
  }
}

const usedPhotoIds = loadUsedPhotoIds();
console.log(`Loaded ${usedPhotoIds.size} previously used photo ID(s).`);

async function saveArticleImages(slug, category, imageQuery) {
  const coverOut = path.join(IMG_DIR, `${slug}.webp`);
  const thumbOut = path.join(THUMB_DIR, `${slug}.webp`);
  const bodyOut = path.join(BODY_IMG_DIR, `${slug}-ref.webp`);

  // Fetch two distinct non-copyrighted photos (never reused across runs)
  const coverFetched = await fetchStockPhotoBuffer(imageQuery, category.name, usedPhotoIds);
  const bodyQuery = `${imageQuery} ${category.name.split(/[&,]/)[0].trim()}`.trim();
  const bodyFetched = await fetchStockPhotoBuffer(bodyQuery, category.name, usedPhotoIds);
  saveUsedPhotoIds(usedPhotoIds);

  const fallbackBuf = await generateFallbackSvgBuffer(category);
  const coverSrc = coverFetched?.buffer || fallbackBuf;
  const bodySrc = bodyFetched?.buffer || coverSrc;
  const coverCaption = coverFetched?.caption || 'Original editorial artwork — ItsMadhav';
  const bodyCaption = bodyFetched?.caption || coverCaption;

  await sharp(coverSrc).resize(1200, 675, { fit: 'cover', position: 'center' }).webp({ quality: 84 }).toFile(coverOut);
  await sharp(coverSrc).resize(640, 360, { fit: 'cover', position: 'center' }).webp({ quality: 80 }).toFile(thumbOut);
  await sharp(bodySrc).resize(1000, 562, { fit: 'cover', position: 'center' }).webp({ quality: 82 }).toFile(bodyOut);

  return {
    coverImage: `/images/articles/${slug}.webp`,
    thumbnail: `/images/articles/thumbnails/${slug}.webp`,
    bodyImage: `/images/articles/body/${slug}-ref.webp`,
    caption: coverCaption,
    bodyCaption,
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

function normalizeMarkdownTables(markdown) {
  // Split collapsed single-line Markdown tables and strip stray trailing chars on separator rows & headings
  return markdown
    .replace(/\|\s+\|(?=\s*(?::?-{2,}:?|\S))/g, '|\n|')
    .replace(/^(\s*\|(?:[\s:]*-+[\s:]*\|)+)[^\r\n|]+$/gm, '$1')
    .replace(/^(\s*\|[^\n]*)\s+(##+\s+)/gm, '$1\n\n$2')
    .replace(/^(#{2,6}\s+[^\r\n]+\?)-\s*$/gm, '$1');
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

  const today = getIstDate();
  const { articles: existingArticles, slugs: existingSlugs, bySlug, titles: existingTitles } = collectExistingArticles();
  const createdFiles = [];
  const updatedFiles = [];
  const skippedCategories = [];

  for (const category of targets) {
    console.log(`\n=== ${category.name} (${category.slug}) ===`);
    const headlines = await fetchTrendingHeadlines(category.feedUrl);
    if (headlines.length === 0) {
      console.warn(`No RSS headlines fetched for ${category.slug}; skipping.`);
      skippedCategories.push(`${category.slug} (no RSS headlines)`);
      continue;
    }
    console.log(`Fetched ${headlines.length} trending headline(s). Top: "${headlines[0].title}"`);

    if (dryRun) continue;

    try {
      const existingInCategory = existingArticles.filter(
        (a) => a.category.toLowerCase() === category.name.toLowerCase()
      );

      // Put fresh (non-matching) trending headlines first so Gemini picks a new topic right away
      let candidateHeadlines = headlines.filter((h) => !isNearDuplicateTitle(h.title, existingTitles));
      if (candidateHeadlines.length === 0) candidateHeadlines = [...headlines];

      const excludedTopics = [];
      const MAX_TOPIC_ATTEMPTS = 4;
      let publishedForCategory = false;

      for (let attempt = 1; attempt <= MAX_TOPIC_ATTEMPTS; attempt++) {
        if (candidateHeadlines.length === 0) break;

        const batch = candidateHeadlines.slice(0, 10);
        const draft = await generateArticleWithGemini(
          category,
          batch,
          existingInCategory,
          existingTitles,
          excludedTopics
        );
        const action = String(draft.action || 'create').toLowerCase();
        console.log(`Decision (attempt ${attempt}/${MAX_TOPIC_ATTEMPTS}): ${action.toUpperCase()} — ${draft.reason || ''}`);

        if (action === 'skip') {
          const usedTop = batch[0]?.title;
          if (usedTop) excludedTopics.push(usedTop);
          candidateHeadlines = candidateHeadlines.slice(1);
          console.log('  Retrying with remaining trending headlines...');
          continue;
        }

        if (action === 'update' && draft.targetSlug && bySlug.has(String(draft.targetSlug).toLowerCase())) {
          const targetSlug = String(draft.targetSlug).toLowerCase();
          const existing = bySlug.get(targetSlug);
          const origData = existing.data;

          const cleanedBody = normalizeMarkdownTables(stripExternalLinks(String(draft.markdownBody || '').trim()));
          const safeTitle = String(draft.title || existing.title).slice(0, 118).trim();
          const safeDesc = String(draft.description || existing.description).slice(0, 215).trim();
          const safeType = ['news', 'guide', 'tutorial', 'article'].includes(draft.articleType)
            ? draft.articleType
            : origData.articleType || 'guide';
          const mergedTags = Array.from(
            new Set([
              ...(Array.isArray(origData.tags) ? origData.tags : []),
              ...(Array.isArray(draft.tags) ? draft.tags.map((t) => String(t).trim()).filter(Boolean) : []),
            ])
          ).slice(0, 6);

          // Preserve existing cover/thumbnail & publishedAt so URLs and metadata stay stable
          const nowIso = getIstIsoTimestamp();
          const updatedMd = `---
title: ${yamlStr(safeTitle)}
description: ${yamlStr(safeDesc)}
category: ${yamlStr(origData.category || category.name)}
tags:
${mergedTags.map((t) => `  - ${yamlStr(t)}`).join('\n')}
author: ${yamlStr(origData.author || 'Madhav')}
publishedAt: ${origData.publishedAt || nowIso}
updatedAt: ${nowIso}
featured: ${origData.featured === true}
trending: ${origData.trending === true}
breaking: ${origData.breaking === true}
draft: false
articleType: ${yamlStr(safeType)}
coverImage: ${yamlStr(origData.coverImage || `/images/articles/${targetSlug}.webp`)}
${origData.thumbnail ? `thumbnail: ${yamlStr(origData.thumbnail)}\n` : ''}coverImageAlt: ${yamlStr(origData.coverImageAlt || safeTitle)}
coverImageCaption: ${yamlStr(origData.coverImageCaption || 'Original editorial artwork — ItsMadhav')}
---

${cleanedBody}
`;

          fs.writeFileSync(existing.filePath, updatedMd, 'utf8');
          updatedFiles.push(path.relative(ROOT, existing.filePath).replace(/\\/g, '/'));
          console.log(`Updated existing: ${path.relative(ROOT, existing.filePath)}`);
          publishedForCategory = true;
          await new Promise((r) => setTimeout(r, 2000));
          break;
        }

        // action === 'create' — guard against duplicate slugs and near-duplicate titles
        const safeTitle = String(draft.title || '').slice(0, 118).trim();
        const nearDup = isNearDuplicateTitle(safeTitle, existingTitles);
        if (nearDup) {
          console.warn(`  Near-duplicate "${safeTitle}" matches "${nearDup}" — trying another trending topic...`);
          excludedTopics.push(safeTitle);
          candidateHeadlines = candidateHeadlines.filter((h) => !isNearDuplicateTitle(h.title, [safeTitle, nearDup]));
          continue;
        }

        const slug = slugify(draft.slug || safeTitle || `${category.slug}-${today}`);
        const overlapSlug = findOverlappingSlug(slug, existingSlugs);
        if (overlapSlug) {
          console.warn(`  Overlapping slug "${slug}" matches "${overlapSlug}" — trying another trending topic...`);
          excludedTopics.push(safeTitle || slug);
          candidateHeadlines = candidateHeadlines.filter((h) => !isNearDuplicateTitle(h.title, [safeTitle]));
          continue;
        }

        const imgs = await saveArticleImages(slug, category, draft.imageQuery || category.name);
        const cleanedBody = normalizeMarkdownTables(stripExternalLinks(String(draft.markdownBody || '').trim()));
        const bodyWithRefImg = injectBodyReferenceImage(
          cleanedBody,
          imgs.bodyImage,
          draft.bodyImageAlt || safeTitle,
          imgs.bodyCaption
        );

        const safeDesc = String(draft.description || '').slice(0, 215).trim();
        const safeType = ['news', 'guide', 'tutorial', 'article'].includes(draft.articleType)
          ? draft.articleType
          : 'news';
        const tags = Array.isArray(draft.tags) && draft.tags.length > 0
          ? draft.tags.slice(0, 5).map((t) => String(t).trim()).filter(Boolean)
          : [category.name];

        const nowIso = getIstIsoTimestamp();
        const md = `---
title: ${yamlStr(safeTitle)}
description: ${yamlStr(safeDesc)}
category: ${yamlStr(category.name)}
tags:
${tags.map((t) => `  - ${yamlStr(t)}`).join('\n')}
author: "Madhav"
publishedAt: ${nowIso}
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
        publishedForCategory = true;

        // Brief pause between Gemini calls to stay friendly to rate limits
        await new Promise((r) => setTimeout(r, 2000));
        break;
      }

      if (!publishedForCategory) {
        console.warn(`Exhausted ${MAX_TOPIC_ATTEMPTS} topic attempt(s) for ${category.slug}; skipping.`);
        skippedCategories.push(`${category.slug} (no unique trending topic after ${MAX_TOPIC_ATTEMPTS} attempts)`);
      }
    } catch (err) {
      console.error(`Failed for ${category.slug}:`, err instanceof Error ? err.message : err);
    }
  }

  console.log(`\nDone. Created: ${createdFiles.length}, Updated: ${updatedFiles.length}, Skipped: ${skippedCategories.length}`);
  if (!dryRun && createdFiles.length === 0 && updatedFiles.length === 0) {
    console.log('No new articles or updates were needed today.');
  }
}

main();
