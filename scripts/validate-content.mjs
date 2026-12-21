import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'src', 'content', 'articles');
const PUBLIC_DIR = path.join(ROOT, 'public');

const VALID_CATEGORIES = new Set([
  'Technology',
  'Artificial Intelligence',
  'Android',
  'Windows',
  'Gadgets',
  'Software & Applications',
  'How-To & Tutorials',
  'Guides & Explainers',
  'Cybersecurity & Privacy',
  'Internet & Web',
  'GitHub & Open Source',
  'Gaming & Entertainment Tech',
]);

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function parseSimpleFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  const lines = match[1].split(/\r?\n/);
  let currentArrayKey = null;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (currentArrayKey && /^\s*-\s+/.test(line)) {
      data[currentArrayKey].push(line.replace(/^\s*-\s+/, '').trim().replace(/^["']|["']$/g, ''));
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kv) {
      const key = kv[1];
      let val = kv[2].trim();
      if (val === '') {
        data[key] = [];
        currentArrayKey = key;
      } else {
        currentArrayKey = null;
        val = val.replace(/^["']|["']$/g, '');
        if (val === 'true') data[key] = true;
        else if (val === 'false') data[key] = false;
        else data[key] = val;
      }
    }
  }
  return data;
}

const files = walk(ARTICLES_DIR);
const errors = [];
const warnings = [];
const slugs = new Map();

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const raw = fs.readFileSync(file, 'utf8');
  const fm = parseSimpleFrontmatter(raw);

  if (!fm) {
    errors.push(`${rel}: Missing or malformed YAML frontmatter.`);
    continue;
  }

  for (const field of ['title', 'description', 'category', 'author', 'publishedAt']) {
    if (!fm[field] || String(fm[field]).trim() === '') {
      errors.push(`${rel}: Missing required frontmatter field "${field}".`);
    }
  }

  if (fm.category && !VALID_CATEGORIES.has(String(fm.category))) {
    errors.push(`${rel}: Invalid category "${fm.category}".`);
  }

  if (fm.publishedAt && Number.isNaN(Date.parse(String(fm.publishedAt)))) {
    errors.push(`${rel}: Invalid publishedAt date "${fm.publishedAt}".`);
  }

  if (fm.updatedAt && Number.isNaN(Date.parse(String(fm.updatedAt)))) {
    errors.push(`${rel}: Invalid updatedAt date "${fm.updatedAt}".`);
  }

  const slug = path.basename(file, path.extname(file)).toLowerCase();
  if (slugs.has(slug)) {
    errors.push(`${rel}: Duplicate slug "${slug}" (already used by ${slugs.get(slug)}).`);
  } else {
    slugs.set(slug, rel);
  }

  if (fm.coverImage && typeof fm.coverImage === 'string' && fm.coverImage.startsWith('/')) {
    const imgPath = path.join(PUBLIC_DIR, fm.coverImage.replace(/^\//, ''));
    if (!fs.existsSync(imgPath)) {
      errors.push(`${rel}: coverImage "${fm.coverImage}" does not exist at ${path.relative(ROOT, imgPath)}.`);
    }
    if (!fm.coverImageAlt || String(fm.coverImageAlt).trim() === '') {
      warnings.push(`${rel}: coverImage is set without coverImageAlt.`);
    }
  }
}

console.log(`Validated ${files.length} article file(s).`);

if (warnings.length > 0) {
  console.warn('\nWarnings:');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('\nValidation errors:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('Content validation passed.');
