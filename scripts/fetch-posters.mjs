/**
 * Downloads official theatrical poster images for the Screenify demo catalog
 * into public/posters/.
 *
 * Sources:
 * - The Movie Database (TMDB) image CDN, https://image.tmdb.org/t/p/w500
 * - English Wikipedia's non-free theatrical poster files (via MediaWiki API)
 *   for titles where a direct TMDB file path is not pinned here.
 *
 * This product uses the TMDB API but is not endorsed or certified by TMDB.
 * Poster artwork remains the copyright of the respective studios/distributors
 * and is included here for educational/demo use only; see README.md §6.
 *
 * Run with: npm run posters
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'public', 'posters');
const TMDB_BASE = 'https://image.tmdb.org/t/p/w500';

// Official TMDB theatrical poster paths (500x750 JPG).
const tmdbPosters = {
  'inception.jpg': '/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
  'the-dark-knight.jpg': '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
  'interstellar.jpg': '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
  'across-the-spider-verse.jpg': '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
  'parasite.jpg': '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
  'oppenheimer.jpg': '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
  'la-la-land.jpg': '/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg',
  'dune-part-two.jpg': '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
};

// Wikipedia file titles for official theatrical posters of the extended catalog.
const wikiPosters = {
  'the-matrix.png': 'File:The Matrix.png',
  'avatar.png': 'File:Avatar (2009 film) poster.jpg',
  'spirited-away.png': 'File:Spirited Away Japanese poster.png',
  'the-godfather.jpg': 'File:Godfather ver1.jpg',
  'gladiator.png': 'File:Gladiator (2000 film poster).png',
  'titanic.png': 'File:Titanic (1997 film) poster.png',
  'whiplash.jpg': 'File:Whiplash poster.jpg',
  'grand-budapest-hotel.png': 'File:The Grand Budapest Hotel.png',
};

await fs.mkdir(OUT_DIR, { recursive: true });

async function save(url, file) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${file}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length < 1000) throw new Error(`Downloaded ${file} looks too small (${bytes.length} bytes)`);
  await fs.writeFile(path.join(OUT_DIR, file), bytes);
  console.log(`Saved ${file} (${bytes.length} bytes)`);
}

for (const [file, remotePath] of Object.entries(tmdbPosters)) {
  await save(`${TMDB_BASE}${remotePath}`, file);
}

// Resolve Wikipedia poster file URLs in one MediaWiki API request.
const wikiTitles = Object.values(wikiPosters);
const apiUrl =
  'https://en.wikipedia.org/w/api.php?action=query&titles=' +
  encodeURIComponent(wikiTitles.join('|')) +
  '&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json';
const apiRes = await fetch(apiUrl);
if (!apiRes.ok) throw new Error(`Wikipedia API failed: HTTP ${apiRes.status}`);
const apiData = await apiRes.json();
const infoByTitle = new Map();
for (const page of Object.values(apiData.query.pages)) {
  const info = page.imageinfo?.[0];
  if (info) infoByTitle.set(page.title.replaceAll('_', ' '), info.thumburl ?? info.url);
}

for (const [file, title] of Object.entries(wikiPosters)) {
  const url = infoByTitle.get(title.replaceAll('_', ' '));
  if (!url) throw new Error(`Wikipedia poster URL not found for ${title}`);
  await save(url, file);
}

console.log(
  `Downloaded ${Object.keys(tmdbPosters).length + Object.keys(wikiPosters).length} posters to ${OUT_DIR}`,
);
