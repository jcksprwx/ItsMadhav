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

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || '';
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';

if (!UNSPLASH_ACCESS_KEY && !PIXABAY_API_KEY) {
  console.error('Provide UNSPLASH_ACCESS_KEY and/or PIXABAY_API_KEY via environment variables.');
  process.exit(1);
}

// Tailored, clean visual search terms per category (cover query + distinct body query)
const CATEGORY_QUERIES = {
  Technology: ['modern technology workspace', 'futuristic circuit board', 'server room data center', 'minimalist desk tech'],
  'Artificial Intelligence': ['artificial intelligence abstract', 'neural network technology', 'robotics automation lab', 'digital brain code'],
  Android: ['android smartphone hand', 'modern mobile phone desk', 'smartphone screen apps', 'wireless phone charging'],
  Windows: ['windows laptop workspace', 'desktop computer monitor desk', 'clean home office pc', 'mechanical keyboard monitor'],
  Gadgets: ['modern laptop close up', 'smartphone tablet camera', 'tech gadgets flatlay', 'wireless headphones desk'],
  'Software & Applications': ['software developer screen', 'productivity laptop coffee', 'code editor monitor', 'digital workspace tablet'],
  'How-To & Tutorials': ['hands typing laptop', 'person working computer desk', 'external hard drive laptop', 'checklist notebook laptop'],
  'Guides & Explainers': ['technology learning laptop', 'digital security lock', 'modern office desk lamp', 'microchip macro photography'],
  'Cybersecurity & Privacy': ['cybersecurity code dark', 'digital padlock security', 'network firewall server', 'hacker laptop dark'],
  'Internet & Web': ['web browser laptop screen', 'fiber optic network cables', 'wifi router modern home', 'global internet connection'],
  'GitHub & Open Source': ['programming code dark screen', 'developer coding laptop', 'git terminal computer', 'software engineer desk'],
  'Gaming & Entertainment Tech': ['pc gaming setup monitor', 'rgb mechanical keyboard', 'graphics card computer', 'gaming controller desk'],
};

const usedIds = new Set();
const cache = new Map();

async function searchPool(query) {
  if (cache.has(query)) return cache.get(query);
  const results = [];

  if (UNSPLASH_ACCESS_KEY) {
    try {
      const u = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=15`;
      const res = await fetch(u, {
        headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`, 'Accept-Version': 'v1' },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        for (const p of json.results || []) {
          if (p.urls?.regular) {
            results.push({
              id: `unsplash:${p.id}`,
              url: p.urls.regular,
              caption: `Photo by ${p.user?.name || 'Unsplash contributor'} on Unsplash`,
              source: 'Unsplash',
            });
          }
        }
      } else {
        console.warn(`Unsplash HTTP ${res.status} for "${query}"`);
      }
    } catch (e) {
      console.warn(`Unsplash error for "${query}":`, e.message);
    }
  }

  if (PIXABAY_API_KEY) {
    try {
      const p = `https://pixabay.com/api/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&min_width=1000&safesearch=true&per_page=20`;
      const res = await fetch(p, {
        headers: { 'User-Agent': 'ItsMadhavBot/1.0 (+https://itsmadhav.in)' },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const json = await res.json();
        for (const h of json.hits || []) {
          const url = h.largeImageURL || h.webformatURL;
          if (url) {
            results.push({
              id: `pixabay:${h.id}`,
              url,
              caption: `Photo by ${h.user || 'Pixabay contributor'} via Pixabay`,
              source: 'Pixabay',
            });
          }
        }
      } else {
        console.warn(`Pixabay HTTP ${res.status} for "${query}"`);
      }
    } catch (e) {
      console.warn(`Pixabay error for "${query}":`, e.message);
    }
  }

  cache.set(query, results);
  return results;
}

async function pickDistinctPhoto(queries) {
  for (const q of queries) {
    const pool = await searchPool(q);
    for (const candidate of pool) {
      if (usedIds.has(candidate.id)) continue;
      try {
        const res = await fetch(candidate.url, { signal: AbortSignal.timeout(15000) });
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 5000) continue;
        usedIds.add(candidate.id);
        return { buffer: buf, caption: candidate.caption, source: candidate.source, id: candidate.id };
      } catch {
        // Try next candidate
      }
    }
  }
  return null;
}

function walkArticles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkArticles(full));
    else if (/\.(md|mdx)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

function setFrontmatterField(fm, key, value) {
  const line = `${key}: ${JSON.stringify(value)}`;
  const regex = new RegExp(`^${key}:.*$`, 'm');
  if (regex.test(fm)) {
    return fm.replace(regex, line);
  }
  return `${fm}\n${line}`;
}

function upsertBodyImage(body, bodyImgUrl, alt, caption) {
  // Remove any previously injected /images/articles/body/ image block to stay idempotent
  const cleaned = body.replace(
    /\n*!\[[^\]]*\]\(\/images\/articles\/body\/[^)]+\)\r?\n\*[^*]+\*\n*/g,
    '\n\n'
  );
  const block = `\n\n![${alt.replace(/[\[\]]/g, '')}](${bodyImgUrl})\n*${caption}*\n\n`;
  const headingIdx = cleaned.indexOf('\n## ');
  if (headingIdx > 0) {
    return (cleaned.slice(0, headingIdx) + block + cleaned.slice(headingIdx)).trim();
  }
  return (cleaned.trim() + block).trim();
}

const files = walkArticles(ARTICLES_DIR);
let updated = 0;

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) continue;

  let fm = match[1];
  const body = match[2];

  // Skip drafts and future test articles
  if (/^draft:\s*true/m.test(fm)) continue;
  if (/^publishedAt:\s*2099/m.test(fm)) continue;

  const slug = path.basename(file, path.extname(file)).toLowerCase();
  const title = (fm.match(/^title:\s*(.+)$/m)?.[1] || slug).replace(/^["']|["']$/g, '');
  const category = (fm.match(/^category:\s*(.+)$/m)?.[1] || 'Technology').replace(/^["']|["']$/g, '');

  const catQueries = CATEGORY_QUERIES[category] || CATEGORY_QUERIES.Technology;
  const coverPhoto = await pickDistinctPhoto(catQueries);
  const bodyPhoto = await pickDistinctPhoto([...catQueries].reverse());

  if (!coverPhoto && !bodyPhoto) {
    console.warn(`SKIP (no photos): ${slug}`);
    continue;
  }

  const coverOut = path.join(IMG_DIR, `${slug}.webp`);
  const thumbOut = path.join(THUMB_DIR, `${slug}.webp`);
  const bodyOut = path.join(BODY_IMG_DIR, `${slug}-ref.webp`);

  if (coverPhoto) {
    await sharp(coverPhoto.buffer)
      .resize(1200, 675, { fit: 'cover', position: 'center' })
      .webp({ quality: 84 })
      .toFile(coverOut);
    await sharp(coverPhoto.buffer)
      .resize(640, 360, { fit: 'cover', position: 'center' })
      .webp({ quality: 80 })
      .toFile(thumbOut);

    fm = setFrontmatterField(fm, 'coverImage', `/images/articles/${slug}.webp`);
    fm = setFrontmatterField(fm, 'thumbnail', `/images/articles/thumbnails/${slug}.webp`);
    fm = setFrontmatterField(fm, 'coverImageCaption', coverPhoto.caption);
  }

  let newBody = body.trim();
  if (bodyPhoto) {
    await sharp(bodyPhoto.buffer)
      .resize(1000, 562, { fit: 'cover', position: 'center' })
      .webp({ quality: 82 })
      .toFile(bodyOut);

    newBody = upsertBodyImage(
      newBody,
      `/images/articles/body/${slug}-ref.webp`,
      `${title} reference image`,
      bodyPhoto.caption
    );
  }

  const nextRaw = `---\n${fm.trim()}\n---\n\n${newBody}\n`;
  fs.writeFileSync(file, nextRaw, 'utf8');
  updated++;
  console.log(
    `OK [${updated}]: ${slug} | cover=${coverPhoto?.source || '-'} | body=${bodyPhoto?.source || '-'}`
  );
}

console.log(`\nFinished updating ${updated} published article(s) with distinct cover/thumbnail & body images.`);
