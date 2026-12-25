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
  // Pitcairn: surf breaking on the stones below the square (a loop, under the room's own swell). Luftrum's close
  // recording of waves on a stony shore at Røsnæs, Denmark (CC BY 3.0): Commons has no Pacific surf that may be used.
  { key: 'pitcairn-surf', room: 'pitcairn', file: 'Oceanwavescrushing.ogg', start: 20, length: 48, loop: true, kbps: 40 },
  // The Galápagos: a colony of fur seals hauled out and calling (an occasional burst). The Department of
  // Conservation's New Zealand fur seals on Stephens Island (CC BY 4.0): Commons has no Galápagos sea lion or fur seal.
  { key: 'galapagos-sea-lion', room: 'galapagos', file: 'Arctocephalus forsteri - sound.ogg', start: 0, length: 30, kbps: 40 },
  // The Arctic Room's ice is synthesised (room-ambience.js `icegroan`, `icecrack`): Commons's "singing iceberg" is a
  // hydrophone tremor sped up, and its cracking ice is CC BY-SA. Walden's whistle is the library's own
  // train-whistle.ogg (assets/audio/CREDITS.md), heard far off.

  // Chosen 11 December 2026 from a survey of Commons (short clips: a decoded recording is held uncompressed while its
  // room is near). `start: 'loudest'` takes the busiest stretch of a long recording with pauses in it (`busiest`).
  { key: 'canada-loon', room: 'canada-room', file: 'Yellowstone sound library - Common Loon - 001.mp3', start: 'loudest', length: 14 },
  { key: 'walden-whippoorwill', room: 'walden', file: 'Whip-poor-will.ogg', start: 'loudest', length: 12 },
  { key: 'forest-owl', room: 'forest', file: 'Tawny owl calling at night in Tuntorp, Brastad, Sweden.ogg', start: 'loudest', length: 12 },
  { key: 'roof-nightingale', room: 'roof-garden', file: 'Nachtigall.ogg', start: 'loudest', length: 16 },
  { key: 'dickinson-robin', room: 'dickinson-room', file: 'American Robin.ogg', start: 'loudest', length: 12 },
  { key: 'nemo-whale', room: 'nemo-room', file: 'Humpback-Whale-Song-and-Foraging-Behavior-on-an-Antarctic-Feeding-Ground-pone.0051214.s001.oga', start: 'loudest', length: 20 },
  { key: 'faroe-oystercatcher', room: 'faroe', file: 'Eurasian Oystercatcher (Haematopus ostralegus) (W HAEMATOPUS OSTRALEGUS R4 C7).ogg', start: 'loudest', length: 10 },
  { key: 'australia-kookaburra', room: 'australian-room', file: 'LaughingKookaburra.ogg', start: 'loudest', length: 14 },
  { key: 'nz-morepork', room: 'new-zealand-room', file: 'Morepork-song.wav', start: 'loudest', length: 12 },
  { key: 'railway-steam', room: 'railway-platform', file: 'Steam engine.ogg', start: 'loudest', length: 16 },
  { key: 'scrooge-bells', room: 'scrooge-room', file: 'AllSaintsChurchKirkbymoorsideCarrlion.ogg', start: 'loudest', length: 16 },
  // Other readers, heard and not seen (11 December 2026): pages leafed, a chair, a pencil, a dictionary.
  { key: 'readers-pages', room: 'main-library', file: 'Old book.ogg', start: 'loudest', length: 10 },
  { key: 'readers-chair', room: 'main-library', file: 'Creaky wooden swivel chair.ogg', start: 0, length: 6 },
  { key: 'readers-pencil', room: 'main-library', file: 'Pencil scratchings.ogg', start: 'loudest', length: 6 },
  { key: 'readers-dictionary', room: 'main-library', file: 'Looking up a word in the dictionary.ogg', start: 'loudest', length: 12 },
  // Beds, looped.
  // A quiet study room in a real library (TU Delft), very low under the hall.
  { key: 'reading-room-air', room: 'main-library', file: '20121112 TU Delft Library, quiet study room - general ambience - SoundCloud - el mar.ogg', start: 60, length: 30, loop: true },
  { key: 'celsus-cicadas', room: 'celsus-court', file: 'Cicada orni.ogg', start: 10, length: 20, loop: true },
  { key: 'mountain-cowbells', room: 'mountain', file: '457569 florianreichelt peaceful-sound-of-a-herd-of-cows-in-the-swiss-alps.wav', start: 3, length: 22, loop: true },
  { key: 'nights-fountain', room: 'nights-courtyard', file: 'Fountain in toulouse.ogg', start: 10, length: 20, loop: true },
  { key: 'crusoe-surf', room: 'crusoe-island', file: 'On a pebble beach.ogg', start: 5, length: 22, loop: true },
  // Tahiti (surveyed 11 December 2026): Commons has no reef surf, palms or birds of the islands that may be used, so
  // those are the library's own (the room's surf is Pitcairn's recording, further off; the gecko is synthesised). It
  // has one Tahitian song in the public domain: Ute, sung by Tefanake, Reia and Moratai on a Mareva record of 1950,
  // heard now and then from along the shore.
  // The trumpet call from St Mary's tower in Kraków, for the window of the Polish Reading Room (25 December 2026).
  { key: 'polish-hejnal', room: 'polish', file: 'Cracow trumpet signal.ogg', start: 0, length: 60, kbps: 48 },
  { key: 'tahiti-ute', room: 'tahiti', file: 'Ute (1950).ogg', start: 4, length: 45, kbps: 40 },
  // The library ladder (13 December 2026): Commons has no library ladder. Its ride is the wheels of a hand-lever rail
  // trolley in a railway depot (recorded for Work With Sounds), played a little faster, and the
  // stop at the end of the rail a squeaky hinge (both chosen from a survey, by their spectrograms).
  { key: 'ladder-roll', room: 'main-library', file: 'WWS Handleverrailtrolley.ogg', start: 'loudest', length: 9, highpass: 120 },
  { key: 'ladder-squeal', room: 'main-library', file: 'Squeaky door hinge.ogg', start: 'loudest', length: 3 },
  // Christmas (24 December 2026, christmas-sounds.js): carol singers outside the hall's north windows (the chorus of
  // the U.S. Army Band, works of the federal government), a sleigh going by, and four old records for the gramophone.
  { key: 'carol-wenceslas', room: 'main-library', file: 'U.S. Army Band - Good King Wenceslaus.ogg', start: 0, length: 75 },
  { key: 'carol-wassail', room: 'main-library', file: 'U.S. Army Band - Here We Come A-wassailing.ogg', start: 0, length: 58 },
  { key: 'carol-angels', room: 'main-library', file: 'U.S. Army Band - Angels We Have Heard on High.ogg', start: 0, length: 43 },
  { key: 'carol-rose', room: 'main-library', file: 'U.S. Army Band - Lo How a Rose.ogg', start: 0, length: 129 },
  { key: 'carol-silent-night', room: 'main-library', file: 'Silent Night (choral).ogg', start: 0, length: 149 },
  { key: 'christmas-sleigh', room: 'main-library', file: 'Sleigh bells.wav', start: 0, length: 10, highpass: 300 },
  { key: 'record-god-rest', room: 'main-library', file: 'God Rest You Merry, Gentlemen.ogg', start: 0, length: 235, kbps: 48 },
  { key: 'record-stille-nacht', room: 'main-library', file: 'Gruber - Schumann-Heink - Stille Nacht.ogg', start: 0, length: 229, kbps: 48 },
  { key: 'record-symphony', room: 'main-library', file: 'Christmas symphony (1912 sound recording).mp3', start: 0, length: 191, kbps: 48 },
  { key: 'record-shchedryk', room: 'main-library', file: 'Shchedryk\'s "Carol of the Bells" (1922).oga', start: 0, length: 76, kbps: 48 },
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

// The start (whole seconds) of the `length`-second stretch with the most sound in it, from the mean square of each second.
export function busiestWindow(energy, length) {
  if (energy.length <= length) return 0;
  let sum = 0, best = -1, at = 0;
  for (let i = 0; i < energy.length; i++) {
    sum += energy[i]; if (i >= length) sum -= energy[i - length];
    if (i >= length - 1 && sum > best) { best = sum; at = i - length + 1 }
  }
  return at;
}
function busiest(file, length) {
  const rate = 8000, pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-ac', '1', '-ar', String(rate), '-af', 'highpass=f=200', '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const samples = new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1))), energy = [];
  for (let s = 0; s + rate <= samples.length; s += rate) { let e = 0; for (let i = s; i < s + rate; i++) e += samples[i] * samples[i]; energy.push(e / rate) }
  const at = busiestWindow(energy, length);
  console.log(`   busiest ${length} s starts at ${at} s of ${energy.length}`);
  return at;
}

async function fetchOne(sound, manifest) {
  const data = await api({ ...INFO, titles: `File:${sound.file}` });
  const page = data.query?.pages?.[0], info = page?.imageinfo?.[0], meta = info?.extmetadata || {};
  if (!info) throw new Error(`${sound.key}: File:${sound.file} is not on Commons`);
  const licence = licenceOf(meta);
  if (!acceptable(licence)) throw new Error(`${sound.key}: ${licence} is not public domain, CC0 or CC BY`);
  const tmp = path.join(root, `.sound-${sound.key}`);
  let response;
  // Commons refuses quick runs of downloads (429): wait and try again.
  for (let attempt = 1; ; attempt++) {
    response = await fetch(info.url, { headers: HEADERS });
    if (response.ok || response.status !== 429 || attempt >= 5) break;
    await new Promise(r => setTimeout(r, 15000 * attempt));
  }
  if (!response.ok) throw new Error(`${sound.key}: ${response.status} downloading ${info.url}`);
  await writeFile(tmp, Buffer.from(await response.arrayBuffer()));
  const length = sound.length || 8;
  if (sound.start === 'loudest') sound = { ...sound, start: busiest(tmp, length) };
  const out = path.join(OUT, `${sound.key}.ogg`), fade = Math.min(1.5, length / 6);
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
    // A recording already cut as described is left alone (FORCE=1 cuts them all again).
    const had = manifest[sound.key], done = had && had.file === sound.file && (sound.start === 'loudest' || had.start === (sound.start || 0)) && had.length === (sound.length || 8);
    if (sound.file && done && !process.env.FORCE) { try { await readFile(path.join(OUT, `${sound.key}.ogg`)); console.log(`${sound.key}: already fetched`); continue } catch {} }
    try { if (sound.file) await fetchOne(sound, manifest); else await survey(sound) }
    catch (error) { failed++; console.log(`!! ${error.message}`) }
  }
  if (Object.keys(manifest).length) await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  if (failed) process.exit(1);
}
if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) main();
