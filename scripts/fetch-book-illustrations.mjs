// Illustrations for the reader's Pictures button (data/book-pictures.js): the pictures printed in a book, taken from
// Project Gutenberg's own illustrated HTML edition of it (pg<id>-images.html), so they are the edition the text came
// from. Cloud sessions cannot reach Gutenberg, so this runs as the Book illustrations workflow.
//
// A book in SURVEY is only surveyed: every picture in its HTML is listed, with its alt text and caption, in
// assets/illustrations/survey/<id>.json, and a numbered contact sheet, <id>.jpg, is written beside it, to be looked at
// before anything is chosen (and removed once chosen). A book in CHOSEN has its pictures, named by their src in the
// HTML, downloaded at most FULL pixels on the long side into assets/illustrations/<id>/.
import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'assets/illustrations');
const HEADERS = { 'User-Agent': 'LibraryAfterDark/1.0 (https://libraryafterdark.space; illustrations for a public-domain library)' };
const FULL = 1400, THUMB = 220;

// Gutenberg numbers to survey: the library's own copies, and illustrated editions of the same books to compare.
export const SURVEY = [11, 12, 46, 1661, 2852, 120, 236, 55, 74, 76, 829, 16, 2591, 113, 48320, 19337, 28885, 19033, 23625];

// Chosen pictures, by the library's book number: `from` is the Gutenberg number whose HTML they are in (the book's own
// unless said), and `images` their src as the HTML gives it.
export const CHOSEN = {};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const decode = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;|&#8217;/g, '’').replace(/&lsquo;|&#8216;/g, '‘').replace(/&ldquo;|&#8220;/g, '“').replace(/&rdquo;|&#8221;/g, '”').replace(/&mdash;|&#8212;/g, '—').replace(/\s+/g, ' ').trim();
async function get(url, binary = false) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, { headers: HEADERS });
      if (response.ok) return binary ? Buffer.from(await response.arrayBuffer()) : await response.text();
      if (response.status === 404) return null;
    } catch (error) { console.log(`  ${url}: ${error.message}`) }
    await sleep(2000 * attempt);
  }
  return null;
}
const htmlUrl = id => `https://www.gutenberg.org/cache/epub/${id}/pg${id}-images.html`;

// Every <img> in the HTML, with its alt text and the caption printed under it (the text of the block it stands in,
// less any other picture), in the order of the book.
export function pictures(html) {
  const list = [];
  const re = /<img\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0], src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!src || /^data:/.test(src)) continue;
    const alt = decode(tag.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1]);
    const after = html.slice(re.lastIndex, re.lastIndex + 1500);
    const caption = decode(after.match(/^[\s\S]*?(?:<figcaption[^>]*>([\s\S]*?)<\/figcaption>|<(?:p|div|span)[^>]*class="[^"]*(?:caption|illo|figcenter|center)[^"]*"[^>]*>([\s\S]*?)<\/(?:p|div|span)>)/i)?.slice(1).find(Boolean) || '').slice(0, 300);
    list.push({ n: list.length + 1, src, alt, caption });
  }
  return list;
}

async function exists(file) { try { await access(file); return true } catch { return false } }

async function survey(id) {
  const html = await get(htmlUrl(id));
  if (!html) { console.log(`${id}: no illustrated HTML`); return }
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]);
  const list = pictures(html);
  console.log(`${id}: ${title}: ${list.length} pictures`);
  const dir = path.join(OUT, 'survey');
  await mkdir(dir, { recursive: true });
  const tiles = [];
  for (const p of list) {
    const data = await get(new URL(p.src, htmlUrl(id)).href, true);
    await sleep(300);
    if (!data) { console.log(`  ${p.n} ${p.src}: not fetched`); continue }
    try {
      const meta = await sharp(data).metadata();
      p.width = meta.width; p.height = meta.height; p.bytes = data.length;
      tiles.push({ n: p.n, buf: await sharp(data).flatten({ background: '#ffffff' }).resize(THUMB, THUMB, { fit: 'contain', background: '#ffffff' }).jpeg().toBuffer() });
    } catch (error) { console.log(`  ${p.n} ${p.src}: ${error.message}`) }
    console.log(`  ${p.n} ${p.src} ${p.width}x${p.height} alt="${p.alt}" caption="${p.caption}"`);
  }
  await writeFile(path.join(dir, `${id}.json`), JSON.stringify({ id, title, pictures: list }, null, 1) + '\n');
  if (!tiles.length) return;
  // A numbered contact sheet, eight across, sixty at most (a long book's first sixty).
  const shown = tiles.slice(0, 60), cols = 8, cell = THUMB + 30, rows = Math.ceil(shown.length / cols);
  const labels = shown.map((t, i) => `<text x="${(i % cols) * cell + 6}" y="${Math.floor(i / cols) * cell + THUMB + 22}" font-size="20" font-family="DejaVu Sans" fill="#000">${t.n}</text>`).join('');
  const sheet = sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: '#dddddd' } })
    .composite([...shown.map((t, i) => ({ input: t.buf, left: (i % cols) * cell, top: Math.floor(i / cols) * cell })),
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell}" height="${rows * cell}">${labels}</svg>`), left: 0, top: 0 }]);
  await writeFile(path.join(dir, `${id}.jpg`), await sheet.jpeg({ quality: 70 }).toBuffer());
}

async function fetchChosen(id, { from = id, images }) {
  const dir = path.join(OUT, String(id));
  await mkdir(dir, { recursive: true });
  for (const src of images) {
    const file = path.join(dir, path.basename(src).replace(/\.[a-z]+$/i, '.jpg'));
    if (await exists(file)) { console.log(`${id}: kept ${src}`); continue }
    const data = await get(new URL(src, htmlUrl(from)).href, true);
    await sleep(300);
    if (!data) { console.log(`${id}: ${src} not fetched`); process.exitCode = 1; continue }
    await writeFile(file, await sharp(data).flatten({ background: '#ffffff' }).resize(FULL, FULL, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
    console.log(`${id}: ${src} written`);
  }
}

async function main() {
  const surveyed = path.join(OUT, 'survey');
  for (const id of SURVEY) if (!(await exists(path.join(surveyed, `${id}.json`)))) await survey(id);
  for (const [id, chosen] of Object.entries(CHOSEN)) await fetchChosen(id, chosen);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
