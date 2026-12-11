// Books from the Internet Archive's scans, for the shelves whose language Project Gutenberg and Wikisource barely
// have: the Irish Room's books in Irish (Foras na Gaeilge's suggestion, December 2026) and the Faroe Islands' first
// book in Faroese (the National Library of the Faroe Islands' suggestion, Hammershaimb's Færøsk anthologi).
//
// A book in data/new-books.js may be given as 'ia:<identifier>' (or 'ia:<language>:<identifier>') instead of a Gutenberg number. Its text is the one
// the Archive read by machine from the scan (its _djvu.txt), so it has the scan's errors in it: the header says so,
// and so must the book's librarian's note. The Archive's record must give a date of 1929 or earlier (public domain in
// the United States); its author must be named in the record or on the book's opening pages; and the record's
// language must be the book's. Whether the author has been dead seventy years, as Ireland and Europe ask, is checked
// by hand before a book is listed. Google's notice at the front of its scans, "Digitized by Google" at the foot of each
// page, page numbers and running heads are taken out; words broken at the end of a line are joined.
//
// An identifier may be followed by '#' and a phrase: the text then starts at the first line that begins with it
// (to leave out a long English preface, say); '#start|end' also stops it at the first later line that begins with
// the second (to leave out a glossary bound in with the texts). The text is kept like a Gutenberg one, with a short header naming the
// Archive, under a stable number of its own from 930000, clear of Gutenberg's, Wikisource's (950000) and the
// library's own (900000, 940000).
import {setTimeout as sleep} from 'node:timers/promises';

const USER_AGENT='LibraryAfterDark/1.0 (https://libraryafterdark.space; free public-domain library)';
export const LAST_YEAR=1929;
// The Archive's language names and codes, and the language each stands for.
const LANGUAGES={ga:{name:'Irish',match:/\b(irish|gle|gai|gaelic|ga)\b/i},fo:{name:'Faroese',match:/\b(faroese|fao|faeroese|færøsk)\b/i},
  en:{name:'English',match:/\b(english|eng|en)\b/i},da:{name:'Danish',match:/\b(danish|dan|da)\b/i}};
export const ARCHIVE_LANGUAGES=Object.fromEntries(Object.entries(LANGUAGES).map(([k,v])=>[k,v.name]));

export const isArchive=id=>typeof id==='string'&&id.startsWith('ia:');
// 'ia:<identifier>', or 'ia:<language>:<identifier>' for a book in a language its room is not (the Faroese anthology
// in the Faroe Islands' English room).
const parts=id=>id.slice(3).match(/^(?:([a-z]{2}):)?([^#]+)(?:#(.*))?$/)||[];
export const archiveLanguage=id=>parts(id)[1]||'';
export const archiveIdentifier=id=>(parts(id)[2]||'').trim();
export const archiveStart=id=>(parts(id)[3]||'').split('|')[0].trim();
export const archiveEnd=id=>(parts(id)[3]||'').split('|')[1]?.trim()||'';
// '#start|end|only' keeps only the pages in the book's own language (Hyde's tales, printed facing Dottin's French).
export const archiveOnly=id=>(parts(id)[3]||'').split('|')[2]?.trim()==='only';
// A stable number for an identifier: the same scan always gets the same number.
export function archiveId(identifier){let h=2166136261;for(const ch of identifier){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return 930000+h%9999}
export const archiveUrl=identifier=>`https://archive.org/details/${encodeURIComponent(identifier)}`;
export const isArchiveText=(text,title)=>/^Source: Internet Archive, /m.test(text||'')&&(text.match(/^Title: (.*)$/m)?.[1]||'')===title;

async function get(url,log){
  for(let attempt=1;attempt<=4;attempt++){
    try{const r=await fetch(url,{headers:{'User-Agent':USER_AGENT},signal:AbortSignal.timeout(60000)});if(r.ok)return r;if(r.status===404)return null;log?.(`  ${url}: ${r.status}`)}
    catch(error){log?.(`  ${url}: ${error.message}`)}
    await sleep(3000*attempt);
  }
  return null;
}

// The text read from a scan: the whole book's _djvu.txt, or, where a library uploaded its pages one by one (Ancient
// Tahiti, from the Hawaii State Library's scan), every numbered page's .txt in order, joined with form feeds as djvu.txt is.
async function scanText(identifier,record,log){
  const files=record.files||[],at=name=>`https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(name)}`;
  const file=files.find(f=>/_djvu\.txt$/.test(f.name));
  if(file){const t=await get(at(file.name),log);return t?await t.text():null}
  const pages=files.map(f=>f.name).filter(name=>/^\d+\.txt$/.test(name)).sort((a,b)=>parseInt(a)-parseInt(b));
  if(!pages.length){log(`  ${identifier}: no text read from the scan`);return null}
  const texts=new Array(pages.length);let next=0,missing=0;
  await Promise.all(Array.from({length:6},async()=>{while(next<pages.length){const i=next++;const t=await get(at(pages[i]),log);if(t)texts[i]=await t.text();else{texts[i]='';missing++}}}));
  log(`  ${identifier}: read page by page, ${pages.length} pages${missing?`, ${missing} missing`:''}`);
  if(missing>pages.length/20){log(`  ${identifier}: too many pages missing`);return null}
  return texts.join('\f');
}

const flat=v=>Array.isArray(v)?v.join('; '):String(v??'');
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const lastWord=author=>norm(author.replace(/\s*\(.*\)\s*$/,'')).split(/[\s.]+/).filter(Boolean).pop()||'';

// The scan's text, cleaned. Exported for the test.
const PAGE='\u0001';
// Common words, to tell a page's language.
const COMMON={ga:'agus an na ar do go is le sé sí siad bhí tá ag ann ach gan nach mar ó sin seo iad mé tú é í air leis chum ní gur cad dubhairt nuair raibh',
  fo:'og í tað hann hon teir var við av til um sum so ikki eg tú ið fyri á tey hevði',
  fr:'le la les de des et un une est il elle qui que dans pour pas au du se sur ne son sa ses lui avec était fut',
  en:'the and of to in that it was he for with his as on be at by this had not are but from or have which',
  da:'og i at en et det han hun de var er med til af på om som så ikke der for den jeg have',
  de:'und der die das in zu den nicht von sie ist des sich mit dem dass er es ein ich auf'};
const COMMON_SETS=Object.fromEntries(Object.entries(COMMON).map(([k,v])=>[k,new Set(v.split(' '))]));
export function pageLanguage(page,language,least=20){
  const words=(page.toLowerCase().match(/\p{L}+/gu)||[]);if(words.length<least)return null;
  // Words both languages use (og, at, i…) count for neither.
  const own=COMMON_SETS[language]||new Set(),score=k=>words.filter(w=>COMMON_SETS[k].has(w)&&!(k!==language&&own.has(w))).length;
  let best=language,top=score(language);for(const k of Object.keys(COMMON))if(k!==language){const n=score(k);if(n>top*1.5&&n>=4){best=k;top=n}}
  return best;
}

export function cleanScanText(raw,start='',end='',{language='',only=false}={}){
  let text=String(raw||'').replace(/\r/g,'').replace(/\f/g,'\n'+PAGE+'\n').replace(/[ \t]{2,}/g,' ');
  // Google's notice at the front of its scans (in English, and sometimes again in German), up to its last address.
  const head=text.slice(0,12000),notice=[...head.matchAll(/books\s*\.\s*[gq][o0]{2}[gq]le\s*\.\s*(com|de)\s*\S*/gi)].pop();
  if(notice&&/digital copy of a book|digitale Kopie eines Buches|Google/i.test(head.slice(0,notice.index)))text=text.slice(notice.index+notice[0].length);
  let lines=text.split('\n');
  const pageNumber=line=>/^\s*[\[(]?\s*([0-9]{1,4}|[ivxlcdm]{1,7})\s*[\])]?\s*\.?\s*$/i.test(line);
  const google=line=>/^.{0,30}Google\s*$/.test(line)||/^\s*(Digiti[sz]ed\s+by\b|Google\s*$|[\^VLJ]?j?[O0]{2}[Q§g][Il1]?[Ce]?\s*$)/i.test(line)||/\b[VLJ]j?OOQ[lI1]?[Ce]\b/.test(line);
  // Running heads: a short line that comes back on page after page, beside a page number or with one in it.
  const key=line=>norm(line).replace(/[0-9ivxlcdm]+\b/g,' ').replace(/[^\p{L}]+/gu,' ').trim();
  const nearNumber=i=>[i-2,i-1,i+1,i+2].some(j=>lines[j]!==undefined&&pageNumber(lines[j]));
  const counts=new Map();
  const numbered=line=>/\d/.test(line)||/^\s*[IVXLCDM]{1,7}\.?\s+\S|\S\s+[IVXLCDM]{1,7}\.?\s*$/.test(line);
  lines.forEach((line,i)=>{if(line.trim().length>60||pageNumber(line))return;const k=key(line);if(k.length<3)return;if(numbered(line)||nearNumber(i))counts.set(k,(counts.get(k)||0)+1)});
  // What is taken out at the head or foot of a page marks where one page ends and the next begins.
  lines=lines.map((line,i)=>{if(google(line)||pageNumber(line))return PAGE;if(line.trim().length<=60&&(numbered(line)||nearNumber(i))&&(counts.get(key(line))||0)>=4)return PAGE;return line});
  let pages=lines.join('\n').split(new RegExp(`\\n?${PAGE}\\n?`));
  // Not every page's end is marked, so each paragraph is judged by its own words; one too short to tell goes with the
  // paragraph before it.
  if(only&&language){let keep=true;pages=pages.map(page=>page.split(/\n[ \t]*\n/).filter(block=>{const found=pageLanguage(block,language,12);if(found)keep=found===language;return keep}).join('\n\n'))}
  text=pages.join('\n');
  // A word broken at the end of a line is one word.
  // (Not Irish's emphatic endings, which keep their hyphen: mbeinn-se, mo leabhar-sa.)
  text=text.replace(/(\p{L})[-¬]\n[ \t]*(\p{Ll}+)/gu,(m,a,b)=>/^(se|sa|san|sean|si|ne|na|sin|so)$/.test(b)?`${a}-${b}`:a+b);
  // The numbers an edition prints beside every fifth line of verse are not the poem's.
  text=text.replace(/^[ \t]*(\d{1,4})[ \t]+(?=[\p{L}'’‘"“«(])/gmu,(m,n)=>+n%5===0?'':m).replace(/(?<=[\p{L},.;:!?'’])[ \t]+(\d{1,4})[ \t]*$/gmu,(m,n)=>+n%5===0?'':m);
  if(start){const at=text.split('\n').findIndex(line=>line.trim().startsWith(start));if(at>0)text=text.split('\n').slice(at).join('\n')}
  if(end){const lines=text.split('\n'),at=lines.findIndex((line,i)=>i>0&&line.trim().startsWith(end));if(at>0)text=lines.slice(0,at).join('\n')}
  return text.replace(/[ \t]+\n/g,'\n').replace(/\n{4,}/g,'\n\n\n').trim();
}

// How cleanly the scan was read: the share of characters that are neither letters, spaces nor ordinary punctuation,
// and of one- and two-letter "words" (which is how badly read type usually shows).
export function noise(text){
  const sample=text.slice(0,200000),chars=[...sample],odd=chars.filter(c=>!/[\p{L}\s.,;:!?'"’‘“”«»()\-–—0-9&]/u.test(c)).length;
  const words=sample.match(/\p{L}+/gu)||[],short=words.filter(w=>w.length<=2&&!/^(a|á|ó|é|i|í|ú|an|na|ar|do|go|is|le|sé|sí|ag|mé|tú|é|í|dá|ná|nó|ní|of|to|in|it|he|be|at|by|on|or|as|we|so|no|me|my|og|at|um|ið|er|tá|so|eg|vit|hin|tað|ein|var|við|á|í|av|úr)$/i.test(w)).length;
  return {odd:odd/Math.max(1,chars.length),short:short/Math.max(1,words.length)};
}

// The book: its record checked, its text read and cleaned. Null when it does not pass.
export async function fetchArchive(id,{title,author,language},log=console.log){
  const identifier=archiveIdentifier(id),lang=LANGUAGES[language];
  const r=await get(`https://archive.org/metadata/${encodeURIComponent(identifier)}`,log);if(!r){log(`  ${identifier}: no record`);return null}
  const record=await r.json(),m=record.metadata||{};
  const year=+(String(flat(m.year)||flat(m.date)).match(/\b(1[4-9]\d\d)\b/)?.[1]||NaN);
  log(`  ${identifier}: “${flat(m.title)}”, ${flat(m.creator)||'no creator'}, ${flat(m.date)||flat(m.year)||'no date'}, language ${flat(m.language)||'not given'}${flat(m.volume)?', volume '+flat(m.volume):''}`);
  if(!(year<=LAST_YEAR)){log(`  ${identifier}: not dated ${LAST_YEAR} or earlier`);return null}
  // A language named in the list itself ('ia:fo:…') stands even where the record gives another (a Faroese book with a
  // Danish preface may be catalogued as Danish); otherwise the record must agree with the room.
  if(lang&&!lang.match.test(flat(m.language))){if(archiveLanguage(id))log(`  ${identifier}: the record gives ${flat(m.language)||'no language'}; listed as ${lang.name}`);else{log(`  ${identifier}: the record's language is not ${lang.name}`);return null}}
  const raw=await scanText(identifier,record,log);if(raw==null)return null;
  const who=lastWord(author);
  if(!norm(flat(m.creator)).includes(who)&&!norm(raw.slice(0,30000)).includes(who)){log(`  ${identifier}: ${author} is named neither in the record nor on the opening pages`);return null}
  const body=cleanScanText(raw,archiveStart(id),archiveEnd(id),{language,only:archiveOnly(id)}),n=noise(body);
  log(`  ${identifier}: ${body.length} characters; ${(n.odd*100).toFixed(1)}% odd characters, ${(n.short*100).toFixed(1)}% short fragments`);
  log(`  sample: ${body.slice(Math.floor(body.length/2),Math.floor(body.length/2)+400).replace(/\s+/g,' ')}`);
  return {identifier,year,body,noise:n,recordTitle:flat(m.title)};
}

export function archiveText({title,author,language,identifier,year,body}){
  return `Title: ${title}\nAuthor: ${author}\nLanguage: ${LANGUAGES[language]?.name||language}\nSource: Internet Archive, ${archiveUrl(identifier)}\n`+
    `Rights: Public domain (the Archive dates the scanned book ${year}). The text was read by machine from the scan and has not been proofread: it keeps the scan's errors.\n\n`+
    `*** START OF THE INTERNET ARCHIVE TEXT: ${title.toUpperCase()} ***\n\n${body}\n\n*** END OF THE INTERNET ARCHIVE TEXT ***\n`;
}
