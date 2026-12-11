// Room sounds from Wikimedia Commons (Room sounds workflow; cloud sessions cannot reach Commons).
//
// Each entry in SOUNDS is a sound a room wants. An entry with no `file` is only surveyed: Commons is searched for
// audio with each of its `search` lines and every candidate is printed in the log (title, length, licence, author,
// description, page), so one can be chosen by listening to it on its page. An entry with a `file` is fetched: the
// recording is downloaded, cut from `start` for `length` seconds, mixed to mono, filtered, loudness-normalised,
// faded (or crossfaded into a seamless loop with `loop`) and written as Opus in Ogg to assets/audio/<key>.ogg, with
// its credit in assets/audio/sounds.json. Only public domain, CC0 and CC BY recordings are taken (CC BY-SA ones are
// shown in the survey, marked, but not fetched).
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

export const SOUNDS = [
  // Pitcairn: surf breaking on the rocks of Bounty Bay, below the square (a loop under the room's wind).
  { key: 'pitcairn-surf', room: 'pitcairn', search: ['waves', 'sea waves', 'ocean waves', 'surf', 'waves beach', 'sea shore', 'Pacific ocean'], categories: ['sounds of waves', 'sounds of the sea', 'audio files of water', 'ocean sounds'] },
  // The Galápagos: sea lions on the beach (an occasional bark or two).
  { key: 'galapagos-sea-lion', room: 'galapagos', search: ['sea lion', 'sea lions', 'Zalophus', 'Otariidae', 'fur seal', 'Arctocephalus', 'seal', 'pinniped', 'walrus'], categories: ['pinniped sounds', 'sounds of mammals', 'audio files of mammals', 'Zalophus sounds'] },
  // The Arctic Room: sea ice groaning and cracking against the hull (occasional).
  { key: 'arctic-ice', room: 'arctic-room', search: ['ice', 'ice cracking', 'iceberg', 'hydrophone ice', 'NOAA ice', 'glacier', 'frozen lake', 'ice sheet'], categories: ['sounds of ice', 'audio files of ice', 'glacier sounds', 'hydrophone recordings'] },
  // Walden: the Fitchburg Railroad's whistle across the pond (occasional, far off).
  { key: 'walden-whistle', room: 'walden', search: ['steam locomotive whistle', 'steam whistle', 'steam locomotive', 'steam train'], categories: ['sounds of steam locomotives', 'train sounds', 'audio files of trains'] }
];

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(root, 'assets/audio');
const API = 'https://commons.wikimedia.org/w/api.php';
const HEADERS = { 'User-Agent': 'LibraryAfterDark-room-sounds/1.0 (https://libraryafterdark.space; ambient sounds for a public-domain library)' };
const strip = html => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, '’').replace(/\s+/g, ' ').trim();
export const licenceOf = meta => strip(meta?.LicenseShortName?.value) || strip(meta?.License?.value) || '?';
export const acceptable = licence => /public domain|^pd\b|^pd-|cc0|^cc[ -]by(?![ -]sa)(?![ -]nc)(?![ -]nd)/i.test(licence);

async function api(params) {
  const url = `${API}?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...params })}`;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: HEADERS });
    if (response.ok) return response.json();
    if (attempt >= 4) throw new Error(`${response.status} from Commons for ${url}`);
    await new Promise(r => setTimeout(r, 2000 * attempt));
  }
}
const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata|mediatype' };
const minutes = s => s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '?';

function show(page, seen) {
  if (seen.has(page.title)) return; seen.add(page.title);
  const info = page.imageinfo?.[0] || {}, meta = info.extmetadata || {}, licence = licenceOf(meta);
  if (info.mediatype && info.mediatype !== 'AUDIO') return;
  if (/^File:LL-Q|pronunciation|podcast/i.test(page.title + strip(meta.ImageDescription?.value).slice(0, 80))) return;
  console.log(`${acceptable(licence) ? 'OK ' : 'no '} ${page.title} | ${minutes(info.duration)} | ${info.mime} | ${licence} | ${strip(meta.Artist?.value).slice(0, 60)} | ${strip(meta.ImageDescription?.value).slice(0, 220)} | ${info.descriptionurl}`);
}
async function survey(sound) {
  console.log(`\n=== ${sound.key} (${sound.room})`);
  const seen = new Set();
  // Categories first: sound recordings are filed under them more reliably than they are described.
  for (const query of sound.categories || []) {
    const cats = await api({ list: 'search', srsearch: query, srnamespace: '14', srlimit: '8' });
    for (const cat of cats.query?.search || []) {
      const data = await api({ ...INFO, generator: 'categorymembers', gcmtitle: cat.title, gcmtype: 'file', gcmlimit: '100' });
      const pages = (data.query?.pages || []).filter(p => p.imageinfo?.[0]?.mediatype === 'AUDIO');
      console.log(`--- category ${cat.title}: ${pages.length} audio files`);
      for (const page of pages) show(page, seen);
    }
  }
  for (const query of sound.search) {
    const data = await api({ ...INFO, generator: 'search', gsrsearch: `${query} filetype:audio`, gsrnamespace: '6', gsrlimit: '40' });
    const pages = (data.query?.pages || []).sort((a, b) => a.index - b.index);
    console.log(`--- "${query}": ${pages.length} found`);
    for (const page of pages) show(page, seen);
  }
}

async function fetchOne(sound, manifest) {
  const data = await api({ ...INFO, titles: `File:${sound.file}` });
  const page = data.query?.pages?.[0], info = page?.imageinfo?.[0], meta = info?.extmetadata || {};
  if (!info) throw new Error(`${sound.key}: File:${sound.file} is not on Commons`);
  const licence = licenceOf(meta);
  if (!acceptable(licence)) throw new Error(`${sound.key}: ${licence} is not public domain, CC0 or CC BY`);
  const tmp = path.join(root, `.sound-${sound.key}`);
  const response = await fetch(info.url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${sound.key}: ${response.status} downloading ${info.url}`);
  await writeFile(tmp, Buffer.from(await response.arrayBuffer()));
  const out = path.join(OUT, `${sound.key}.ogg`), length = sound.length || 8, fade = Math.min(1.5, length / 6);
  const filters = [`highpass=f=${sound.highpass || 60}`, sound.lowpass ? `lowpass=f=${sound.lowpass}` : null, 'loudnorm=I=-20:TP=-2:LRA=11'];
  // A loop is cut long and folded so its end crossfades into its start; anything else fades in and out.
  if (sound.loop) filters.push(`afade=t=in:d=${fade}`, `afade=t=out:st=${length - fade}:d=${fade}`);
  else filters.push(`afade=t=in:d=${Math.min(.05, fade)}`, `afade=t=out:st=${length - fade}:d=${fade}`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(sound.start || 0), '-t', String(length), '-i', tmp, '-ac', '1', '-ar', '48000', '-af', filters.filter(Boolean).join(','), '-c:a', 'libopus', '-b:a', `${sound.kbps || 40}k`, out]);
  if (sound.loop) {
    // Overlap the faded tail onto the faded head, so the loop has no seam.
    const raw = `${out}.wav`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, raw]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-i', raw, '-filter_complex', `[0]atrim=0:${length - fade},asetpts=PTS-STARTPTS[a];[1]atrim=${length - fade},asetpts=PTS-STARTPTS[b];[a][b]amix=inputs=2:duration=first:normalize=0`, '-c:a', 'libopus', '-b:a', `${sound.kbps || 40}k`, out]);
    await rm(raw);
  }
  await rm(tmp);
  manifest[sound.key] = { file: sound.file, page: info.descriptionurl, licence, artist: strip(meta.Artist?.value), credit: strip(meta.Credit?.value), start: sound.start || 0, length, room: sound.room };
  console.log(`${sound.key}: ${sound.file}, ${licence}, ${strip(meta.Artist?.value)}`);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const manifestFile = path.join(OUT, 'sounds.json');
  let manifest = {};
  try { manifest = JSON.parse(await readFile(manifestFile, 'utf8')) } catch {}
  let failed = 0;
  for (const sound of SOUNDS) {
    try { if (sound.file) await fetchOne(sound, manifest); else await survey(sound) }
    catch (error) { failed++; console.log(`!! ${error.message}`) }
  }
  if (Object.keys(manifest).length) await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  if (failed) process.exit(1);
}
if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) main();
