/**
 * Generates original SVG poster artwork for the Screenify seed catalog.
 * Run with: node scripts/generate-posters.mjs
 * All artwork is procedurally generated for this project (no external assets).
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'public', 'posters');
fs.mkdirSync(OUT_DIR, { recursive: true });

const posters = [
  {
    file: 'midnight-orbit.svg',
    title: ['MIDNIGHT', 'ORBIT'],
    tag: 'A JOURNEY BEYOND THE DARK',
    c1: '#0b1026', c2: '#3a1c71', c3: '#d76d77',
    shape: `<circle cx="300" cy="250" r="128" fill="none" stroke="#ffd166" stroke-width="2" opacity="0.7"/>
            <ellipse cx="300" cy="250" rx="210" ry="56" fill="none" stroke="#ffd166" stroke-width="3" opacity="0.55" transform="rotate(-24 300 250)"/>
            <circle cx="300" cy="250" r="62" fill="#ffd166" opacity="0.9"/>
            <circle cx="150" cy="110" r="3" fill="#fff"/><circle cx="470" cy="140" r="2" fill="#fff"/>
            <circle cx="430" cy="360" r="3" fill="#fff"/><circle cx="120" cy="330" r="2" fill="#fff"/>`,
  },
  {
    file: 'the-last-monsoon.svg',
    title: ['THE LAST', 'MONSOON'],
    tag: 'EVERY STORM REMEMBERS',
    c1: '#0e2a33', c2: '#145374', c3: '#56c596',
    shape: `<path d="M0 350 Q150 260 300 330 T600 300 L600 600 L0 600Z" fill="#0b1d26" opacity="0.75"/>
            <path d="M0 410 Q180 330 360 400 T600 370 L600 600 L0 600Z" fill="#08161d" opacity="0.85"/>
            <g stroke="#a8e6cf" stroke-width="2" opacity="0.6">
              <line x1="120" y1="60" x2="95" y2="160"/><line x1="220" y1="40" x2="195" y2="150"/>
              <line x1="340" y1="70" x2="315" y2="170"/><line x1="450" y1="45" x2="425" y2="155"/>
              <line x1="520" y1="90" x2="495" y2="190"/>
            </g>`,
  },
  {
    file: 'neon-alley.svg',
    title: ['NEON', 'ALLEY'],
    tag: 'THE CITY NEVER SLEEPS',
    c1: '#14071f', c2: '#4a0e4e', c3: '#ff2a85',
    shape: `<rect x="60" y="90" width="100" height="330" fill="#1b0b2e" stroke="#ff2a85" stroke-width="3"/>
            <rect x="440" y="70" width="100" height="350" fill="#1b0b2e" stroke="#00e5ff" stroke-width="3"/>
            <path d="M160 420 L440 420 L600 600 L0 600Z" fill="#0d0518"/>
            <g opacity="0.75">
              <rect x="180" y="170" width="240" height="8" fill="#00e5ff"/>
              <rect x="210" y="210" width="180" height="8" fill="#ff2a85"/>
              <rect x="170" y="250" width="260" height="8" fill="#ffd166"/>
            </g>`,
  },
  {
    file: 'paper-cranes.svg',
    title: ['PAPER', 'CRANES'],
    tag: 'SMALL WINGS, BIG DREAMS',
    c1: '#fdf6e3', c2: '#ffd166', c3: '#f4978e',
    shape: `<circle cx="300" cy="240" r="120" fill="#fff8e7" opacity="0.85"/>
            <path d="M180 250 L300 190 L420 250 L300 310Z" fill="#ef6f6c" opacity="0.9"/>
            <path d="M230 180 L300 130 L370 180 L300 215Z" fill="#457b9d" opacity="0.85"/>
            <path d="M260 330 L320 290 L380 330 L320 365Z" fill="#2a9d8f" opacity="0.8"/>`,
    darkText: true,
  },
  {
    file: 'echoes-of-kandy.svg',
    title: ['ECHOES OF', 'KANDY'],
    tag: 'SOME SECRETS HAVE TEETH',
    c1: '#101c16', c2: '#1d4334', c3: '#c9a227',
    shape: `<circle cx="300" cy="250" r="110" fill="none" stroke="#c9a227" stroke-width="4" opacity="0.8"/>
            <circle cx="300" cy="250" r="78" fill="none" stroke="#c9a227" stroke-width="2" opacity="0.55"/>
            <path d="M180 380 Q300 120 420 380" fill="none" stroke="#e9c46a" stroke-width="5" opacity="0.7"/>
            <path d="M210 380 Q300 170 390 380" fill="none" stroke="#e9c46a" stroke-width="2" opacity="0.55"/>`,
  },
  {
    file: 'quantum-heist.svg',
    title: ['QUANTUM', 'HEIST'],
    tag: 'STEAL TIME. LEAVE NO TRACE.',
    c1: '#08131f', c2: '#0f4c5c', c3: '#28e0c6',
    shape: `<g stroke="#28e0c6" stroke-width="2" fill="none" opacity="0.65">
              <rect x="150" y="130" width="300" height="220"/>
              <rect x="190" y="170" width="220" height="140"/>
              <rect x="230" y="210" width="140" height="60"/>
            </g>
            <circle cx="300" cy="240" r="28" fill="#28e0c6" opacity="0.9"/>
            <path d="M60 430 H540" stroke="#28e0c6" stroke-width="2" opacity="0.4"/>`,
  },
  {
    file: 'starlight-cafe.svg',
    title: ['STARLIGHT', 'CAFÉ'],
    tag: 'LOVE IS BREWED SLOWLY',
    c1: '#2a1220', c2: '#7b2d5b', c3: '#ffb703',
    shape: `<circle cx="300" cy="210" r="105" fill="#ffb703" opacity="0.25"/>
            <path d="M220 250 h160 v55 a80 80 0 0 1 -160 0Z" fill="#ffd6a5"/>
            <path d="M380 260 q45 0 45 30 t-45 30" fill="none" stroke="#ffd6a5" stroke-width="12"/>
            <path d="M265 210 q-14 -20 0 -40 M305 205 q-14 -20 0 -40 M345 210 q-14 -20 0 -40" fill="none" stroke="#fff3b0" stroke-width="4" opacity="0.8"/>`,
  },
  {
    file: 'wild-horizon.svg',
    title: ['WILD', 'HORIZON'],
    tag: 'BEYOND THE LAST MAP',
    c1: '#2b170e', c2: '#b5502a', c3: '#f4a261',
    shape: `<circle cx="300" cy="220" r="95" fill="#ffd166" opacity="0.9"/>
            <path d="M0 340 L140 220 L260 340 L390 190 L600 340 L600 600 L0 600Z" fill="#4a2511" opacity="0.9"/>
            <path d="M0 400 L180 300 L330 420 L480 290 L600 400 L600 600 L0 600Z" fill="#2b140a"/>`,
  },
];

for (const p of posters) {
  const ink = p.darkText ? '#2b1d16' : '#fff8ef';
  const subInk = p.darkText ? '#6b4f3a' : '#e6d5c3';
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
  <rect x="0" y="600" width="600" height="300" fill="${p.c1}" opacity="0.88"/>
  <text x="300" y="110" text-anchor="middle" fill="${subInk}" font-family="Georgia, serif" font-size="20" letter-spacing="8">SCREENIFY ORIGINAL</text>
  <text x="300" y="710" text-anchor="middle" fill="${ink}" font-family="Georgia, serif" font-size="56" font-weight="bold" letter-spacing="3">${p.title[0]}</text>
  <text x="300" y="775" text-anchor="middle" fill="${ink}" font-family="Georgia, serif" font-size="56" font-weight="bold" letter-spacing="3">${p.title[1]}</text>
  <line x1="190" y1="805" x2="410" y2="805" stroke="${p.c3}" stroke-width="3"/>
  <text x="300" y="845" text-anchor="middle" fill="${subInk}" font-family="Arial, sans-serif" font-size="17" letter-spacing="4">${p.tag}</text>
</svg>`;
  fs.writeFileSync(path.join(OUT_DIR, p.file), svg, 'utf8');
}

console.log(`Generated ${posters.length} original SVG posters in ${OUT_DIR}`);
