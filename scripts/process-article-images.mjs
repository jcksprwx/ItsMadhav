import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:/Users/geeta/.gemini/antigravity/brain/ba70728e-4cb4-4225-b5fd-7d6579accf53';
const SCRATCH_DIR = path.join(ARTIFACT_DIR, 'scratch');
const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'articles');
const THUMB_DIR = path.join(OUT_DIR, 'thumbnails');

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(THUMB_DIR, { recursive: true });

// 10 bespoke generated 16:9 editorial covers
const LOCAL_SOURCES = {
  'how-modern-os-updates-work': 'os_security_updates_cover_1797837796362.jpg',
  'understanding-large-language-models': 'llm_editorial_cover_1797837872363.jpg',
  'android-privacy-security-checklist': 'android_privacy_security_cover_v2_1797837829262.jpg',
  'keep-windows-11-fast-and-stable': 'windows11_minimalist_workspace_cover_1797837807435.jpg',
  'laptop-display-panel-buying-guide': 'laptop_display_guide_cover_1797837801000.jpg',
  'choosing-cross-platform-productivity-software': 'cross_platform_editorial_cover_v2_1797837818162.jpg',
  'passkeys-explained-simply': 'passkeys_editorial_cover_1797837853044.jpg',
  'spotting-phishing-and-fake-updates': 'email_security_scanner_cover_1797837801378.jpg',
  'publishing-with-git-and-markdown': 'git_markdown_publishing_cover_1797837815458.jpg',
  'frame-rate-frame-time-and-vrr': 'vrr_smooth_gameplay_cover_v2_1797837833991.jpg',
};

// 2 verified CC BY-SA 3.0 Wikimedia Commons photographs (downloaded & editorially graded)
const REMOTE_SOURCES = {
  'reliable-3-2-1-backup-strategy': {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Laptop-hard-drive-exposed.jpg/1280px-Laptop-hard-drive-exposed.jpg',
    tint: { r: 24, g: 20, b: 14 },
  },
  'how-dns-works-explained': {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Network_switches.jpg/1280px-Network_switches.jpg',
    tint: { r: 10, g: 22, b: 34 },
  },
};

async function processImage(slug, inputPath, grade = false) {
  const coverOut = path.join(OUT_DIR, `${slug}.webp`);
  const thumbOut = path.join(THUMB_DIR, `${slug}.webp`);

  let pipeline = sharp(inputPath).resize(1200, 675, { fit: 'cover', position: 'center' });
  if (grade) {
    pipeline = pipeline.modulate({ brightness: 0.92, saturation: 1.08 }).linear(1.08, -8);
  }
  await pipeline.webp({ quality: 84 }).toFile(coverOut);

  let thumbPipe = sharp(inputPath).resize(640, 360, { fit: 'cover', position: 'center' });
  if (grade) {
    thumbPipe = thumbPipe.modulate({ brightness: 0.92, saturation: 1.08 }).linear(1.08, -8);
  }
  await thumbPipe.webp({ quality: 80 }).toFile(thumbOut);

  console.log(`OK: ${slug} -> cover + thumbnail WebP`);
}

let count = 0;

for (const [slug, file] of Object.entries(LOCAL_SOURCES)) {
  const src = path.join(ARTIFACT_DIR, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing local source image for ${slug}: ${src}`);
  }
  await processImage(slug, src, false);
  count++;
}

for (const [slug, cfg] of Object.entries(REMOTE_SOURCES)) {
  const tmpPath = path.join(SCRATCH_DIR, `${slug}.jpg`);
  const res = await fetch(cfg.url, {
    headers: { 'User-Agent': 'ItsMadhavEditorial/1.0 (https://itsmadhav.in)' },
  });
  if (!res.ok) {
    throw new Error(`Failed downloading ${cfg.url}: HTTP ${res.status}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(tmpPath, buf);
  await processImage(slug, tmpPath, true);
  count++;
}

console.log(`Successfully processed ${count} article cover + thumbnail WebP pairs.`);
