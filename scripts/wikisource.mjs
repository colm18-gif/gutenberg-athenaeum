// Books from Wikisource, for the rooms whose language Project Gutenberg barely has (the Ukrainian Reading Room; the
// Spanish room's books Gutenberg lacks; the Indian room's in Bengali, 29 November 2026; Basque, 5 December 2026).
//
// A book in data/new-books-wing.js may be given as 'ws:<page title>' instead of a Gutenberg number. Its text is
// read through Wikisource's own API: the page itself and, when the page is a table of contents, each of its chapter
// subpages in order. The page must link to its author's page (Автор:…), so a book is never taken from the wrong
// writer. Wikisource's navigation, the editors' notes and prefaces, and anything marked not for export are left out.
// The text is kept like a Gutenberg one, with a short header naming Wikisource as its source, and a stable number of
// its own (from 950000, well clear of Gutenberg's) so the reader and the book pages can treat it as any other book.
import {setTimeout as sleep} from 'node:timers/promises';

export const WIKISOURCE_LANGUAGES={uk:{name:'Ukrainian',host:'uk.wikisource.org',author:'Автор',credit:'Текст з Вікіджерел (uk.wikisource.org), суспільне надбання.',
    editorial:/^(Примітки|Пояснення|Вступне слово|Від редакції|Від видавництва|Передмова редактора|Література|Зміст|Словничок|Словник|Коментарі|Додатки|Біографія|Життєпис)$|аналіз|вступна стаття|критичн/i,
    licence:/^(Ця робота|Цей твір|Робота|Автор помер) .*(суспільному надбанні|авторське право)|\(дата URAA\)/},
  // English Wikisource, for the poems of the anthology (scripts/anthology.mjs).
  en:{name:'English',host:'en.wikisource.org',author:'Author',credit:'Texts from Wikisource (en.wikisource.org), in the public domain.',
    editorial:/^(Notes|Endnotes|Footnotes|Contents|Table of Contents|Index|Editor's (preface|introduction|note)|Transcriber's note)$/i},
  // Spanish Wikisource, for the Spanish Reading Room's books Gutenberg lacks (Isaacs's María, Silva's poems).
  es:{name:'Spanish',host:'es.wikisource.org',author:'Autor',credit:'Texto de Wikisource (es.wikisource.org), de dominio público.',
    editorial:/^(Notas|Índice|Indice|Contenido|Tabla de contenido|Nota del editor|Nota de los editores|Advertencia del editor|Estudio preliminar|Bibliografía|Juicio crítico)$/i,
    licence:/^(Esta obra|Este texto) .*(dominio público|derechos de autor)/i},
  // Basque Wikisource (Wikiteka), for a Basque room (5 December 2026): Gutenberg has no books in Basque. Its author pages
  // are Egilea:…, and its classics (Etxepare, Axular, Agirre's novels) are whole books proofread page by page.
  eu:{name:'Basque',host:'eu.wikisource.org',author:'Egilea',credit:'Testua Wikitekatik (eu.wikisource.org), jabari publikoan.',
    editorial:/^(Oharrak|Aurkibidea|Edukiak|Edukia|Bibliografia|Argitaratzailearen oharra)$/i,
    // Its contents pages may link a chapter as "Garoa - Agerpenak", a redirect to the subpage "Garoa/Agerpenak".
    chapterLinks:[' - ']},
  // Polish Wikisource (Wikiźródła), for the Polish Reading Room (25 December 2026).
  pl:{name:'Polish',host:'pl.wikisource.org',author:'Autor',credit:'Tekst z Wikiźródeł (pl.wikisource.org), w domenie publicznej.',
    editorial:/^(Spis treści|Spis rzeczy|Spis rozdziałów|Przypisy|Objaśnienia|Errata|Omyłki druku|Okładka|Całość|Reklamy)$/i,
    licence:/^(Tekst jest własnością publiczną|Tekst lub tłumaczenie|Ten utwór|Tłumaczenie jest własnością).*/i},
  // Irish has no Wikisource of its own: its books are kept on the old many-languaged one, wikisource.org (25 December 2026,
  // for the Irish Room's shelf in Irish, at a librarian's suggestion). Its author pages and notices are in English.
  ga:{name:'Irish',host:'wikisource.org',author:'Author',credit:'Téacs ó Vicífhoinse (wikisource.org), san fhearann poiblí.',
      editorial:/^(Clár|Clár an Leabhair|An Clár|Innéacs|Contents|Nótaí|Notes|Earráidí|Errata)$/i,
    licence:/^(This work|The author died|This author) .*(public domain|copyright|died)/i},
  // Bengali Wikisource (উইকিসংকলন), for the Indian room's books in Bengali (Gutenberg has none).
  bn:{name:'Bengali',host:'bn.wikisource.org',author:'লেখক',credit:'উইকিসংকলন (bn.wikisource.org) থেকে নেওয়া পাঠ, পাবলিক ডোমেইনে।',
    editorial:/^(সূচিপত্র|সূচী|সূচি|টীকা|টীকা ও টিপ্পনী|পাদটীকা|গ্রন্থপরিচয়|সম্পাদকের নিবেদন|প্রকাশকের নিবেদন)$/,
    licence:/(পাবলিক ডোমেইন|সর্বজনীন অধিকারভুক্ত|কপিরাইট).*(এই কর্ম|এই রচনা|লেখক)|(এই কর্ম|এই রচনা).*(পাবলিক ডোমেইন|কপিরাইট)/},
  // Arabic Wikisource (ويكي مصدر), for the House of Wisdom's books in Arabic (6 December 2026): Gutenberg has almost none.
  // Its author pages are مؤلف:…; the text is right to left, which the reader and the book pages honour (`dir`).
  ar:{name:'Arabic',host:'ar.wikisource.org',author:'مؤلف',credit:'نص من ويكي مصدر (ar.wikisource.org)، في الملكية العامة.',
    editorial:/^(فهرس|الفهرس|فهرس المحتويات|المحتويات|هوامش|الهوامش|حواشي|الحواشي|ملاحظات|مقدمة المحقق|مقدمة الناشر|كلمة الناشر|تقديم|المراجع|المصادر)$/,
    licence:/(الملكية العامة|حقوق (النشر|الطبع)).*(هذا العمل|هذا النص|المؤلف)|(هذا العمل|هذا النص).*(الملكية العامة|حقوق (النشر|الطبع))/}};
const USER_AGENT='LibraryAfterDark/1.0 (https://libraryafterdark.space; free public-domain library)';
// Subpages that are the edition's editors speaking, not the book: each Wikisource's own words for them.
const editorialFor=lang=>WIKISOURCE_LANGUAGES[lang]?.editorial||/^$/;
// Wikisource's own licence notices, repeated on every chapter page, are not the book (any language's: they never
// match a line of a book).
const LICENCES=Object.values(WIKISOURCE_LANGUAGES).map(l=>l.licence).filter(Boolean);
const isLicence=line=>LICENCES.some(re=>re.test(line));

export const isWikisource=id=>typeof id==='string'&&id.startsWith('ws:');
export const wikisourcePage=id=>id.slice(3);
// A stable number for a Wikisource page: the same page always gets the same number.
export function wikisourceId(page){let h=2166136261;for(const ch of page){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0}return 950000+h%49999}
export const wikisourceUrl=(page,lang='uk')=>`https://${WIKISOURCE_LANGUAGES[lang].host}/wiki/${encodeURIComponent(page.replace(/ /g,'_')).replace(/%2F/g,'/')}`;

const ENTITIES={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',shy:'',ndash:'–',mdash:'—',laquo:'«',raquo:'»',hellip:'…',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',bdquo:'„'};
const decode=s=>s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):parseInt(e.slice(1),10)):ENTITIES[e.toLowerCase()]??m);
const SKIP_CLASS=/\b(ws-noexport|noprint|ws-header|headertemplate|mw-editsection|reference|references|mw-references-wrap|navbox|metadata|catlinks|licensetpl|licenseContainer|mw-cite-backlink|toc|pagenum|ws-pagenum|mw-empty-elt|sisterproject)\b/;
// Of what is left out of the text, only Wikisource's own navigation is left out of the chapters too: a table of
// contents is not text, but its links are the book's chapters.
const NAV_CLASS=/\b(ws-header|headertemplate|navbox|catlinks|licensetpl|licenseContainer|sisterproject|metadata)\b/;
const SKIP_TAG=/^(style|script|sup|noscript|figure)$/;
const VOID=/^(br|hr|img|input|meta|link|wbr|col|area|base|source|track)$/;
const BLOCK=/^(p|div|h[1-6]|li|dd|dt|tr|blockquote|center|pre|table|ul|ol|dl|section)$/;

// Wikisource's rendered HTML to plain text, and the links it holds, in the order they appear. The page's header
// (with its author link) is read for links but left out of the text.
export function htmlToText(html){
  const out=[],links=[],stack=[];let skipDepth=0,navDepth=0;
  const re=/<(\/?)([a-zA-Z0-9]+)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|<!--[\s\S]*?-->|([^<]+)/g;let m;
  while((m=re.exec(html))){
    if(m[5]!==undefined){if(!skipDepth)out.push(decode(m[5]).replace(/[ \t\r\n]+/g,' '));continue}
    if(!m[2])continue;
    const closing=m[1]==='/',tag=m[2].toLowerCase(),attrs=m[3]||'',selfClose=m[4]==='/'||VOID.test(tag);
    if(closing){
      // Close back to the matching tag, however sloppy the markup.
      for(let i=stack.length-1;i>=0;i--)if(stack[i].tag===tag){while(stack.length>i){const e=stack.pop();if(e.skip)skipDepth--;if(e.nav)navDepth--}break}
      if(!skipDepth&&BLOCK.test(tag))out.push(tag==='p'||/^h/.test(tag)?'\n\n':'\n');
      continue;
    }
    if(tag==='a'){const title=attrs.match(/\btitle="([^"]*)"/)?.[1],href=attrs.match(/\bhref="([^"]*)"/)?.[1]||'';if(title&&href.startsWith('/wiki/'))links.push({title:decode(title),header:navDepth>0})}
    if(tag==='br'){if(!skipDepth)out.push('\n');continue}
    if(selfClose)continue;
    const cls=attrs.match(/\bclass="([^"]*)"/)?.[1]||'',id=attrs.match(/\bid="([^"]*)"/)?.[1]||'';
    const skip=SKIP_TAG.test(tag)||SKIP_CLASS.test(cls)||/^(headertemplate|toc|catlinks)$/.test(id);
    const nav=NAV_CLASS.test(cls)||id==='headertemplate';stack.push({tag,skip,nav});if(skip)skipDepth++;if(nav)navDepth++;
    if(!skipDepth&&BLOCK.test(tag))out.push(/^h/.test(tag)||tag==='p'?'\n\n':'\n');
  }
  const text=out.join('').split('\n').map(line=>line.replace(/\s+/g,' ').trim()).filter(line=>!isLicence(line)).join('\n').replace(/\n{3,}/g,'\n\n').trim();
  return {text,links};
}

export async function api(params,lang){
  const url=`https://${WIKISOURCE_LANGUAGES[lang].host}/w/api.php?`+new URLSearchParams({format:'json',formatversion:'2',...params});
  for(let attempt=0;attempt<5;attempt++){
    // Wikimedia answers a client that asks too fast with 429: wait as long as it says before asking again.
    let wait=2000*(attempt+1);
    try{await sleep(400);const r=await fetch(url,{headers:{'User-Agent':USER_AGENT},signal:AbortSignal.timeout(60000)});if(r.ok)return await r.json();
      if(r.status===429||r.status===503){const after=Number(r.headers.get('retry-after'));wait=Math.min(120000,after>0?after*1000:10000*2**attempt)}}catch(error){}
    await sleep(wait);
  }
  return null;
}
export async function parse(page,lang){const j=await api({action:'parse',page,prop:'text|categories',redirects:'1',disableeditsection:'1',disabletoc:'1'},lang);if(!j?.parse)return null;return {title:j.parse.title,html:j.parse.text,categories:(j.parse.categories||[]).map(c=>c.category)}}

const norm=s=>s.normalize('NFC').toLowerCase().replace(/[’'ʼ`]/g,'').replace(/\s+/g,' ').trim();
// The author as shelved ("Тарас Шевченко", "Григорій Квітка-Основ'яненко"): their page must be linked from the book.
export function byAuthor(links,categories,author,lang){
  // A folk tale has no author's page: shelved as "Українська народна казка" (or another folk form), it is taken when the
  // page is filed as folk work, or links to Wikisource's page for Ukrainian folk work.
  if(/^українська народна/i.test(author.trim()))return categories.some(c=>/народн|фольклор/i.test(c))||links.some(l=>/народна творчість|народні казки/i.test(l.title));
  const want=norm(author.replace(/\s*\(.*\)\s*$/,'')),last=want.split(' ').pop(),prefix=norm(WIKISOURCE_LANGUAGES[lang].author+':');
  const named=links.map(l=>norm(l.title)).filter(t=>t.startsWith(prefix)).map(t=>t.slice(prefix.length));
  return named.some(name=>name===want||name.split(' ').includes(last)||name.endsWith(' '+last)||name===last)||categories.some(c=>norm(c.replace(/_/g,' ')).includes(last));
}

// Folk tales whose pages link neither to an author nor to a folk-work page, checked by hand (the Catalogue lookup of
// 3 November 2026): the children's collection Баю-баю's own Рукавичка and Пан Коцький, and Котигорошко.
// Collections whose front page holds only a preface or a contents, with their tales in the book's own order (Franko's
// numbered preface; the 1920 collection's ЗМІСТ). A tale missing from Wikisource is left out and said so in the log.
export const COLLECTIONS={
  // Yeats in Polish (Lwów, 1925): the front page reaches only the translator's preface; the stories stand on pages of their own.
  'Opowiadania o Hanrahanie Rudym; Tajemnicza róża; Rosa alchemica':{base:'',tales:['Hanrahan Rudy','Kręcenie powrósła','Hanrahan i Kasieńka, córka Hoolihana','Klątwa Hanrahana Rudego','Widzenie Hanrahana','Śmierć Hanrahana','Dedykacja A. E.','Do róży tajemniczej','Ukrzyżowanie powsinogi','Głos róży','Mądrość króla','Śródwiośnie','Klątwa płomyków i cieni','Starcy z przedświtu','Gdzie nic niema, tam jest Bóg','Rosa alchemica/I','Rosa alchemica/II','Rosa alchemica/III','Rosa alchemica/IV','Rosa alchemica/V']},
  // Cheremshyna's Верховина (Kraków, 1940): its front page is the edition's introduction, so the book is read from its
  // title story on, then the other four. The edition's order is not known here: they follow the year's feasts.
  'Верховина і інші оповідання/Верховина':{base:'Верховина і інші оповідання/',tales:['Коляда','Писанки','На Купала — на Івана','Ласка']},
  'Коли ще звірі говорили':{base:'Твори (Франко, 1956–1962)/7/',tales:['Осел і Лев','Старе добро забувається','Лисичка і Журавель','Лисичка і Рак','Лис і Дрозд','Заяць і Їжак','Королик і Ведмідь','Вовк війтом','Заяць і Ведмідь','Ворона і Гадюка','Три міхи хитрощів','Вовк, Лисиця і Осел','Лисичка-черничка','Мурко й Бурко','Лисичка кума','Війна між Псом і Котом','Фарбований Лис','Ворони і Сови','Як звірі правувалися з людьми','Байка про байку']},
  'Українські народні казки (1920)':{base:'Українські народні казки (1920)/',tales:['Рись-мати','Брат і сестра в лісі','Попович Ясат','Летючий корабель','Царівна-жаба','Про царенка Йвана та чортову дочку','Убогий та багатий і дівка-чорнявка','Безщасний Данило й розумна жінка','Правда та Неправда','Гордий царь']}
};
export const FOLK_PAGES=new Set(['Баю-баю/Рукавичка','Баю-баю/Пан Коцький','Котигорошко']);

// A page with no header (Одержима is bare text, with no link to anyone) is taken when the author's own page lists it.
async function listedByAuthor(title,author,lang){
  if(/^українська народна/i.test(author.trim()))return false;
  const name=author.replace(/\s*\(.*\)\s*$/,'').trim(),j=await api({action:'parse',page:`${WIKISOURCE_LANGUAGES[lang].author}:${name}`,prop:'links',redirects:'1'},lang);
  return !!j?.parse?.links?.some(l=>l.ns===0&&norm(l.title)===norm(title));
}

// The whole book: the page, and its chapters when the page is only a table of contents.
export async function fetchWikisource(page,author,lang='uk',say=()=>{}){
  const root=await parse(page,lang);if(!root){say(`  ${page}: not found on Wikisource`);return null}
  const first=htmlToText(root.html);
  if(!(FOLK_PAGES.has(page)&&/^українська народна/i.test(author.trim()))&&!byAuthor(first.links,root.categories,author,lang)&&!await listedByAuthor(root.title,author,lang)){say(`  ${root.title}: does not name ${author} as its author`);return null}
  async function read(title,got){
    const parts=[],seen=new Set([title]);
    // A page's own subpages, wherever it links them (a table of contents, or the header's "next"); `direct` keeps
    // only its immediate chapters, not theirs.
    const seps=['/',...(WIKISOURCE_LANGUAGES[lang]?.chapterLinks||[])];
    const take=(links,prefix,direct=false)=>{const found=[];for(const l of links){const sep=seps.find(x=>l.title.startsWith(prefix+x));if(!sep||seen.has(l.title)||seen.has(prefix+'/'+l.title.slice(prefix.length+sep.length)))continue;const rest=l.title.slice(prefix.length+sep.length);
      if(direct&&rest.includes('/')||editorialFor(lang).test(rest.split('/').pop()))continue;seen.add(l.title);found.push(l.title)}return found};
    async function collect(prefix,{text,links},depth){
      const kids=depth<2?take(links,prefix):[];
      // A table of contents or a title page is mostly links; a chapter is mostly text. A printed contents' dot leaders
      // (". . . . 12") are not text: Krymsky's Пальмове гилля has 24,000 characters of them.
      const words=text.replace(/(?:\.\s*){3,}/g,' ').replace(/\s+/g,' ').length;
      if(kids.length&&(words<4000||words<kids.length*400)){
        if(depth===0&&text.trim())parts.push(text.trim());// the book's own front page: title, preface or prologue
        const queue=[...kids];
        while(queue.length&&parts.length<600){const kid=queue.shift(),p=await parse(kid,lang);if(!p)continue;const g=htmlToText(p.html);
          // Chapters that link only to the next one are read in that order.
          queue.unshift(...take(g.links,prefix,true));
          seen.add(p.title);const heading=p.title.split('/').pop(),mark=parts.length;parts.push(heading);await collect(p.title,g,depth+1);
          // No heading of ours where there is nothing under it, or where the chapter opens with its own ("I" before "I.").
          const own=(parts[mark+1]||'').split('\n')[0],bare=t=>norm(t).replace(/[^\p{L}\p{N}]+/gu,'');if(parts.length===mark+1||bare(own).startsWith(bare(heading)))parts.splice(mark,1)}
        return}
      if(text.trim())parts.push(text.trim());
    }
    await collect(title,got,0);return parts.join('\n\n\n').trim();
  }
  let book=root.title,body=await read(root.title,first);
  // A page that only lists a work's editions ("Захар Беркут" → "Твори (Франко, 1956–1962)/13/Захар Беркут"): the first
  // edition that holds the text.
  if(body.length<1500){
    const base=t=>norm(t.split('/').pop().replace(/\s*\([^)]*\)\s*$/,'')),want=base(root.title);
    const editions=[...new Set(first.links.filter(l=>!l.header&&!/^[^/]*:/.test(l.title)&&l.title!==root.title&&base(l.title)===want).map(l=>l.title))].slice(0,5);
    for(const edition of editions){const p=await parse(edition,lang);if(!p)continue;const text=await read(p.title,htmlToText(p.html));if(text.length>=1500){book=p.title;body=text;say(`  ${root.title}: read from the edition ${p.title}`);break}}
  }
  // A collection whose tales are filed beside or under its front page but not reached from it: read each in order.
  const gathered=COLLECTIONS[page];
  if(gathered){let got=0;for(const tale of gathered.tales){const p=await parse(gathered.base+tale,lang);if(!p){say(`  ${page}: no page ${gathered.base+tale}`);continue}
    const text=(await read(p.title,htmlToText(p.html))).trim();if(text){body+=`\n\n\n${tale}\n\n${text}`;got++}}
    say(`  ${page}: ${got} of ${gathered.tales.length} tales read`)}
  if(body.length<1500){say(`  ${root.title}: only ${body.length} characters of text`);return null}
  return {page:book,url:wikisourceUrl(book,lang),body};
}

// A book in Irish as wikisource.org gives it, less what is not the book's own: the scan's page numbers ("[ 23 ]"), its
// printer's ornaments, the soft hyphens left where a line broke, and, at the head of each chapter, the list by which
// its volunteers' modern-spelling gadget works ("fad ó: fadó", "ana shocair: an-shocair // not 'anacair'!").
// Only a line whose two halves are nearly the same word is one of those: a line of verse may end in a colon ("Mise Éire:").
const spelt=s=>s.toLowerCase().replace(/[^\p{L}]/gu,'');
function apart(a,b){let row=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1)));row=next}return row[b.length]}
// The few whose two halves are not alike, as found in the books on the shelves.
const ODD_SPELLINGS=new Set('am’: do mo|ad’: do do|do dhéin: a rinne|Do chloiseas: Chuala mé|chloiseas: chuala mé|fá: faoi|labhruigheas: a labhraíonn|té: tae|thánadar: tháinig|dhein: rinne|do mhairbh: mharaigh|ré: réidhe|do rádh: a rá|do dhein: rinne|radh: rá|am: i mo|dhé: de'.split('|'));
export function irishGloss(line){
  if(ODD_SPELLINGS.has(line))return true;
  const m=line.replace(/\s*\/\/.*$/,'').match(/^([^:“”"!?]{1,44}?)\s?: ?([^:“”"!?]{1,44})$/);if(!m)return false;
  const a=spelt(m[1]),b=spelt(m[2]);return !!a&&!!b&&apart(a,b)<=Math.max(1,Math.max(a.length,b.length)*.6);
}
// Parts of a scan that are not yet free of copyright in Ireland, by where they start and stop: An t-Oileánach's foreword is by its
// editor, An Seabhac, who died in 1964 (the book is Ó Criomhthain's, who died in 1937).
const IRISH_CUTS=[[/\nTAGRADH\n[\s\S]{200,6000}?\nAN FEAR EAGAIR\.?\n/,'\n']];
export function cleanIrish(body,say=()=>{}){
  body=body.replace(/\u00ad/g,'');for(const [from,to] of IRISH_CUTS)body=body.replace(from,to);
  return body.split('\n').map(line=>irishGloss(line.trim())?(say(line.trim()),''):line.replace(/\s*\[ ?(?:page|[ivxlc]+|\d+) ?\]\s*/gi,' ').replace(/➰/g,'').replace(/ {2,}/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

// Polish pages (25 December 2026): the names of other languages' Wikisources run into the first line, a printed book's
// contents come through as rows of numerals, and scans have the Russian censor's stamp. The Faraon of 1935 opens with its
// editor's remarks, which are not Prus's.
const POLISH_LINKS=/^(?:(?:eesti|English|Esperanto|español|français|русский|українська|беларуская|čeština|עברית|português|Deutsch|Latina|italiano|magyar|lietuvių|slovenčina|svenska|Nederlands|suomi)\s*|[\p{L} ]{3,40} \(wyd\. \d{4}\)\s*)+/u;
export function cleanPolish(body,title=''){
  body=body.trim().replace(POLISH_LINKS,'');
  // A word broken over two scanned pages comes through three times ("któ" + "który" + "który"), and a misprint with its
  // correction ("Felek.Felek“."). A chapter list in ordinary numerals goes, with the lone number that ends it.
  body=body.replace(/(?<!\p{L})(\p{L}{2,})(\1\p{L}+)\2(?!\p{L})/gu,'$2').replace(/(\p{L}+)\.\1“\./gu,'$1“.').replace(/(?:^\d+(?: ?• ?\d+)+\s*\n+)+(?:(?!1\s)\d+\s*\n)?/gm,'');
  // Dziady's second part comes with its front page's contents and the names of its Wikisource pages.
  if(/^Dziady/.test(title))body=body.replace(/^CZĘŚĆ DRUGA\s[\s\S]{0,200}?\n\s*51\s*\n/,'CZĘŚĆ DRUGA\n\n').replace(/^Dziady \((?:wstęp|poema)\)\s*$/gm,'');
  if(title==='Faraon')body=body.replace(/\n[^\n]*„Faraona“ Prus skończył[\s\S]*?\n(?=\s*WSTĘP)/,'\n\n');
  return body.split('\n').filter(l=>{const s=l.trim();return !(/^(?:[IVXLC]+|Tom [IVX]+|TOM [IVX]+)(?:\s*[•—|]?\s*(?:[IVXLC]+|Tom [IVX]+|TOM [IVX]+))+$/.test(s)||/^Дозволено/.test(s)||/^Варшава,? \d/.test(s)||/^Skan zawiera grafikę/.test(s)||/^[¤❀✽פּ\s•]+$/.test(s)&&s)}).join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

// The kept text: a Gutenberg-like header (so the rest of the library can read it) and Wikisource's credit.
export function wikisourceText({title,author,lang='uk',page,url,body}){
  const L=WIKISOURCE_LANGUAGES[lang];if(lang==='ga'){const out=[];body=cleanIrish(body,l=>out.push(l));if(out.length)console.log(`  spelling list left out of ${title}: ${[...new Set(out)].join(' | ')}`)}
  if(lang==='pl')body=cleanPolish(body,title);
  return `Title: ${title}\nAuthor: ${author}\nLanguage: ${L.name}\nSource: Wikisource, ${url}\nRights: Public domain. Transcribed and proofread by the contributors to ${L.host}.\n\n`+
    `*** START OF THE WIKISOURCE TEXT: ${title.toUpperCase()} ***\n\n${L.credit}\n\n${body}\n\n*** END OF THE WIKISOURCE TEXT ***\n`;
}
// Whether a kept text is the Wikisource book asked for.
export const isWikisourceText=(text,title)=>/^Source: Wikisource, /m.test(text.slice(0,2000))&&text.slice(0,500).match(/^Title:\s*(.+)$/m)?.[1]?.trim()===title;
