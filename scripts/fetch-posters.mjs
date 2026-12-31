/**
 * Downloads official theatrical poster images (500x750) for the Screenify demo
 * catalog from the public TMDB image CDN into public/posters/.
 *
 * Source: The Movie Database (TMDB) — https://www.themoviedb.org/
 * This product uses the TMDB API but is not endorsed or certified by TMDB.
 * Posters remain the copyright of their respective studios/distributors and
 * are included here for educational/demo use only.
 *
 * Run with: npm run posters
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'public', 'posters');
const BASE = 'https://image.tmdb.org/t/p/w500';

const posters = {
  'inception.jpg': '/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
  'the-dark-knight.jpg': '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'interstellar.jpg': '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
  'across-the-spider-verse.jpg': '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
  'parasite.jpg': '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
  'oppenheimer.jpg': '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
  'la-la-land.jpg': '/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg',
  'dune-part-two.jpg': '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
};

await fs.mkdir(OUT_DIR, { recursive: true });

for (const [file, remotePath] of Object.entries(posters)) {
  const res = await fetch(`${BASE}${remotePath}`);
  if (!res.ok) throw new Error(`Failed to download ${file}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(path.join(OUT_DIR, file), bytes);
  console.log(`Saved ${file} (${bytes.length} bytes)`);
}

console.log(`Downloaded ${Object.keys(posters).length} posters to ${OUT_DIR}`);
