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

// Gutenberg numbers to survey (list one, push, look at the sheets the workflow commits, choose, then remove the sheets).
// Surveyed in December 2026 and found with no illustrations worth having in their HTML: 11 and 12 (the library's Alices),
// 1661, 2852, 55, 829, 16, 2591, 113, 114 (no illustrated HTML). With pictures, not yet chosen from: 236 (the Jungle
// Book: the 1894 drawings mixed with the Detmolds' plates of 1908, and Edward Detmold died in 1957), 74 and 76 (True
// Williams's Tom Sawyer and Kemble's Huckleberry Finn), 19033 and 19337.
export const SURVEY = [];

// Chosen pictures, by the library's book number: `from` is the Gutenberg number whose HTML they are in (the book's own
// unless said), and `images` their src as the HTML gives it.
export const CHOSEN = {
  // A Christmas Carol: John Leech's four hand-coloured etchings and four woodcuts, in the library's own edition (46).
  46: { images: ['images/titlepage.jpg', 'images/01.jpg', 'images/02.jpg', 'images/03.jpg', 'images/04.jpg', 'images/05.jpg', 'images/06.jpg', 'images/07.jpg', 'images/08.jpg'] },
  // The Adventures of Sherlock Holmes: Sidney Paget's drawings for the Strand, from the illustrated edition (48320), one
  // for each story but The Man with the Twisted Lip (its one picture is of a "Lascar scoundrel", left out).
  // Alice's Adventures in Wonderland: Arthur Rackham's thirteen colour plates of 1907 (Heinemann), from the illustrated
  // edition (28885). Tenniel's are not in any of Gutenberg's illustrated HTML editions surveyed; his Looking-Glass (12)
  // comes from Commons instead (scripts/fetch-maps.mjs, tenniel-*).
  11: { from: 28885, images: ['images/f0002-image.jpg', 'images/p0022-insert2.jpg', 'images/p0028-insert2.jpg', 'images/p0036-insert2.jpg', 'images/p0050-insert2.jpg', 'images/p0070-insert2.jpg', 'images/p0074-insert2.jpg', 'images/p0084-insert2.jpg', 'images/p0100-insert2.jpg', 'images/p0116-insert2.jpg', 'images/p0132-insert2.jpg', 'images/p0140-insert2.jpg', 'images/p0158-insert2.jpg'] },
  // Extinct Monsters: Joseph Smit's plates, and Dollo's Iguanodon (the Dinosaur Gallery). Owen's guide to the Crystal
  // Palace's monsters: its woodcuts of the park and of the bones inside the beasts. Both in the library's own editions.
  42584: { images: ['images/plate_ii.png', 'images/plate_iii.png', 'images/plate_iv.png', 'images/plate_vi.png', 'images/plate_vii.png', 'images/fig_21.png', 'images/plate_ix.png', 'images/plate_x.png', 'images/plate_xi.png'] },
  62414: { images: ['images/p00.jpg', 'images/p00b.jpg', 'images/p02.jpg', 'images/p03.jpg', 'images/p04.jpg', 'images/p05.jpg'] },
  // Treasure Island: Louis Rhead's drawings, in the library's own edition (120; its front matter names him, no year): the
  // map, two of the colour plates, chapter heads and full pages. A page drawing's larger copy is named without the m.
  120: { images: ['images/0028.jpg', 'images/0041a.jpg', 'images/0114m.jpg', 'images/0153.jpg', 'images/0201.jpg', 'images/0219.jpg', 'images/0226m.jpg', 'images/0251m.jpg', 'images/0301.jpg', 'images/0317.jpg'] },
  1661: { from: 48320, images: ['images/frontispiece.jpg', 'images/illus040a.jpg', 'images/illus060a.jpg', 'images/illus080a.jpg', 'images/illus122a.jpg', 'images/illus172a.jpg', 'images/illus196a.jpg', 'images/illus214a.jpg', 'images/illus250a.jpg', 'images/illus278a.jpg', 'images/illus292a.jpg'] },
};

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
    const before = html.slice(Math.max(0, m.index - 400), m.index);
    const href = before.match(/<a\b[^>]*\bhref\s*=\s*["']([^"'#]+\.(?:jpe?g|png|gif))["'][^>]*>\s*(?:<(?!\/?a\b)[^>]*>\s*)*$/i)?.[1] || null;
    const alt = decode(tag.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1]);
    const after = html.slice(re.lastIndex, re.lastIndex + 1500);
    const caption = decode(after.match(/^[\s\S]*?(?:<figcaption[^>]*>([\s\S]*?)<\/figcaption>|<(?:p|div|span)[^>]*class="[^"]*(?:caption|illo|figcenter|center)[^"]*"[^>]*>([\s\S]*?)<\/(?:p|div|span)>)/i)?.slice(1).find(Boolean) || '').slice(0, 300);
    list.push({ n: list.length + 1, src, href, alt, caption });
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
  // Numbered contact sheets, eight across and six down: <id>.jpg, then <id>-2.jpg and on for a long book.
  const cols = 8, cell = THUMB + 30, per = 48;
  for (let page = 0; page * per < tiles.length; page++) {
    const shown = tiles.slice(page * per, page * per + per), rows = Math.ceil(shown.length / cols);
    const labels = shown.map((t, i) => `<text x="${(i % cols) * cell + 6}" y="${Math.floor(i / cols) * cell + THUMB + 22}" font-size="20" font-family="DejaVu Sans" fill="#000">${t.n}</text>`).join('');
    const sheet = sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: '#dddddd' } })
      .composite([...shown.map((t, i) => ({ input: t.buf, left: (i % cols) * cell, top: Math.floor(i / cols) * cell })),
        { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cell}" height="${rows * cell}">${labels}</svg>`), left: 0, top: 0 }]);
    await writeFile(path.join(dir, page ? `${id}-${page + 1}.jpg` : `${id}.jpg`), await sheet.jpeg({ quality: 70 }).toBuffer());
  }
}

// What the edition says of its pictures: every line of its front matter and list of illustrations that names an
// illustrator, so the credits can say who drew them.
async function about(id) {
  const html = await get(htmlUrl(id));
  if (!html) return;
  const lines = html.replace(/<\/(?:p|div|h\d|li|tr|td)>|<br\s*\/?>/gi, '\n').split('\n').map(decode).filter(l => /illustrat|drawings? by|pictures? by|engrav|frontispiece|edition|published|printed|london|new york|boston/i.test(l)).slice(0, 40);
  await writeFile(path.join(OUT, 'survey', `${id}.about.txt`), lines.join('\n') + '\n');
  console.log(`${id} about:\n  ${lines.join('\n  ')}`);
}

async function fetchChosen(id, { from = id, images }) {
  const dir = path.join(OUT, String(id));
  await mkdir(dir, { recursive: true });
  for (const src of images) {
    const file = path.join(dir, path.basename(src).replace(/\.[a-z]+$/i, '.jpg'));
    if (await exists(file)) { console.log(`${id}: kept ${src}`); continue }
    // The larger picture the page links to, where it links one.
    const html = await get(htmlUrl(from));
    const listed = html ? pictures(html).find(p => p.src === src) : null;
    let data = listed?.href ? await get(new URL(listed.href, htmlUrl(from)).href, true) : null;
    if (data) console.log(`${id}: ${src}: the larger ${listed.href}`);
    else data = await get(new URL(src, htmlUrl(from)).href, true);
    await sleep(300);
    if (!data) { console.log(`${id}: ${src} not fetched`); process.exitCode = 1; continue }
    await writeFile(file, await sharp(data).flatten({ background: '#ffffff' }).resize(FULL, FULL, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
    console.log(`${id}: ${src} written`);
  }
}

async function main() {
  const surveyed = path.join(OUT, 'survey');
  for (const id of SURVEY) if (!(await exists(path.join(surveyed, `${id}.json`)))) await survey(id);
  for (const id of SURVEY) if (await exists(path.join(surveyed, `${id}.jpg`)) && !(await exists(path.join(surveyed, `${id}.about.txt`)))) await about(id);
  for (const [id, chosen] of Object.entries(CHOSEN)) await fetchChosen(id, chosen);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
