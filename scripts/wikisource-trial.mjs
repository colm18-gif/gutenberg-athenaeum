// Reads a Wikisource book exactly as the New books workflow would (scripts/wikisource.mjs), without shelving it, and
// prints what came out: whether the author check passed, the author pages the book links to, its length, and its
// opening, a stretch from the middle and its end, so a new Wikisource (or a doubtful page) can be judged before a book
// is added to data/new-books.js. Run by the Catalogue lookup workflow for each line of scripts/catalog-queries.txt of the
// form
//   ws-try@<lang> <page> ; <author as it would be shelved>
// (5 December 2026, for Basque Wikisource). It changes nothing in the repository.
import {readFileSync} from 'node:fs';
import {parse,htmlToText,fetchWikisource,WIKISOURCE_LANGUAGES} from './wikisource.mjs';

const lines=readFileSync(new URL('catalog-queries.txt',import.meta.url),'utf8').split('\n').map(l=>l.trim()).filter(l=>/^ws-try(@[a-z-]+)?\s/.test(l));
const squash=s=>s.replace(/\s+/g,' ').trim();
for(const line of lines){
  const m=line.match(/^ws-try(?:@([a-z-]+))?\s+(.+?)\s*;\s*(.+)$/);
  console.log(`\n== ${line}`);
  if(!m){console.log('  write it as: ws-try@<lang> <page> ; <author>');continue}
  const [,lang='uk',page,author]=m;
  if(!WIKISOURCE_LANGUAGES[lang]){console.log(`  no Wikisource set up for ${lang}: one of ${Object.keys(WIKISOURCE_LANGUAGES).join(', ')}`);continue}
  try{
    const root=await parse(page,lang);
    if(!root){console.log('  not found');continue}
    const {links}=htmlToText(root.html),prefix=WIKISOURCE_LANGUAGES[lang].author+':';
    console.log(`  page: ${root.title}`);
    console.log(`  author pages linked: ${[...new Set(links.filter(l=>l.title.startsWith(prefix)).map(l=>l.title))].join(', ')||'none'}`);
    console.log(`  categories: ${root.categories.slice(0,12).join(', ')||'none'}`);
    const found=await fetchWikisource(page,author,lang,s=>console.log(s));
    if(!found){console.log('  NOT TAKEN (see the line above)');continue}
    const {body}=found,words=(body.match(/\p{L}+/gu)||[]).length,paras=body.split(/\n\s*\n/).filter(p=>p.trim());
    console.log(`  TAKEN from ${found.page}: ${body.length} characters, ${words} words, ${paras.length} paragraphs`);
    const heads=paras.filter(p=>p.length<60).slice(0,30).map(squash);
    console.log(`  short lines (headings?): ${heads.join(' | ')}`);
    console.log(`  opening: ${squash(body.slice(0,700))}`);
    const mid=Math.floor(body.length/2);console.log(`  middle: ${squash(body.slice(mid,mid+500))}`);
    console.log(`  end: ${squash(body.slice(-500))}`);
  }catch(error){console.log(`  failed: ${error.message}`)}
}
