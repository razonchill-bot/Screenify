/**
 * Generates original abstract/typographic SVG poster artwork for the Screenify
 * seed catalog. These are original designs inspired by the films' themes —
 * no copyrighted movie posters, stills, or actor likenesses are used.
 * Run with: node scripts/generate-posters.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'public', 'posters');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Remove posters from previous catalogs so the folder stays clean.
for (const file of fs.readdirSync(OUT_DIR)) {
  if (file.endsWith('.svg')) fs.unlinkSync(path.join(OUT_DIR, file));
}

const posters = [
  {
    file: 'inception.svg',
    title: ['INCEPTION'],
    tag: 'DREAMS WITHIN DREAMS',
    c1: '#0b1520', c2: '#1f4256', c3: '#7aa6b8',
    shape: `<path d="M80 470 L300 120 L520 470Z" fill="none" stroke="#d8e6ec" stroke-width="3" opacity="0.65"/>
            <path d="M140 470 L300 215 L460 470Z" fill="none" stroke="#d8e6ec" stroke-width="2" opacity="0.45"/>
            <path d="M200 470 L300 310 L400 470Z" fill="none" stroke="#d8e6ec" stroke-width="2" opacity="0.35"/>
            <rect x="0" y="470" width="600" height="130" fill="#091119" opacity="0.8"/>`,
  },
  {
    file: 'the-dark-knight.svg',
    title: ['THE DARK', 'KNIGHT'],
    tag: 'WHY SO SERIOUS?',
    c1: '#0a0c11', c2: '#1f2b3a', c3: '#4b6275',
    shape: `<circle cx="300" cy="255" r="130" fill="#0a0c11" opacity="0.85"/>
            <path d="M220 210 L260 235 L300 175 L340 235 L380 210 L365 290 L300 355 L235 290Z" fill="#1c2836" stroke="#8fa7bd" stroke-width="3"/>
            <path d="M60 430 Q300 350 540 430 L540 600 L60 600Z" fill="#07090d" opacity="0.9"/>
            <path d="M120 110 L160 90 M460 100 L500 120" stroke="#c9d6e2" stroke-width="2" opacity="0.5"/>`,
  },
  {
    file: 'interstellar.svg',
    title: ['INTERSTELLAR'],
    tag: 'MANKIND WAS BORN ON EARTH',
    c1: '#05070d', c2: '#162138', c3: '#5c7499',
    shape: `<circle cx="300" cy="250" r="120" fill="#0a0d16" stroke="#e2c994" stroke-width="5"/>
            <ellipse cx="300" cy="250" rx="235" ry="58" fill="none" stroke="#e2c994" stroke-width="4" opacity="0.8" transform="rotate(-18 300 250)"/>
            <ellipse cx="300" cy="250" rx="235" ry="58" fill="none" stroke="#a9c4e8" stroke-width="2" opacity="0.4" transform="rotate(32 300 250)"/>
            <circle cx="140" cy="105" r="2.5" fill="#fff"/><circle cx="480" cy="130" r="2" fill="#fff"/>
            <circle cx="445" cy="370" r="3" fill="#fff"/><circle cx="115" cy="340" r="2" fill="#fff"/>`,
  },
  {
    file: 'across-the-spider-verse.svg',
    title: ['ACROSS THE', 'SPIDER-VERSE'],
    tag: 'EVERY UNIVERSE HAS A HERO',
    c1: '#170526', c2: '#6b0f6e', c3: '#ff3d7f',
    shape: `<circle cx="300" cy="250" r="130" fill="none" stroke="#22e3ff" stroke-width="3" opacity="0.7"/>
            <circle cx="300" cy="250" r="95" fill="none" stroke="#ff3d7f" stroke-width="5" opacity="0.8"/>
            <path d="M170 250 L430 250 M300 120 L300 380 M205 155 L395 345 M395 155 L205 345" stroke="#ffe347" stroke-width="2" opacity="0.6"/>
            <path d="M235 210 L300 175 L365 210 L355 285 L300 330 L245 285Z" fill="#12041d" stroke="#ff3d7f" stroke-width="4"/>`,
  },
  {
    file: 'parasite.svg',
    title: ['PARASITE'],
    tag: 'ACT LIKE YOU OWN THE PLACE',
    c1: '#101410', c2: '#2b3a2b', c3: '#7d8c62',
    shape: `<rect x="90" y="110" width="420" height="280" fill="none" stroke="#c8d3b8" stroke-width="3"/>
            <rect x="130" y="150" width="340" height="200" fill="#0d110d" stroke="#c8d3b8" stroke-width="2"/>
            <rect x="175" y="190" width="250" height="120" fill="#1b241a" stroke="#c8d3b8" stroke-width="2"/>
            <line x1="90" y1="470" x2="510" y2="470" stroke="#c8d3b8" stroke-width="2" opacity="0.7"/>
            <line x1="300" y1="110" x2="300" y2="470" stroke="#c8d3b8" stroke-width="2" opacity="0.5"/>
            <g fill="#c8d3b8" opacity="0.7"><rect x="250" y="380" width="14" height="20"/><rect x="280" y="380" width="14" height="20"/><rect x="310" y="380" width="14" height="20"/><rect x="340" y="380" width="14" height="20"/></g>`,
  },
  {
    file: 'oppenheimer.svg',
    title: ['OPPENHEIMER'],
    tag: 'THE WORLD FOREVER CHANGES',
    c1: '#1b0e07', c2: '#7a2f10', c3: '#f08a24',
    shape: `<circle cx="300" cy="230" r="145" fill="#ffb347" opacity="0.22"/>
            <circle cx="300" cy="230" r="95" fill="#ffd27d" opacity="0.35"/>
            <circle cx="300" cy="230" r="42" fill="#fff1c9" opacity="0.85"/>
            <g stroke="#ffb347" stroke-width="2" opacity="0.6">
              <line x1="300" y1="60" x2="300" y2="140"/><line x1="300" y1="320" x2="300" y2="400"/>
              <line x1="130" y1="230" x2="210" y2="230"/><line x1="390" y1="230" x2="470" y2="230"/>
              <line x1="180" y1="110" x2="235" y2="165"/><line x1="365" y1="295" x2="420" y2="350"/>
              <line x1="420" y1="110" x2="365" y2="165"/><line x1="235" y1="295" x2="180" y2="350"/>
            </g>`,
  },
  {
    file: 'la-la-land.svg',
    title: ['LA LA LAND'],
    tag: 'HERE’S TO THE FOOLS WHO DREAM',
    c1: '#1a1c4a', c2: '#5b3c8c', c3: '#f4a259',
    shape: `<circle cx="300" cy="220" r="105" fill="#ffd166" opacity="0.85"/>
            <path d="M0 360 Q150 310 300 360 T600 360 L600 600 L0 600Z" fill="#242056"/>
            <path d="M180 315 L300 225 L420 315Z" fill="#3a2d75"/>
            <rect x="285" y="305" width="30" height="110" fill="#19163d"/>
            <g fill="#fff3b0" opacity="0.85"><circle cx="110" cy="120" r="3"/><circle cx="470" cy="90" r="3"/><circle cx="510" cy="230" r="2"/><circle cx="90" cy="240" r="2"/></g>`,
  },
  {
    file: 'dune-part-two.svg',
    title: ['DUNE: PART TWO'],
    tag: 'LONG LIVE THE FIGHTERS',
    c1: '#2b170b', c2: '#a65d2a', c3: '#f0b96b',
    shape: `<circle cx="300" cy="210" r="110" fill="#ffcf87" opacity="0.9"/>
            <path d="M0 330 Q160 250 300 320 T600 300 L600 600 L0 600Z" fill="#8c4a20" opacity="0.9"/>
            <path d="M0 400 Q180 330 340 410 T600 380 L600 600 L0 600Z" fill="#4d2610"/>
            <path d="M250 380 Q300 340 350 380" fill="none" stroke="#f6d5a3" stroke-width="3" opacity="0.7"/>`,
  },
];

for (const p of posters) {
  const ink = '#fff8ef';
  const subInk = '#e6d5c3';
  const titleY = p.title.length === 1 ? 725 : 700;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.c1}"/>
      <stop offset="55%" stop-color="${p.c2}"/>
      <stop offset="100%" stop-color="${p.c3}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="900" fill="url(#bg)"/>
  ${p.shape}
  <rect x="0" y="600" width="600" height="300" fill="${p.c1}" opacity="0.9"/>
  <text x="300" y="100" text-anchor="middle" fill="${subInk}" font-family="Georgia, serif" font-size="18" letter-spacing="8">SCREENIFY CINEMA</text>
  ${p.title.map((line, i) => `<text x="300" y="${titleY + i * 64}" text-anchor="middle" fill="${ink}" font-family="Georgia, serif" font-size="${line.length > 12 ? 46 : 54}" font-weight="bold" letter-spacing="2">${line}</text>`).join('\n  ')}
  <line x1="190" y1="805" x2="410" y2="805" stroke="${p.c3}" stroke-width="3"/>
  <text x="300" y="848" text-anchor="middle" fill="${subInk}" font-family="Arial, sans-serif" font-size="15" letter-spacing="3">${p.tag}</text>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, p.file), svg, 'utf8');
}

console.log(`Generated ${posters.length} original SVG posters in ${OUT_DIR}`);
