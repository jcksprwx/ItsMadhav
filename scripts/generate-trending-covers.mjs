import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'articles');
const THUMB_DIR = path.join(OUT_DIR, 'thumbnails');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(THUMB_DIR, { recursive: true });

const items = [
  { slug: 'desktop-ai-agents-and-post-quantum-shift', tag: 'TECHNOLOGY', c1: '#0f172a', c2: '#1e3a8a', accent: '#60a5fa', shape: 'rings' },
  { slug: 'agentic-ai-persistent-workflows-and-security', tag: 'ARTIFICIAL INTELLIGENCE', c1: '#14122b', c2: '#312e81', accent: '#a5b4fc', shape: 'nodes' },
  { slug: 'december-2026-android-feature-drop-highlights', tag: 'ANDROID', c1: '#062018', c2: '#065f46', accent: '#34d399', shape: 'pills' },
  { slug: 'windows-11-legacy-bios-phaseout-and-december-fixes', tag: 'WINDOWS', c1: '#081b2d', c2: '#075985', accent: '#38bdf8', shape: 'grid' },
  { slug: 'rising-memory-costs-and-2026-hardware-trends', tag: 'GADGETS', c1: '#1e102e', c2: '#5b21b6', accent: '#c4b5fd', shape: 'chips' },
  { slug: 'microsoft-todo-planner-shift-and-modern-task-apps', tag: 'SOFTWARE', c1: '#072222', c2: '#115e59', accent: '#5eead4', shape: 'cards' },
  { slug: 'how-to-run-background-ai-workflows-safely', tag: 'HOW-TO', c1: '#231607', c2: '#92400e', accent: '#fbbf24', shape: 'steps' },
  { slug: 'post-quantum-cryptography-guide-explained', tag: 'GUIDES', c1: '#0d1930', c2: '#1d4ed8', accent: '#93c5fd', shape: 'lattice' },
  { slug: 'december-2026-critical-patches-and-ai-speed-attacks', tag: 'CYBERSECURITY', c1: '#260b10', c2: '#991b1b', accent: '#fca5a5', shape: 'shield' },
  { slug: 'chrome-159-security-update-and-arc-sunset', tag: 'INTERNET &amp; WEB', c1: '#071d26', c2: '#155e75', accent: '#67e8f9', shape: 'waves' },
  { slug: 'trending-open-source-agent-tools-rust-utilities', tag: 'OPEN SOURCE', c1: '#111827', c2: '#334155', accent: '#cbd5e1', shape: 'branches' },
  { slug: 'integrated-graphics-upscaling-and-pc-gaming-2026', tag: 'GAMING TECH', c1: '#1a0d2e', c2: '#6b21a8', accent: '#d8b4fe', shape: 'bars' },
];

function motif(shape, accent) {
  switch (shape) {
    case 'rings':
      return `<g transform="translate(860,335)" fill="none" stroke="${accent}">
        <circle r="210" stroke-opacity="0.18" stroke-width="2"/>
        <circle r="150" stroke-opacity="0.34" stroke-width="2" stroke-dasharray="12 8"/>
        <circle r="86" stroke-opacity="0.58" stroke-width="3"/>
        <circle r="20" fill="${accent}" fill-opacity="0.9"/>
      </g>`;
    case 'nodes':
      return `<g stroke="${accent}" stroke-width="2" stroke-opacity="0.45">
        <line x1="720" y1="210" x2="880" y2="160"/>
        <line x1="880" y1="160" x2="1030" y2="270"/>
        <line x1="720" y1="210" x2="840" y2="340"/>
        <line x1="840" y1="340" x2="1030" y2="270"/>
        <line x1="840" y1="340" x2="960" y2="480"/>
        <line x1="720" y1="450" x2="840" y2="340"/>
        <line x1="1030" y1="270" x2="960" y2="480"/>
        <circle cx="720" cy="210" r="24" fill="${accent}" fill-opacity="0.25"/>
        <circle cx="880" cy="160" r="18" fill="${accent}" fill-opacity="0.5"/>
        <circle cx="1030" cy="270" r="30" fill="${accent}" fill-opacity="0.2"/>
        <circle cx="840" cy="340" r="36" fill="${accent}" fill-opacity="0.35"/>
        <circle cx="720" cy="450" r="18" fill="${accent}" fill-opacity="0.4"/>
        <circle cx="960" cy="480" r="22" fill="${accent}" fill-opacity="0.3"/>
      </g>`;
    case 'pills':
      return `<g transform="translate(690,140)">
        <rect x="0" y="60" width="140" height="280" rx="70" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-opacity="0.5" stroke-width="2"/>
        <rect x="175" y="10" width="140" height="360" rx="70" fill="${accent}" fill-opacity="0.26" stroke="${accent}" stroke-opacity="0.7" stroke-width="2"/>
        <rect x="350" y="110" width="110" height="210" rx="55" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
      </g>`;
    case 'grid':
      return `<g transform="translate(690,150)">
        <rect x="0" y="0" width="175" height="175" rx="18" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
        <rect x="195" y="0" width="175" height="175" rx="18" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
        <rect x="0" y="195" width="175" height="175" rx="18" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
        <rect x="195" y="195" width="175" height="175" rx="18" fill="${accent}" fill-opacity="0.3" stroke="${accent}" stroke-opacity="0.75" stroke-width="2"/>
      </g>`;
    case 'chips':
      return `<g transform="translate(710,165)">
        <rect width="340" height="340" rx="28" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.5" stroke-width="2"/>
        <rect x="55" y="55" width="230" height="230" rx="20" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.75" stroke-width="2"/>
        <rect x="120" y="120" width="100" height="100" rx="12" fill="${accent}" fill-opacity="0.55"/>
        <path d="M-24 100h24M-24 170h24M-24 240h24M340 100h24M340 170h24M340 240h24M100 -24v24M170 -24v24M240 -24v24M100 340v24M170 340v24M240 340v24" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    case 'cards':
      return `<g transform="translate(680,150)">
        <rect x="60" y="0" width="320" height="190" rx="16" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.4" stroke-width="2" transform="rotate(6 220 95)"/>
        <rect x="30" y="90" width="340" height="190" rx="16" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-opacity="0.6" stroke-width="2" transform="rotate(-4 200 185)"/>
        <rect x="0" y="180" width="350" height="190" rx="16" fill="${accent}" fill-opacity="0.3" stroke="${accent}" stroke-opacity="0.8" stroke-width="2"/>
      </g>`;
    case 'steps':
      return `<g transform="translate(660,155)">
        <rect x="0" y="250" width="90" height="120" rx="12" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="2"/>
        <rect x="115" y="170" width="90" height="200" rx="12" fill="${accent}" fill-opacity="0.3" stroke="${accent}" stroke-width="2"/>
        <rect x="230" y="90" width="90" height="280" rx="12" fill="${accent}" fill-opacity="0.42" stroke="${accent}" stroke-width="2"/>
        <rect x="345" y="10" width="90" height="360" rx="12" fill="${accent}" fill-opacity="0.58" stroke="${accent}" stroke-width="2"/>
      </g>`;
    case 'lattice':
      return `<g transform="translate(680,150)" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.8">
        <polygon points="180,0 350,95 350,285 180,380 10,285 10,95"/>
        <polygon points="180,65 295,130 295,250 180,315 65,250 65,130" stroke-opacity="0.7"/>
        <line x1="180" y1="0" x2="180" y2="380"/>
        <line x1="10" y1="95" x2="350" y2="285"/>
        <line x1="350" y1="95" x2="10" y2="285"/>
        <circle cx="180" cy="190" r="22" fill="${accent}" fill-opacity="0.8"/>
      </g>`;
    case 'shield':
      return `<g transform="translate(720,145)">
        <path d="M160 10 L300 68 V192 C300 282 238 345 160 380 C82 345 20 282 20 192 V68 Z" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="3"/>
        <path d="M160 58 L255 98 V186 C255 248 212 292 160 318 C108 292 65 248 65 186 V98 Z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/>
        <polyline points="118,195 150,228 212,158" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
    case 'waves':
      return `<g fill="none" stroke="${accent}" stroke-linecap="round">
        <path d="M600 200 C740 120, 880 280, 1080 180" stroke-width="3" stroke-opacity="0.7"/>
        <path d="M600 270 C740 190, 880 350, 1080 250" stroke-width="5" stroke-opacity="0.45"/>
        <path d="M600 340 C740 260, 880 420, 1080 320" stroke-width="3" stroke-opacity="0.85"/>
        <path d="M600 410 C740 330, 880 490, 1080 390" stroke-width="2" stroke-opacity="0.35"/>
      </g>`;
    case 'branches':
      return `<g fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round">
        <path d="M740 520 V140"/>
        <path d="M740 390 C840 390 860 280 960 280 V180"/>
        <path d="M740 460 C880 460 940 380 1030 340"/>
        <circle cx="740" cy="140" r="18" fill="${accent}"/>
        <circle cx="960" cy="180" r="18" fill="${accent}" fill-opacity="0.7"/>
        <circle cx="1030" cy="340" r="16" fill="${accent}" fill-opacity="0.5"/>
        <circle cx="740" cy="520" r="18" fill="#f8fafc"/>
      </g>`;
    default:
      return `<g transform="translate(680,160)">
        <rect x="0" y="180" width="60" height="180" rx="8" fill="${accent}" fill-opacity="0.25"/>
        <rect x="85" y="110" width="60" height="250" rx="8" fill="${accent}" fill-opacity="0.4"/>
        <rect x="170" y="50" width="60" height="310" rx="8" fill="${accent}" fill-opacity="0.6"/>
        <rect x="255" y="130" width="60" height="230" rx="8" fill="${accent}" fill-opacity="0.45"/>
        <rect x="340" y="10" width="60" height="350" rx="8" fill="${accent}" fill-opacity="0.75"/>
      </g>`;
  }
}

for (const item of items) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${item.c1}"/>
        <stop offset="100%" stop-color="${item.c2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="78%" cy="48%" r="48%">
        <stop offset="0%" stop-color="${item.accent}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${item.c1}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="dots" width="32" height="32" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.4" fill="#ffffff" fill-opacity="0.08"/>
      </pattern>
    </defs>
    <rect width="1200" height="675" fill="url(#g)"/>
    <rect width="1200" height="675" fill="url(#dots)"/>
    <rect width="1200" height="675" fill="url(#glow)"/>
    ${motif(item.shape, item.accent)}
    <rect x="82" y="102" width="68" height="6" rx="3" fill="${item.accent}"/>
    <text x="82" y="150" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="3.5" fill="${item.accent}">${item.tag}</text>
    <text x="82" y="575" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="800" letter-spacing="-0.5" fill="#f8fafc">Its<tspan fill="${item.accent}">Madhav</tspan></text>
  </svg>`;

  const buf = Buffer.from(svg);
  await sharp(buf).resize(1200, 675).webp({ quality: 86 }).toFile(path.join(OUT_DIR, `${item.slug}.webp`));
  await sharp(buf).resize(640, 360).webp({ quality: 82 }).toFile(path.join(THUMB_DIR, `${item.slug}.webp`));
  console.log('OK:', item.slug);
}
console.log(`Generated ${items.length} unique WebP cover + thumbnail pairs.`);
