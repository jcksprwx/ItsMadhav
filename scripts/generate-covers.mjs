import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'public', 'images', 'covers');
const PUBLIC_IMAGES = path.join(process.cwd(), 'public', 'images');

fs.mkdirSync(OUT_DIR, { recursive: true });

const covers = [
  { slug: 'technology', label: 'TECHNOLOGY', accent: '#3B82F6', secondary: '#1D4ED8', bg1: '#0B1220', bg2: '#13203A' },
  { slug: 'ai', label: 'ARTIFICIAL INTELLIGENCE', accent: '#818CF8', secondary: '#4F46E5', bg1: '#0E1026', bg2: '#1E1B4B' },
  { slug: 'android', label: 'ANDROID', accent: '#34D399', secondary: '#059669', bg1: '#071B16', bg2: '#0F2E26' },
  { slug: 'windows', label: 'WINDOWS', accent: '#38BDF8', secondary: '#0284C7', bg1: '#071826', bg2: '#0C2D48' },
  { slug: 'gadgets', label: 'GADGETS & HARDWARE', accent: '#A78BFA', secondary: '#7C3AED', bg1: '#141024', bg2: '#241840' },
  { slug: 'software', label: 'SOFTWARE & APPS', accent: '#2DD4BF', secondary: '#0F766E', bg1: '#081C1C', bg2: '#103133' },
  { slug: 'how-to', label: 'HOW-TO & TUTORIALS', accent: '#FBBF24', secondary: '#D97706', bg1: '#1B150A', bg2: '#31230D' },
  { slug: 'guides', label: 'GUIDES & EXPLAINERS', accent: '#60A5FA', secondary: '#2563EB', bg1: '#0B1324', bg2: '#162646' },
  { slug: 'cybersecurity', label: 'CYBERSECURITY', accent: '#F87171', secondary: '#DC2626', bg1: '#1D0D10', bg2: '#33151B' },
  { slug: 'internet', label: 'INTERNET & WEB', accent: '#22D3EE', secondary: '#0891B2', bg1: '#071920', bg2: '#0D2E3A' },
  { slug: 'github', label: 'GITHUB & OPEN SOURCE', accent: '#94A3B8', secondary: '#475569', bg1: '#0D1117', bg2: '#161B22' },
  { slug: 'gaming', label: 'GAMING TECH', accent: '#C084FC', secondary: '#9333EA', bg1: '#160D21', bg2: '#2A1442' },
];

function createCoverSvg({ label, accent, secondary, bg1, bg2 }, variant = 0) {
  const cx = 860 + ((variant * 37) % 120);
  const cy = 260 + ((variant * 29) % 140);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${label} editorial cover">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="76%" cy="42%" r="48%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${bg1}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(${cx}, ${cy})" opacity="0.9">
    <circle r="190" fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5"/>
    <circle r="135" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="10 8"/>
    <rect x="-86" y="-86" width="172" height="172" rx="28" fill="${secondary}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.55" stroke-width="2" transform="rotate(${12 + variant * 7})"/>
    <rect x="-46" y="-46" width="92" height="92" rx="16" fill="${accent}" fill-opacity="0.28" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.5" transform="rotate(${-15 + variant * 5})"/>
    <circle r="14" fill="${accent}"/>
  </g>
  <line x1="80" y1="88" x2="180" y2="88" stroke="${accent}" stroke-width="4"/>
  <text x="80" y="132" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="22" font-weight="700" letter-spacing="4" fill="${accent}">${label}</text>
  <g transform="translate(80, 496)">
    <rect width="40" height="40" rx="8" fill="#FFFFFF" fill-opacity="0.1"/>
    <path d="M9 30V10h4.5L20 21.2 26.5 10H31v20h-4.2V18.2L21.8 26h-3.6l-5-7.8V30H9z" fill="#F8FAFC"/>
    <text x="56" y="29" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="#F8FAFC">Its<tspan fill="${accent}">Madhav</tspan></text>
  </g>
</svg>`;
}

covers.forEach((cover, index) => {
  const filePath = path.join(OUT_DIR, `${cover.slug}.svg`);
  fs.writeFileSync(filePath, createCoverSvg(cover, index), 'utf8');
});

// Default Open Graph image
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="ItsMadhav — Technology. Explained. Updated.">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0C111B"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="960" cy="315" r="240" fill="#2563EB" fill-opacity="0.16"/>
  <circle cx="960" cy="315" r="160" fill="none" stroke="#60A5FA" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 8"/>
  <rect x="88" y="160" width="76" height="76" rx="16" fill="#1E293B" stroke="#3B82F6" stroke-opacity="0.5" stroke-width="2"/>
  <path d="M104 220V176h8.5L126 199l13.5-23H148v44h-8v-25l-10.8 18h-6.4L112 195v25h-8z" fill="#F8FAFC"/>
  <text x="88" y="330" font-family="Georgia, 'Times New Roman', serif" font-size="82" font-weight="700" letter-spacing="-2" fill="#F8FAFC">Its<tspan fill="#60A5FA">Madhav</tspan></text>
  <text x="88" y="392" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="30" font-weight="500" fill="#CBD5E1">Technology. Explained. Updated.</text>
  <text x="88" y="458" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="22" fill="#94A3B8">Android · Windows · AI · Software · Cybersecurity · Open Source</text>
  <text x="88" y="546" font-family="JetBrains Mono, monospace" font-size="20" fill="#60A5FA">https://itsmadhav.in</text>
</svg>`;

fs.writeFileSync(path.join(PUBLIC_IMAGES, 'og-default.svg'), ogSvg, 'utf8');
console.log(`Generated ${covers.length} category covers and og-default.svg.`);
