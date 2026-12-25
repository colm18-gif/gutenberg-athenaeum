// A plain web page for every book in the library, so that people searching for a book can find it, read the
// librarian's note about it, and step straight into the library to read it (/?book=ID opens it in the reader).
//
// The catalogue is rebuilt here exactly as game.js builds it: the core list in game.js, then the railway,
// curious-room, after-dark and open-access records, the Verne, Doyle, Wells and Haggard catalogues and the new
// arrivals that have been checked and bundled (data/new-books-resolved.js). Notes come from
// data/librarian-notes.json, the notes files in data/ and the records themselves.
//
// Writes book/<id>-<slug>.html for each book, book/index.html (the catalogue by shelf), book/authors.html,
// book/book.css, es/index.html and pt/index.html (each International Wing room's books, in its language), sitemap.xml and robots.txt. A book in another
// language (the International Wing's rooms) gets its page in that language too. Run by .github/workflows/book-pages.yml whenever the catalogue changes.
//
//   node scripts/book-pages.mjs            write the pages
//   OUT=/tmp/pages node scripts/book-pages.mjs   write them somewhere else (the tests do this)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {createRequire} from 'node:module';
import {ANTHOLOGY,POEMS} from './anthology.mjs';
import {ROOM_LANGUAGES,resolvedKey} from './new-books.mjs';

const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const OUT=path.resolve(process.env.OUT||root),SITE='https://libraryafterdark.space';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

// ---------- the catalogue, as game.js builds it ----------
function arrayLiteral(source,start){const open=source.indexOf('[',start);let depth=0,quote=null;for(let i=open;i<source.length;i++){const ch=source[i];
  if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote=null;continue}if(ch==='"'||ch==="'"||ch==='`'){quote=ch;continue}if(ch==='[')depth++;else if(ch===']'&&--depth===0)return source.slice(open,i+1)}throw new Error('unterminated array')}
export function loadCatalogue(){
  const context={window:{ATHENAEUM_EXTRA_NOTES:{},ATHENAEUM_COVER_DESIGNS:{}},console};context.window.window=context.window;vm.createContext(context);
  const html=read('index.html'),files=[...html.matchAll(/startupScript\('(data\/[^']+)'\)/g)].map(m=>m[1]);
  for(const file of files){try{vm.runInContext(read(file),context,{filename:file})}catch(error){/* a data file that needs the browser is not needed here */}}
  const w=context.window,game=read('game.js');
  const core=vm.runInNewContext(arrayLiteral(game,game.indexOf('const books=[')));
  const books=[],byId=new Map();
  const add=(record,extra={})=>{if(byId.has(record.id))return byId.get(record.id);const book={...record,...extra};books.push(book);byId.set(book.id,book);return book};
  for(const [id,title,author,category] of core)add({id,title,author,category,source:'Project Gutenberg'});
  for(const list of [w.ATHENAEUM_RAILWAY_BOOKS,w.ATHENAEUM_CURIOUS_BOOKS,w.ATHENAEUM_AFTER_DARK_BOOKS])for(const record of list||[])add({...record,source:'Project Gutenberg'});
  for(const record of w.ATHENAEUM_OPEN_ACCESS_BOOKS||[]){const source=(w.ATHENAEUM_OPEN_ACCESS_SOURCES||{})[record.source]||{};add({...record,sourceKey:record.source,source:source.name||record.source})}
  // The anthology of poems bound from Wikisource (scripts/anthology.mjs), added in game.js once it is bundled.
  if(fs.existsSync(path.join(root,'texts','bundled-gzip',`pg${ANTHOLOGY.id}.txt.gz`)))add({...ANTHOLOGY,source:'Wikisource',sourceKey:'wikisource',sourceUrl:'https://en.wikisource.org/',licence:'Public Domain'});
  for(const [key,author,category] of [['ATHENAEUM_VERNE_BOOKS','Jules Verne','Extraordinary Voyages'],['ATHENAEUM_DOYLE_BOOKS','Arthur Conan Doyle','The Consulting Room'],['ATHENAEUM_WELLS_BOOKS','H. G. Wells','The Time Laboratory'],['ATHENAEUM_HAGGARD_BOOKS','H. Rider Haggard','The Lost Kingdoms']])
    for(const [id,title] of w[key]||[])add({id,title,author,category,source:'Project Gutenberg'});
  const resolved=w.ATHENAEUM_NEW_BOOKS_RESOLVED?.books||{},arrivalNotes={},arrivalRooms={},words={};
  for(const [,title,author,category,room,note] of [...w.ATHENAEUM_NEW_BOOKS||[],...w.ATHENAEUM_NEW_BOOKS_WING||[]]){const found=resolved[resolvedKey(title,room)];if(!found?.id)continue;const added=add({id:found.id,title,author,category,...(found.source==='wikisource'?(ROOM_LANGUAGES[room]==='pl'?{source:'Wikiźródła (Wikisource)',sourceKey:'wikisource',sourceUrl:found.page,licence:'domena publiczna (public domain)'}:ROOM_LANGUAGES[room]==='uk'?{source:'Вікіджерела (Wikisource)',sourceKey:'wikisource',sourceUrl:found.page,licence:'суспільне надбання (public domain)'}:{source:ROOM_LANGUAGES[room]==='eu'?'Wikiteka (Basque Wikisource)':'Wikisource',sourceKey:'wikisource',sourceUrl:found.page,licence:'Public Domain'}):found.source==='archive'?{source:'Internet Archive (read by machine from the scan)',sourceKey:'archive',sourceUrl:found.page,licence:'Public Domain'}:{source:'Project Gutenberg'})});if(ROOM_LANGUAGES[room]||found.language&&found.language!=='en')added.language=ROOM_LANGUAGES[room]||found.language;if(room==='ukrainian'&&w.ATHENAEUM_NOTES_EN?.[title])added.noteEn=w.ATHENAEUM_NOTES_EN[title];if(note&&!arrivalNotes[found.id])arrivalNotes[found.id]=note;(arrivalRooms[found.id]||(arrivalRooms[found.id]=[])).push(room);if(found.words)words[found.id]=found.words}
  // The Verne descent's companion books carry notes of their own in game.js.
  const subterranean=vm.runInNewContext(arrayLiteral(game,game.indexOf('const subterraneanBooks=')));
  const notes={...w.ATHENAEUM_EXTRA_NOTES};for(const [id,,,,note] of subterranean)if(!notes[id])notes[id]=note;
  const json=JSON.parse(read('data/librarian-notes.json'));
  const levels=w.ATHENAEUM_LEARNER_LEVELS||(()=>{const c={window:{}};vm.runInNewContext(read('data/learner-levels.js'),c);return c.window.ATHENAEUM_LEARNER_LEVELS||{}})();
  for(const book of books){
    book.note=json[book.id]||notes[book.id]||arrivalNotes[book.id]||book.note||book.depotNote?.replace(/^[A-Z &’',-]+ — /,'')||null;
    book.words=words[book.id]||levels[book.id]?.[2]||null;book.arrivalRooms=arrivalRooms[book.id]||[];book.cover=(w.ATHENAEUM_COVER_DESIGNS||{})[book.id]||null;
    book.printed=(w.ATHENAEUM_EDITIONS||{})[book.id]||null;
    book.coverFrom=BLANK_COVERS.has(book.id)?null:(w.ATHENAEUM_COVER_EDITIONS||{})[book.id];
  }
  return {books,whereIs:roomsFrom(books)};
}

// ---------- where each book lives ----------
const ROOM_NAMES={secret:'The secret bookcase in the west wing','evening-quick':'The Evening Room','evening-hour':'The Evening Room','evening-evening':'The Evening Room',
  'learners-1':'The English Reading Room','learners-2':'The English Reading Room','learners-3':'The English Reading Room','learners-4':'The English Reading Room','learners-short':'The English Reading Room',
  signal:'The Signal House, on the night railway',tide:'Tidebound Quay, on the night railway',mars:'The Reading Room of Helium, on Mars',periodicals:'The Periodicals Room',spanish:'The International Wing',portuguese:'The Portuguese Reading Room',chinese:'The Chinese Reading Room',french:'The French Reading Room',latin:'The Latin Reading Room',italian:'The Italian Reading Room',polish:'The Polish Reading Room','polish-irish':'The Polish Reading Room','polish-short':'The Polish Reading Room','polish-moon':'The Polish Reading Room','polish-english':'The Polish Reading Room',ukrainian:'The Ukrainian Reading Room',
  antipodes:'The Antipodes, through the Earth from the Grand Hall',australian:'The Australian Room, at the Antipodes','new-zealand':'The New Zealand Room, at the Antipodes',
  'african-ancient':'The African Reading Room','african-voices':'The African Reading Room','african-tales':'The African Reading Room',
  antarctic:'The polar hut, at the end of the southern passage','alchemy-old':'The Alchemist’s Laboratory','alchemy-history':'The Alchemist’s Laboratory','alchemy-tales':'The Alchemist’s Laboratory','alchemy-calf':'The Alchemist’s Laboratory','combat-arms':'The Fighting School','combat-sword':'The Fighting School','combat-chronicles':'The Fighting School','combat-tales':'The Fighting School','combat-challenge':'The Fighting School','arctic-passage':'The Arctic Room','arctic-inuit':'The Arctic Room','arctic-pole':'The Arctic Room','arctic-table':'The Arctic Room','arctic-record':'The Arctic Room','railway-stories':'The Railway Room','railway-lines':'The Railway Room','railway-engineers':'The Railway Room','railway-signalman':'The Railway Room','basque-euskara':'The Basque Room','basque-country':'The Basque Room','basque-erdaraz':'The Basque Room','basque-frantsesez':'The Basque Room','basque-etxepare':'The Basque Room','dinosaur-early':'The Dinosaur Gallery','dinosaur-monsters':'The Dinosaur Gallery','dinosaur-hunters':'The Dinosaur Gallery','dinosaur-tales':'The Dinosaur Gallery','dinosaur-dinner':'The Dinosaur Gallery','cinema-books':'The Picture Palace','cinema-lost':'The Picture Palace','map-voyages':'The Map Room','map-makers':'The Map Room','map-lands':'The Map Room','map-survey':'The Drawing Office, off the Map Room','ciphers':'The Restricted Catalogue','medicine-physic':'The Medicine Room','medicine-discovery':'The Medicine Room','medicine-healers':'The Medicine Room','nature-origin':'The Naturalist’s Cabinet','nature-collectors':'The Naturalist’s Cabinet','nature-observers':'The Naturalist’s Cabinet','nature-sealed':'The Naturalist’s Cabinet','walden-thoreau':'Walden Pond','walden-concord':'Walden Pond','walden-journal':'Walden Pond','mountain-valley':'The Mountain in the Painting','mountain-path':'The Mountain in the Painting','mountain-spectre':'The Mountain in the Painting','burns-works':'The Burns Room','burns-lives':'The Burns Room','burns-scotland':'The Burns Room','burns-cutty':'The Burns Room','canada-stories':'The Canadian Room','canada-north':'The Canadian Room','canada-poets':'The Canadian Room','canada-sourdough':'The Canadian Room','dickinson-poems':'Emily Dickinson’s Room','scrooge-christmas':'Scrooge’s Chambers','scrooge-winter':'Scrooge’s Chambers','scrooge-london':'Scrooge’s Chambers','scrooge-chimes':'Scrooge’s Chambers','dickinson-circle':'Emily Dickinson’s Room','dickinson-read':'Emily Dickinson’s Room','dickinson-garden':'Emily Dickinson’s Room','dickinson-drawer':'Emily Dickinson’s Room','india-tagore':'The Indian Room','india-poets':'The Indian Room','india-epics':'The Indian Room','india-tales':'The Indian Room','india-history':'The Indian Room','india-vampire':'The Indian Room','montserrat-voices':'Montserrat, in a bottle in the Long Corridor','montserrat-islands':'Montserrat, in a bottle in the Long Corridor','montserrat-travellers':'Montserrat, in a bottle in the Long Corridor','pitcairn-island':'Pitcairn Island, in a bottle in the Long Corridor','pitcairn-bounty':'Pitcairn Island, in a bottle in the Long Corridor','pitcairn-seas':'Pitcairn Island, in a bottle in the Long Corridor','pitcairn-bell':'Pitcairn Island, in a bottle in the Long Corridor','tristan-island':'Tristan da Cunha, in a bottle in the Long Corridor','tristan-ships':'Tristan da Cunha, in a bottle in the Long Corridor','tristan-atlantic':'Tristan da Cunha, in a bottle in the Long Corridor','st-helena-captive':'St Helena, in a bottle in the Long Corridor','st-helena-jonathan':'St Helena, in a bottle in the Long Corridor','norfolk-first':'Norfolk Island, in a bottle in the Long Corridor','norfolk-sirius':'Norfolk Island, in a bottle in the Long Corridor','faroe-islands':'The Faroe Islands, in a bottle in the Long Corridor','faroe-sagas':'The Faroe Islands, in a bottle in the Long Corridor','faroe-neighbours':'The Faroe Islands, in a bottle in the Long Corridor','faroe-seal':'The Faroe Islands, in a bottle in the Long Corridor','tahiti-ancient':'Tahiti, in a bottle in the Long Corridor','tahiti-ships':'Tahiti, in a bottle in the Long Corridor','tahiti-writers':'Tahiti, in a bottle in the Long Corridor','tahiti-francais':'Tahiti, in a bottle in the Long Corridor','tahiti-venus':'Tahiti, in a bottle in the Long Corridor','lilliput-swift':'Lilliput','lilliput-small':'Lilliput','lilliput-bigend':'Lilliput','brob-giants':'Brobdingnag','brob-seeing':'Brobdingnag','brob-swift':'Brobdingnag','nemo-tales':'Captain Nemo’s Salon','nemo-deep':'Captain Nemo’s Salon','nemo-lost':'Captain Nemo’s Salon','nemo-atlantis':'Captain Nemo’s Salon','forest-tales':'The Deep Wood','forest-eerie':'The Deep Wood','within-copperfield':'The Room of Books Within Books','within-read':'The Room of Books Within Books','within-lectern':'The Room of Books Within Books','within-hosts':'The Room of Books Within Books','austen-novels':'The Austen Room','austen-writings':'The Austen Room','austen-lives':'The Austen Room','austen-read':'The Austen Room','austen-horrid':'The Austen Room','set-texts':'The Set Texts Room','lost-property':'The Lost Property Office, down the book lift in the west wing',contested:'The Unwelcome Spines, beyond the Restricted Catalogue','ukrainian-english':'The Ukrainian Reading Room'};
const CURIOUS={horologist:'The Horologist’s Study',conservatory:'The Night Conservatory',parlour:'The Ghost-Story Parlour',attic:'The attic behind the curious doors',
  repository:'The Repository',unread:'The Unread Room',returning:'The Room of Returning Names',quiet:'The Quiet Stacks',sorting:'The Sorting Room',departures:'Departures'};
// Places with a link straight into them (/?room=…, handled in game.js).
const ROOM_LINKS={'The International Wing':'spanish-room','The Portuguese Reading Room':'portuguese-room','The Chinese Reading Room':'chinese-room','The French Reading Room':'french-room','The Latin Reading Room':'latin-room','The Italian Reading Room':'italian-room','The Ukrainian Reading Room':'ukrainian-room','The Polish Reading Room':'polish-room','The Evening Room':'evening-room','The English Reading Room':'learners-room','The Periodicals Room':'periodicals-room','The Reading Room of Helium, on Mars':'mars',
  'The Selenite Reading Outpost, on the Moon':'moon','The Consulting Room':'consulting-room','The Time Laboratory':'time-laboratory','The Lost Kingdoms':'lost-kingdoms','The Verne rooms':'verne-rooms',
  'The Antipodes, through the Earth from the Grand Hall':'antipodes','The Australian Room, at the Antipodes':'australia','The New Zealand Room, at the Antipodes':'new-zealand','The African Reading Room':'africa','The Restricted Catalogue':'voynich','The Map Room':'maps','The Medicine Room':'medicine','The Naturalist’s Cabinet':'naturalist','Walden Pond':'walden','The Mountain in the Painting':'mountain','The Austen Room':'austen','The Burns Room':'burns','The Canadian Room':'canada','Montserrat, in a bottle in the Long Corridor':'montserrat','Pitcairn Island, in a bottle in the Long Corridor':'pitcairn','Tristan da Cunha, in a bottle in the Long Corridor':'tristan','St Helena, in a bottle in the Long Corridor':'st-helena','Norfolk Island, in a bottle in the Long Corridor':'norfolk','The Faroe Islands, in a bottle in the Long Corridor':'faroe','Tahiti, in a bottle in the Long Corridor':'tahiti','Lilliput':'lilliput','Brobdingnag':'brobdingnag','Captain Nemo’s Salon':'nemo','The Deep Wood':'forest','The Room of Books Within Books':'within','The Set Texts Room':'set-texts','The Lost Property Office, down the book lift in the west wing':'lost-property','The Railway Room':'railway-room','The Basque Room':'basque','The Dinosaur Gallery':'dinosaur','The Picture Palace':'cinema'};
const CATEGORY_ROOMS={'Extraordinary Voyages':'The Verne rooms','The Consulting Room':'The Consulting Room','The Time Laboratory':'The Time Laboratory','The Lost Kingdoms':'The Lost Kingdoms'};
function idsIn(file,pattern){const source=read(file),match=source.match(pattern);return match?[...match[1].matchAll(/\d+/g)].map(m=>Number(m[0])):[]}
function roomsFrom(books){
  const evening=new Set(idsIn('evening-room.js',/const GROUPS=\[([\s\S]*?)\];/)),learners=new Set([...idsIn('learners-room.js',/const SHELVES=\[([\s\S]*?)\];/),...idsIn('learners-room.js',/const SHORT=\[([^\]]*)\]/)]);
  const setTexts=new Set([ANTHOLOGY.id,...idsIn('set-texts-room.js',/const NOVELS=\[([^\]]*)\]/),...idsIn('set-texts-room.js',/const PLAYS=\[([^\]]*)\]/)]);
  const canada=new Set(idsIn('canada-room.js',/const OWN=\[([^\]]*)\]/)),nemo=new Set(idsIn('nemo-room.js',/const OWN=\[([^\]]*)\]/));
  // The mountain in the painting leaves two of the library's own books beside its path (OWN in mountain.js).
  const mountain=new Set(idsIn('mountain.js',/const OWN=\[([^\]]*)\]/));
  const austen=new Set([...idsIn('austen-room.js',/const NOVELS=\[([^\]]*)\]/),...idsIn('austen-room.js',/const CABINET=\[([^\]]*)\]/)]);
  // The Naturalist's Cabinet heads two of its shelves with the library's own copies (ids:[…] in its GROUPS).
  const naturalist=new Set([...read('naturalist-room.js').matchAll(/ids:\[([\d,]+)\]/g)].flatMap(m=>m[1].split(',').map(Number)));
  // Walden heads Thoreau's shelf in the cabin with the library's own copy.
  const walden=new Set([...read('walden.js').matchAll(/ids:\[([\d,]+)\]/g)].flatMap(m=>m[1].split(',').map(Number)));
  const moon=new Set(idsIn('high-staircase.js',/const lunarCollection=\[([^\]]*)\]/)),mars=new Set(idsIn('mars.js',/const SHELF=\[([^\]]*)\]/)),railway=new Set();
  for(const book of books)if(book.depotNote)railway.add(book.id);
  return book=>{
    const places=new Set();
    for(const room of book.arrivalRooms)if(ROOM_NAMES[room])places.add(ROOM_NAMES[room]);
    if(CURIOUS[book.room])places.add(CURIOUS[book.room]);
    if(evening.has(book.id))places.add('The Evening Room');if(learners.has(book.id))places.add('The English Reading Room');if(setTexts.has(book.id))places.add('The Set Texts Room');if(austen.has(book.id))places.add('The Austen Room');if(canada.has(book.id))places.add('The Canadian Room');if(nemo.has(book.id))places.add('Captain Nemo’s Salon');if(mountain.has(book.id))places.add('The Mountain in the Painting');if(naturalist.has(book.id))places.add('The Naturalist’s Cabinet');if(walden.has(book.id))places.add('Walden Pond');
    if(moon.has(book.id))places.add('The Selenite Reading Outpost, on the Moon');if(mars.has(book.id))places.add('The Reading Room of Helium, on Mars');
    if(railway.has(book.id)&&!book.sourceKey)places.add('The Collections Depot, on the night railway');
    if(CATEGORY_ROOMS[book.category])places.add(CATEGORY_ROOMS[book.category]);
    return [...places];
  };
}

// ---------- the pages ----------
const escape=text=>String(text??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Page names come from book-page-name.js, which the library itself also loads to link a book to its page.
export const {ukrainianLatin,slug,pageName}=createRequire(import.meta.url)('../book-page-name.js');
export function readingTime(words,lang='en'){if(!words)return null;
  // Chinese is counted by the character (scripts/new-books.mjs); a reader takes in some 350 of them a minute.
  if(lang.startsWith('zh')){const m=Math.max(1,Math.round(words/350));if(m<15)return `${m} 分鐘`;const r=Math.round(m/5)*5;if(r<60)return `${r} 分鐘`;const h=Math.floor(r/60),rest=r%60;return rest?`${h} 小時 ${rest} 分鐘`:`${h} 小時`}
  if(lang==='it'){const m=Math.max(1,Math.round(words/250));if(m<15)return `${m} minuti`;const r=Math.round(m/5)*5;if(r<60)return `${r} minuti`;const h=Math.floor(r/60),rest=r%60;return rest?`${h} h ${rest} min`:h===1?'un’ora':`${h} ore`}
  if(lang==='pl'){const m=Math.max(1,Math.round(words/250));if(m<15)return `${m} min`;const r=Math.round(m/5)*5;if(r<60)return `${r} min`;const h=Math.floor(r/60),rest=r%60;return rest?`${h} godz. ${rest} min`:`${h} godz.`}
  if(lang==='uk'){const m=Math.max(1,Math.round(words/250));if(m<15)return `${m} хв`;const r=Math.round(m/5)*5;if(r<60)return `${r} хв`;const h=Math.floor(r/60),rest=r%60;return rest?`${h} год ${rest} хв`:`${h} год`}
  const es=lang==='es'||lang==='pt'||lang==='fr',m=Math.max(1,Math.round(words/250));if(m<15)return `${m} ${es?'minutos':'minutes'}`;const r=Math.round(m/5)*5;if(r<60)return `${r} ${es?'minutos':'minutes'}`;const h=Math.floor(r/60),rest=r%60;return rest?`${h} ${es?'h':'hr'} ${rest} min`:lang==='fr'?(h===1?'une heure':`${h} heures`):es?(h===1?'una hora':`${h} horas`):`${h===1?'an hour':`${h} hours`}`}
// The words around each page, in the language of its book.
const WORDS={
  en:{lang:'en',by:'by',read:'Read it in the Library After Dark',plain:'Or read it as plain text',time:'Reading time',about:'About',where:'Where to find it',onShelves:shelf=>`On the ${shelf} shelves`,edition:'Edition',
    pd:'In the public domain in the United States.',licence:'Licence',librarian:'The librarian',moreBy:author=>`More by ${author}`,also:shelf=>`Also on the ${shelf} shelves`,
    shelf:shelf=>shelf,place:place=>place,
    nav:'<a href="/book/">Catalogue</a><a href="/book/authors.html">Authors</a><a class="enter" href="/">Enter the library</a>',
    footer:'The Library After Dark is a 3D library you can walk through in your browser, with public-domain books to read. <a href="/">Step inside</a>.'},
  es:{lang:'es',by:'de',read:'Léelo en la Library After Dark',plain:'O léelo en texto sencillo',time:'Tiempo de lectura',about:'Unos',where:'Dónde encontrarlo',onShelves:()=>'En el ala internacional',edition:'Edición',
    pd:'De dominio público en los Estados Unidos.',licence:'Licencia',librarian:'La bibliotecaria',moreBy:author=>`Más de ${author}`,also:()=>'Más libros en español',
    shelf:shelf=>SHELVES_ES[shelf]||shelf,place:place=>({'The International Wing':'El ala internacional: Sala de lectura en español'})[place]||place,
    nav:'<a href="/es/">Libros en español</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=spanish-room">Entrar en la biblioteca</a>',
    footer:'The Library After Dark es una biblioteca en 3D que se recorre desde el navegador, con libros de dominio público para leer. <a href="/?room=spanish-room">Entrar</a>.'},
  pt:{lang:'pt',by:'de',read:'Leia na Library After Dark',plain:'Ou leia em texto simples',time:'Tempo de leitura',about:'Cerca de',where:'Onde encontrá-lo',onShelves:()=>'Na ala internacional',edition:'Edição',
    pd:'Em domínio público nos Estados Unidos.',licence:'Licença',librarian:'A bibliotecária',moreBy:author=>`Mais de ${author}`,also:()=>'Mais livros em português',
    shelf:shelf=>SHELVES_PT[shelf]||shelf,place:place=>({'The Portuguese Reading Room':'A ala internacional: Sala de leitura em português','The Lost Kingdoms':'Os Reinos Perdidos (em inglês)'})[place]||place,
    nav:'<a href="/pt/">Livros em português</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=portuguese-room">Entrar na biblioteca</a>',
    footer:'The Library After Dark é uma biblioteca em 3D que se percorre no navegador, com livros de domínio público para ler. <a href="/?room=portuguese-room">Entrar</a>.'},
  fr:{lang:'fr',by:'de',read:'Lire dans la Library After Dark',plain:'Ou le lire en texte simple',time:'Temps de lecture',about:'Environ',where:'Où le trouver',onShelves:()=>'Dans l’aile internationale',edition:'Édition',
    pd:'Dans le domaine public aux États-Unis.',licence:'Licence',librarian:'La bibliothécaire',moreBy:author=>`Du même auteur : ${author}`,also:()=>'D’autres livres en français',
    shelf:shelf=>SHELVES_FR[shelf]||shelf,place:place=>({'The French Reading Room':'L’aile internationale : Salle de lecture en français','The Verne rooms':'Les salles Jules Verne (en anglais)'})[place]||place,
    nav:'<a href="/fr/">Livres en français</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=french-room">Entrer dans la bibliothèque</a>',
    footer:'The Library After Dark est une bibliothèque en 3D que l’on parcourt dans son navigateur, avec des livres du domaine public à lire. <a href="/?room=french-room">Entrer</a>.'},
  zh:{lang:'zh-Hant',by:'作者',read:'在 Library After Dark 裡閱讀',plain:'或以純文字閱讀',time:'閱讀時間',about:'約',where:'在圖書館的哪裡',onShelves:()=>'在國際館',edition:'版本',
    pd:'在美國屬於公有領域。',licence:'授權',librarian:'館員',moreBy:author=>`${author.replace(/\s*\(.*\)$/,'')}的其他作品`,also:()=>'更多中文書',
    shelf:shelf=>SHELVES_ZH[shelf]||shelf,place:place=>({'The Chinese Reading Room':'國際館：中文閱覽室'})[place]||place,
    pageTitle:(book,edition)=>`《${book.title}》${edition} ${book.author.replace(/\s*\(.*\)$/,'')} · The Library After Dark`,
    nav:'<a href="/zh/">中文書</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=chinese-room">進入圖書館</a>',
    footer:'The Library After Dark 是一座可以在瀏覽器裡走進去的 3D 圖書館，館裡的公有領域書籍都可以免費閱讀。<a href="/?room=chinese-room">進去看看</a>。'}
};
// Latin books have their pages in English, like their notes, with a way back to the Latin shelf.
WORDS.la={...WORDS.en,also:()=>'More Latin books',place:place=>place,onShelves:()=>'In the International Wing',
  nav:'<a href="/la/">Libri Latini</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=latin-room">Enter the library</a>'};
WORDS.it={lang:'it',by:'di',read:'Leggilo nella Library After Dark',plain:'Oppure leggilo come testo semplice',time:'Tempo di lettura',about:'Circa',where:'Dove trovarlo',onShelves:()=>'Nell’ala internazionale',edition:'Edizione',
  pd:'Di pubblico dominio negli Stati Uniti.',licence:'Licenza',librarian:'La bibliotecaria',moreBy:author=>`Altro di ${author}`,also:()=>'Altri libri in italiano',
  shelf:shelf=>SHELVES_IT[shelf]||shelf,place:place=>({'The Italian Reading Room':'L’ala internazionale: Sala di lettura in italiano'})[place]||place,
  nav:'<a href="/it/">Libri in italiano</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=italian-room">Entra nella biblioteca</a>',
  footer:'The Library After Dark è una biblioteca in 3D che si percorre nel browser, con libri di pubblico dominio da leggere. <a href="/?room=italian-room">Entra</a>.'};
// Ukrainian books come from Wikisource, and their pages are in Ukrainian.
WORDS.uk={lang:'uk',by:'',pageTitle:(book,edition)=>`${book.title}${edition} — ${book.author} · The Library After Dark`,read:'Читати в Library After Dark',plain:'Або читати простим текстом',time:'Час читання',about:'Близько',where:'Де знайти',onShelves:()=>'У Міжнародному крилі',edition:'Видання',
  pd:'Суспільне надбання.',licence:'Статус',librarian:'Бібліотекарка',moreBy:author=>`Ще від автора: ${author}`,also:()=>'Інші книжки українською',
  shelf:shelf=>SHELVES_UK[shelf]||shelf,place:place=>({'The Ukrainian Reading Room':'Міжнародне крило: Українська читальня'})[place]||place,
  nav:'<a href="/uk/">Книжки українською</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=ukrainian-room">Увійти до бібліотеки</a>',
  footer:'The Library After Dark — це 3D-бібліотека, якою можна ходити просто в браузері, з книжками суспільного надбання. <a href="/?room=ukrainian-room">Увійти</a>.'};
// Polish books, from Project Gutenberg and Wikiźródła.
WORDS.pl={lang:'pl',by:'',pageTitle:(book,edition)=>`${book.title}${edition} — ${book.author} · The Library After Dark`,read:'Czytaj w Library After Dark',plain:'Albo czytaj jako zwykły tekst',time:'Czas czytania',about:'Około',where:'Gdzie stoi',onShelves:()=>'W skrzydle międzynarodowym',edition:'Wydanie',
  pd:'W domenie publicznej w Stanach Zjednoczonych.',licence:'Status',librarian:'Bibliotekarka',moreBy:author=>`Tego samego autora: ${author}`,also:()=>'Inne książki po polsku',
  shelf:shelf=>SHELVES_PL[shelf]||shelf,place:place=>({'The Polish Reading Room':'Skrzydło międzynarodowe: Czytelnia polska'})[place]||place,
  nav:'<a href="/pl/">Książki po polsku</a><a href="/book/">Catalogue</a><a class="enter" href="/?room=polish-room">Wejdź do biblioteki</a>',
  footer:'The Library After Dark to biblioteka w 3D, po której chodzi się w przeglądarce, z książkami z domeny publicznej. <a href="/?room=polish-room">Wejdź</a>.'};
const wordsFor=book=>WORDS[book?.language]||WORDS.en;
function description(note,book){const first=(note||'').match(/^.{40,}?[.!?](\s|$)/)?.[0]?.trim()||(note||'').match(/^.{20,}?[。！？]/)?.[0]||note||`${book.title} by ${book.author}.`;return first.length>158?first.slice(0,155).replace(/\s+\S*$/,'')+'…':first}
const PALETTES=[['#182d2a','#c49a53'],['#4a1618','#d6b36c'],['#18243d','#c59b56'],['#432612','#d2ad68'],['#24201d','#ba8741']];
const BLANK_COVERS=new Set([8492]); // a picture of a blank page: the library's own drawn cover is better
function coverHtml(book){
  if(!BLANK_COVERS.has(book.id)&&fs.existsSync(path.join(root,`covers/books/${book.id}.jpg`)))return `<img class="cover" src="/covers/books/${book.id}.jpg" alt="The cover of ${escape(book.title)}" width="300" height="450">`;
  const [bg,fg]=book.cover||PALETTES[Math.abs(book.id)%PALETTES.length];
  return `<div class="cover drawn" style="--bg:${escape(bg)};--fg:${escape(fg)}" role="img" aria-label="The cover of ${escape(book.title)}"><small>THE ATHENAEUM</small><strong>${escape(book.title)}</strong><span>${escape(book.author)}</span></div>`;
}
function sourceLink(book){
  if(book.sourceKey==='archive')return `<a href="${escape(book.sourceUrl)}" rel="noopener">${escape(book.source)}</a>`;
  if(book.language==='es')return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, libro electrónico n.º ${book.id}</a>`;
  if(book.language==='fr')return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, livre numérique n° ${book.id}</a>`;
  if(book.language==='zh')return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg 電子書第 ${book.id} 號</a>`;
  if(book.language==='pl'&&!book.sourceKey)return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, e-book nr ${book.id}</a>`;
  if(book.language==='it')return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, libro elettronico n. ${book.id}</a>`;
  if(book.language==='pt')return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, livro eletrónico n.º ${book.id}</a>`;
  if(book.sourceKey)return book.sourceUrl?`<a href="${escape(book.sourceUrl)}" rel="noopener">${escape(book.source)}</a>`:escape(book.source);
  return `<a href="https://www.gutenberg.org/ebooks/${book.id}" rel="noopener">Project Gutenberg, eBook #${book.id}</a>`;
}
function layout({title,description:desc,canonical,body,head='',type='website',words=WORDS.en}){
  return `<!doctype html>
<html lang="${words.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${escape(title)}</title>
<meta name="description" content="${escape(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="The Library After Dark">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/book/book.css">
${head}</head>
<body>
<header class="top"><a class="home" href="/">The Library After Dark</a><nav>${words.nav}</nav></header>
${body}
<footer><p>${words.footer}</p></footer>
</body>
</html>
`;
}
function bookPage(book,{whereIs,byAuthor,byShelf,byLanguage,editions}){
  // Several editions of one title (the Verne collection has a few) get their eBook number, so no two pages share a title.
  const edition=editions.get(`${book.title}|${book.author}`)>1?` (eBook #${book.id})`:'';
  const T=wordsFor(book),url=`${SITE}/book/${pageName(book)}`,note=book.note,time=readingTime(book.words,T.lang),places=whereIs(book);
  const more=(list,label)=>list.length?`<section class="more"><h2>${label}</h2><ul>${list.map(b=>`<li><a href="/book/${pageName(b)}">${escape(b.title)}</a><span>${escape(b.author)}</span></li>`).join('')}</ul></section>`:'';
  const sameAuthor=(byAuthor.get(book.author)||[]).filter(b=>b!==book).slice(0,6);
  const shelf=(book.language?byLanguage.get(book.language)||[]:byShelf.get(book.category)||[]).filter(b=>b!==book&&b.author!==book.author),start=shelf.length?Math.abs(book.id)%shelf.length:0,neighbours=[...shelf.slice(start),...shelf.slice(0,start)].slice(0,6);
  const ld={'@context':'https://schema.org','@type':'Book',name:book.title,author:{'@type':'Person',name:book.author},url,inLanguage:book.language||'en',isAccessibleForFree:true,genre:book.category,
    ...(book.sourceKey?{}:{sameAs:`https://www.gutenberg.org/ebooks/${book.id}`}),...(note?{review:{'@type':'Review',reviewBody:note,author:{'@type':'Organization',name:'The Library After Dark'}}}:{})};
  const body=`<main class="book">
${coverHtml(book)}
<div class="about">
<p class="shelf">${escape(T.shelf(book.category||''))}</p>
<h1 dir="auto">${escape(book.title)}${edition?`<small>${escape(edition.trim())}</small>`:''}</h1>
<p class="author">${T.by} <a href="/book/authors.html#${slug(book.author)}">${escape(book.author)}</a></p>
${note?`<blockquote><p>${escape(note)}</p><cite>${T.librarian}</cite></blockquote>`:''}${note&&book.noteEn?`<blockquote lang="en"><p>${escape(book.noteEn)}</p><cite>The librarian’s note, in English</cite></blockquote>`:''}
<a class="read" href="/?book=${book.id}">${T.read}</a> <a class="plain" href="/read.html?book=${book.id}&amp;from=${encodeURIComponent(pageName(book))}">${T.plain}</a>
<dl>
${time?`<dt>${T.time}</dt><dd>${T.about} ${time}</dd>`:''}
${places.length?`<dt>${T.where}</dt><dd>${places.map(place=>ROOM_LINKS[place]?`<a href="/?room=${ROOM_LINKS[place]}">${escape(T.place(place))}</a>`:escape(T.place(place))).join('; ')}</dd>`:`<dt>${T.where}</dt><dd>${escape(T.onShelves(book.category||'library'))}</dd>`}
<dt>${T.edition}</dt><dd>${sourceLink(book)}. ${book.sourceKey&&book.licence?`${T.licence}: ${escape(book.licence)}.`:T.pd}</dd>${book.printed&&T.lang==='en'?`
<dt>Transcribed from</dt><dd>${escape(book.printed.charAt(0).toUpperCase()+book.printed.slice(1))}.</dd>`:''}${book.coverFrom!=null&&T.lang==='en'?`
<dt>The cover shown</dt><dd>${book.coverFrom?`${escape(book.coverFrom.charAt(0).toUpperCase()+book.coverFrom.slice(1)).replace(/\.$/,'')}. The text may be from another edition.`:'From the Open Library, which does not say which edition it belongs to.'}</dd>`:''}
</dl>
</div>
</main>
${more(sameAuthor,escape(T.moreBy(book.author)))}${more(neighbours,escape(T.also(book.category||'same')))}`;
  return layout({title:T.pageTitle?T.pageTitle(book,edition):`${book.title}${edition} ${T.by} ${book.author} · The Library After Dark`,description:description(note,book),canonical:url,type:'book',body,words:T,
    head:`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>\n`});
}
function cataloguePage(books,byShelf){
  const shelves=[...byShelf.keys()].sort((a,b)=>a.localeCompare(b));
  const body=`<main class="catalogue">
<h1>The catalogue</h1>
<p class="intro">Every book in the Library After Dark, ${books.length} in all, each with a note from the librarian. Choose one to read about it, or step inside and find it on its shelf.${books.some(b=>b.language==='es')?' <a href="/es/" lang="es">Libros en español</a>.':''}${books.some(b=>b.language==='pt')?' <a href="/pt/" lang="pt">Livros em português</a>.':''}</p>
<label class="filter">Find a title or author <input type="search" id="filter" placeholder="Dracula, Austen, the Moon…" autocomplete="off"></label>
${shelves.map(shelf=>`<section class="shelf-list"><h2 id="${slug(shelf)}">${escape(shelf)}</h2><ul>${byShelf.get(shelf).map(b=>`<li><a href="/book/${pageName(b)}">${escape(b.title)}</a><span>${escape(b.author)}</span></li>`).join('')}</ul></section>`).join('\n')}
</main>
<script>
const input=document.getElementById('filter');input.addEventListener('input',()=>{const q=input.value.trim().toLowerCase();for(const li of document.querySelectorAll('.shelf-list li'))li.hidden=!!q&&!li.textContent.toLowerCase().includes(q);for(const s of document.querySelectorAll('.shelf-list'))s.hidden=!!q&&!s.querySelector('li:not([hidden])')});
</script>`;
  return layout({title:'The catalogue · The Library After Dark',description:`Every book in the Library After Dark: ${books.length} public-domain classics, each with a note from the librarian, to read in a 3D library in your browser.`,canonical:`${SITE}/book/`,body});
}
function authorsPage(byAuthor){
  const authors=[...byAuthor.keys()].sort((a,b)=>a.split(' ').pop().localeCompare(b.split(' ').pop())||a.localeCompare(b));
  const body=`<main class="catalogue">
<h1>Authors</h1>
<p class="intro">${authors.length} writers, from Aesop to Virginia Woolf.</p>
${authors.map(author=>`<section class="shelf-list"><h2 id="${slug(author)}">${escape(author)}</h2><ul>${byAuthor.get(author).map(b=>`<li><a href="/book/${pageName(b)}">${escape(b.title)}</a><span>${escape(b.category||'')}</span></li>`).join('')}</ul></section>`).join('\n')}
</main>`;
  return layout({title:'Authors · The Library After Dark',description:`The ${authors.length} writers in the Library After Dark, with every one of their books on the shelves.`,canonical:`${SITE}/book/authors.html`,body});
}
// The books of each International Wing room, in their own language: the pages its letters and links point to.
const SHELVES_ES={Comedy:'Comedia',Society:'Novela y sociedad',Drama:'Teatro',Satire:'Picaresca y sátira',Poetry:'Poesía',Legend:'Leyendas',History:'Historia',Philosophy:'Ideas',Conscience:'Conciencia',Romance:'Amor',Ghosts:'Cuentos de miedo',Strange:'Lo extraño',Wonder:'Para los más jóvenes',Epic:'Epopeya'};
const SHELVES_PT={Romance:'Amor',Satire:'Sátira',Society:'Romance e sociedade',Poetry:'Poesia',Legend:'Lendas',Adventure:'Aventura',Epic:'Epopeia',Strange:'O estranho',Drama:'Teatro',Journey:'Viagens',History:'História',Philosophy:'Ideias'};
const SHELVES_FR={Society:'Roman et société',Romance:'Amour',Adventure:'Aventure',Poetry:'Poésie',Drama:'Théâtre',Philosophy:'Idées',Satire:'Satire et conte philosophique',Strange:'L’étrange',Mystery:'Mystère',Wonder:'Contes',History:'Histoire',Journey:'Voyages',Essays:'Essais'};
const SHELVES_LA={Epic:'Epic',Poetry:'Poetry',History:'History',Oratory:'Oratory',Philosophy:'Philosophy and faith',Drama:'Drama',Science:'Science',Food:'The kitchen',Learners:'For learners'};
const SHELVES_IT={Poetry:'Poesia',Epic:'Poemi',Society:'Romanzo e società',Romance:'Amore',Drama:'Teatro',Stories:'Novelle',Adventure:'Avventura',History:'Storia',Philosophy:'Idee',Wonder:'Per i più giovani',Legend:'Fiabe',Strange:'Il fantastico',Journey:'Viaggi',Satire:'Satira'};
const SHELVES_UK={Poetry:'Поезія',Epic:'Поеми',Drama:'Драма',Society:'Повісті й романи',Romance:'Про кохання',Legend:'Легенди й казки',Satire:'Сміх і сатира',History:'Історія',Philosophy:'Думки',Stories:'Новели й оповідання',Story:'Новели й оповідання',Novel:'Повісті й романи',Fables:'Байки'};
const SHELVES_PL={Poetry:'Poezja',Epic:'Poematy',Drama:'Teatr',Society:'Powieść i społeczeństwo',Legend:'Baśnie i podania',Satire:'Śmiech i satyra',History:'Historia',Philosophy:'Myśli',Stories:'Opowiadania',Novel:'Powieści',Fables:'Bajki'};
const SHELVES_ZH={Society:'世情小說',Epic:'歷史演義',Legend:'神魔與奇想',Satire:'諷刺小說',Ghosts:'志怪',Essays:'散文與筆記',Modern:'魯迅',Philosophy:'諸子與經典',Poetry:'詩詞',History:'史書',Drama:'戲曲',Adventure:'俠義',Wonder:'蒙學'};
// Ukrainian numbers choose their noun: 1 твір, 2–4 твори, 5–20 творів (21 твір, 24 твори…).
const ukWorks=n=>n%10===1&&n%100!==11?'твір':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'твори':'творів';
// Polish numbers choose their noun too: 1 utwór, 2–4 utwory, 5–21 utworów, 22–24 utwory…
const plWorks=n=>n===1?'utwór':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'utwory':'utworów';
const LANDINGS={
  es:{path:'es',shelves:SHELVES_ES,other:'Otros',h1:'Libros en español',room:'spanish-room',button:'Entrar en la Sala de lectura en español',
    intro:n=>`${n} clásicos de España, de América y de Filipinas, de Cervantes a Rubén Darío, para leer gratis en una biblioteca en 3D que se recorre desde el navegador, también desde el móvil. Están en la Sala de lectura en español, en el ala internacional, cada uno con una nota de la bibliotecaria. Sin descargas, sin registro y sin anuncios.`,
    title:'Libros en español · The Library After Dark',description:n=>`${n} clásicos en español para leer gratis en una biblioteca en 3D, cada uno con una nota de la bibliotecaria: Cervantes, Galdós, Bécquer, Rubén Darío, Rizal y muchos más.`},
  pt:{path:'pt',shelves:SHELVES_PT,other:'Outros',h1:'Livros em português',room:'portuguese-room',button:'Entrar na Sala de leitura em português',
    intro:n=>`${n} clássicos do Brasil e de Portugal, de Camões a Machado de Assis e Eça de Queirós, para ler de graça numa biblioteca em 3D que se percorre no navegador, também no telemóvel ou no celular. Estão na Sala de leitura em português, na ala internacional, cada um com uma nota da bibliotecária. Sem downloads, sem cadastro e sem anúncios.`,
    title:'Livros em português · The Library After Dark',description:n=>`${n} clássicos em português para ler de graça numa biblioteca em 3D, cada um com uma nota da bibliotecária: Machado de Assis, Eça de Queirós, Camões, Alencar, Camilo e muitos mais.`},
  fr:{path:'fr',shelves:SHELVES_FR,other:'Autres',h1:'Livres en français',room:'french-room',button:'Entrer dans la Salle de lecture en français',
    intro:n=>`${n} classiques de France et de la francophonie, de Molière à Proust, à lire gratuitement dans une bibliothèque en 3D que l’on parcourt dans son navigateur, sur ordinateur comme sur téléphone. Ils sont rangés dans la Salle de lecture en français, dans l’aile internationale, chacun avec une note de la bibliothécaire. Sans téléchargement, sans inscription et sans publicité.`,
    title:'Livres en français · The Library After Dark',description:n=>`${n} classiques en français à lire gratuitement dans une bibliothèque en 3D, chacun avec une note de la bibliothécaire : Hugo, Flaubert, Balzac, Zola, Maupassant, Baudelaire et bien d’autres.`},
  la:{path:'la',shelves:SHELVES_LA,other:'Other',h1:'Libri Latini',room:'latin-room',button:'Enter the Latin Reading Room',
    intro:n=>`${n} books in Latin, from Virgil, Caesar and Cicero to Augustine, Saint Patrick, Descartes and Newton, and Treasure Island for learners, to read free in a 3D library you walk through in your browser, on a phone too. They are in the Latin Reading Room in the International Wing, each with a note from the librarian. No downloads, no sign-up and no adverts.`,
    title:'Libri Latini: Latin books · The Library After Dark',description:n=>`${n} Latin classics to read free in a 3D library, each with a librarian’s note: Virgil, Caesar, Cicero, Horace, Catullus, Ovid, Augustine and more.`},
  it:{path:'it',shelves:SHELVES_IT,other:'Altri',h1:'Libri in italiano',room:'italian-room',button:'Entra nella Sala di lettura in italiano',
    intro:n=>`${n} classici italiani, da Dante e Ariosto a Manzoni, Leopardi, Collodi e Pirandello, da leggere gratis in una biblioteca in 3D che si percorre nel browser, anche dal telefono. Sono nella Sala di lettura in italiano, nell’ala internazionale, ciascuno con una nota della bibliotecaria. Niente download, niente registrazione e niente pubblicità.`,
    title:'Libri in italiano · The Library After Dark',description:n=>`${n} classici in italiano da leggere gratis in una biblioteca in 3D, ciascuno con una nota della bibliotecaria: Dante, Ariosto, Manzoni, Leopardi, Collodi, Pirandello e molti altri.`},
  uk:{path:'uk',shelves:SHELVES_UK,other:'Інше',h1:'Книжки українською',room:'ukrainian-room',button:'Увійти до Української читальні',
    intro:n=>`${n} ${ukWorks(n)} української класики, від «Енеїди» Котляревського і Шевченка до Лесі Українки, Франка й Коцюбинського, які можна безкоштовно читати в 3D-бібліотеці просто в браузері, зокрема з телефона. Вони стоять в Українській читальні Міжнародного крила, кожна з приміткою бібліотекарки. Тексти з Вікіджерел. Без завантажень, без реєстрації й без реклами.`,
    title:'Книжки українською · The Library After Dark',description:n=>`${n} ${ukWorks(n)} української класики для безкоштовного читання в 3D-бібліотеці, кожен із приміткою бібліотекарки: Шевченко, Франко, Леся Українка, Коцюбинський, Котляревський та інші.`},
  pl:{path:'pl',shelves:SHELVES_PL,other:'Inne',h1:'Książki po polsku',room:'polish-room',button:'Wejdź do Czytelni polskiej',
    intro:n=>`${n} ${plWorks(n)} po polsku, od Kochanowskiego i Mickiewicza po Reymonta i Schulza, do czytania za darmo w bibliotece w 3D, po której chodzi się w przeglądarce, także w telefonie. Stoją w Czytelni polskiej w skrzydle międzynarodowym, każda książka z notatką bibliotekarki. Teksty z Project Gutenberg i z Wikiźródeł. Bez pobierania, bez rejestracji i bez reklam.`,
    title:'Książki po polsku · The Library After Dark',description:n=>`${n} ${plWorks(n)} po polsku do czytania za darmo w bibliotece w 3D, każda książka z notatką bibliotekarki: Mickiewicz, Słowacki, Prus, Orzeszkowa, Reymont, Wyspiański i inni.`},
  zh:{path:'zh',shelves:SHELVES_ZH,other:'其他',h1:'中文書',room:'chinese-room',button:'進入中文閱覽室',
    intro:n=>`${n} 部中文經典，從《詩經》、《論語》到《紅樓夢》和魯迅，都可以在一座 3D 圖書館裡免費閱讀，用瀏覽器就能走進去，手機也可以。這些書放在國際館的中文閱覽室，每一本都附有館員的短評。不用下載，不用註冊，也沒有廣告。`,
    title:'中文書 · The Library After Dark',description:n=>`${n} 部中文經典，在一座 3D 圖書館裡免費閱讀，每一本都附有館員的短評：紅樓夢、三國志演義、西遊記、水滸傳、聊齋志異、魯迅等。`}
};
function languagePage(lang,books){
  const L=LANDINGS[lang],groups=new Map();for(const b of books){const shelf=L.shelves[b.category]||b.category||L.other;(groups.get(shelf)||groups.set(shelf,[]).get(shelf)).push(b)}
  const body=`<main class="catalogue">
<h1>${L.h1}</h1>
<p class="intro">${L.intro(books.length)}</p>
<a class="read" href="/?room=${L.room}">${L.button}</a>
${[...groups.keys()].sort((a,b)=>a.localeCompare(b,lang)).map(shelf=>`<section class="shelf-list"><h2 id="${slug(shelf)}">${escape(shelf)}</h2><ul>${groups.get(shelf).map(b=>`<li><a href="/book/${pageName(b)}">${escape(b.title)}</a><span>${escape(b.author)}</span></li>`).join('')}</ul></section>`).join('\n')}
</main>`;
  return layout({title:L.title,description:L.description(books.length),canonical:`${SITE}/${L.path}/`,body,words:WORDS[lang]});
}
// The page for teachers: the set texts on the Set Texts Room's walls (set-texts-room.js), each with ways to read it,
// its plain text with a contents of chapters, acts and scenes to link to, and its LibriVox recording where there is one.
// The poems in the bundled anthology, each with the address read.html gives its heading (the same slug, from the
// capitalised heading), in the order and sections the book has them.
function anthologyPoems(){
  let text;try{text=zlib.gunzipSync(fs.readFileSync(path.join(root,'texts','bundled-gzip',`pg${ANTHOLOGY.id}.txt.gz`))).toString('utf8')}catch(e){return []}
  const slug=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\u0400-\u04ff\u4e00-\u9fff]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48).replace(/-+$/,'');
  const body=text.slice(text.indexOf('***',text.indexOf('*** START')+3)+3,text.indexOf('*** END')),poems=[];let section='';
  for(const part of body.split(/\n\n\n+/).map(p=>p.trim()).filter(Boolean).slice(1)){const blocks=part.split(/\n\n+/);
    if(blocks.length===1){section=part.toLowerCase().replace(/(^|\s)\w/g,c=>c.toUpperCase()).replace(/ And /g,' and ');continue}
    const heading=blocks[0].trim(),title=POEMS.find(p=>p[1].toUpperCase()===heading)?.[1]||heading;
    poems.push({section,title,poet:blocks[1].trim(),id:slug(heading)})}
  return poems;
}
function setTextsPage(listed){
  const byId=new Map(listed.map(b=>[b.id,b])),ids=re=>idsIn('set-texts-room.js',re);
  // The new arrivals in the order data/new-books.js lists them, as the room shelves them.
  const list=read('data/new-books.js'),at=b=>list.indexOf(`'${b.title.replace(/'/g,'’')}'`);
  const arrivals=listed.filter(b=>b.arrivalRooms.includes('set-texts')).sort((a,b)=>at(a)-at(b)).map(b=>b.id),[first,...rest]=arrivals;
  const plays=[...new Set([...(first?[first]:[]),...ids(/const PLAYS=\[([^\]]*)\]/),...rest])].map(id=>byId.get(id)).filter(Boolean);
  const novels=ids(/const NOVELS=\[([^\]]*)\]/).map(id=>byId.get(id)).filter(Boolean);
  const poems=anthologyPoems(),anthology=byId.get(ANTHOLOGY.id),poemsPage=anthology&&pageName(anthology);
  const poemEntry=p=>`<li><a href="/read.html?book=${ANTHOLOGY.id}&amp;from=${encodeURIComponent(poemsPage)}#${p.id}">${escape(p.title)}</a> <span>${escape(p.poet)}</span></li>`;
  const poetry=anthology&&poems.length?`<section class="shelf-list"><h2 id="poetry">Poetry: the anthologies</h2><p>${poems.length} poems from the GCSE anthologies, all those old enough to be in the public domain, bound as one book, <a href="/book/${poemsPage}">${escape(ANTHOLOGY.title)}</a>, which lies open on the lectern in the Set Texts Room. Each poem has a short note and a link of its own; the modern poems in the same anthologies are still in copyright, so they are not here.</p>
${[...new Set(poems.map(p=>p.section))].map(section=>`<h3>${escape(section)}</h3><ul>${poems.filter(p=>p.section===section).map(poemEntry).join('')}</ul>`).join('\n')}</section>`:'';
  const audio=id=>{try{const a=JSON.parse(read(`data/audio/${id}.json`)),folder=(a.chapters?.[0]?.url||'').match(/archive\.org\/download\/([^/]+)\//)?.[1];return folder?{url:`https://archive.org/details/${folder}`,hours:Math.max(1,Math.round(a.seconds/360)/10)}:null}catch(e){return null}};
  const entry=b=>{const page=pageName(b),listen=audio(b.id);return `<li class="set-text"><h3><a href="/book/${page}">${escape(b.title)}</a> <span>${escape(b.author)}</span></h3>
${b.note?`<p>${escape(b.note)}</p>`:''}<p class="ways"><a href="/?book=${b.id}">Read it in the 3D library</a> · <a href="/read.html?book=${b.id}&amp;from=${encodeURIComponent(page)}">Plain text, with a link to each ${/Drama/.test(b.category)?'act and scene':'chapter'}</a>${listen?` · <a href="${listen.url}">Listen: the LibriVox recording (${listen.hours} hours)</a>`:''}</p></li>`};
  const body=`<main class="catalogue set-texts">
<h1>Set texts</h1>
<p class="intro">The plays, novels and poems most often set for GCSE English Literature, free to read in the Library After Dark: no account, no advertising, and it works on phones and school computers alike. In the library they stand in the Set Texts Room, through a door in the English Reading Room.</p>
<a class="read" href="/?room=set-texts">Go to the Set Texts Room</a>
<section class="shelf-list"><h2>Setting a chapter or a scene</h2><p>Open a book’s plain text and choose Contents: every chapter, act and scene has an address of its own, such as <code>read.html?book=46#stave-iii</code> for the third stave of <i>A Christmas Carol</i>. Copy it into a homework post and the page opens at that place. A student’s place in each book is kept on their device, and a reading card (four words and two digits) carries it between home and school without an account.</p></section>
<section class="shelf-list"><h2 id="shakespeare">Shakespeare</h2><ul class="set-list">${plays.map(entry).join('\n')}</ul></section>
<section class="shelf-list"><h2 id="novels">The nineteenth-century novel</h2><ul class="set-list">${novels.map(entry).join('\n')}</ul></section>
${poetry}
<p class="intro">Every text is in the public domain, from Project Gutenberg; the recordings are LibriVox’s, read by volunteers. Something missing? The library takes suggestions in its visitors’ book.</p>
</main>`;
  return layout({title:'Set texts for GCSE English Literature · The Library After Dark',description:`Free set texts for GCSE English Literature: ${[...plays,...novels].slice(0,6).map(b=>b.title).join(', ')} and more, with links to every chapter and scene and free audiobooks.`,canonical:`${SITE}/set-texts/`,body});
}
// The Map Room's page for teachers, map-room/index.html: the themes the hall can be taught from, and every map in it with
// where it hangs, its size, who holds it and a link that opens it in the library's map viewer (?room=maps&map=<key>,
// and &mark=<n> for a place marked on it). Its data is map-room.js's own (window.ATHENAEUM_MAP_ROOM) and the credits in
// assets/maps/maps.json, so it cannot drift from the room.
export function mapRoomData(){
  const context={window:{},Math,console};vm.runInNewContext(read('map-room.js'),context,{filename:'map-room.js'});
  let manifest={};try{manifest=JSON.parse(read('assets/maps/maps.json'))}catch(e){}
  return {...context.window.ATHENAEUM_MAP_ROOM,manifest};
}
const MAP_THEMES=[
  ['scale','Scale: wall maps and maps from books',['waldseemuller','mercator','smith','ortelius','snow','psalter','peutinger'],'Below the gallery every map whose size is known hangs at its real size, with a brass rule along the dado, so a wall map printed on twelve or eighteen sheets can be set beside an atlas map no larger than a book opened flat. In the map viewer, All to scale lays every sized map out at one scale beside a reader 1.7 metres tall. The maps whose size is not known hang above the gallery, under a sign that says they are not to scale.'],
  ['projections','Projections',[],'A lectern near the door draws the same coasts on five projections, with circles that are all the same size on the globe, so that the stretching shows; its wheel turns to the next. Beside it stand two globes at the size of Coronelli’s for Louis XIV, 3.87 metres across, and the world in two hemispheres is laid in the floor between them.'],
  ['making','How maps were made',[],'A glazed case near the door holds the instruments the land and the sea were measured with (Gunter’s chain, the compass and log line, the mariner’s astrolabe, the theodolite) and the four ways maps were made and copied: the pen, the woodcut, copper engraving and lithography. A plane table with a survey begun and a waywiser stand across the way in, and in the Drawing Office Colby’s compensation bars lie on a trestle.'],
  ['medieval','The world before Mercator',['hereford','ebstorf','psalter','t-o','catalan','fra-mauro','martellus'],'The medieval world maps put Jerusalem at the centre and Paradise in the east, at the top; they are pictures of history and faith as much as of places. The charts and manuscripts drawn by hand, each the only one of its kind, hang on the west wall in the order they were made.'],
  ['elsewhere','Maps from elsewhere',['kangnido','tupaia','cheonhado','stick-chart','holm-ammassalik'],'Europe was not the only place where maps were made, and not every map is drawn on paper: a Korean world map of 1402, a chart drawn by a Polynesian navigator for Cook’s officers, a Marshallese chart of sticks and shells, and wooden maps carved in east Greenland.'],
  ['thematic','Maps of things: thematic maps',['hondius-religions','halley-1701','woodbridge-1823','minard-1869','booth-1898','snow','smith'],'The Drawing Office, through the arch in the hall’s south wall, hangs maps that show how something is spread over the world: lines of equal value (Halley’s and Woodbridge’s isolines), areas coloured by value (Booth’s London), a band as wide as a flow (Minard’s), dots (Snow’s, on the map table in the hall) and areas coloured by kind (Smith’s geology, on the north wall).'],
  ['ireland','The survey of Ireland',['petty-1685','petty-waterford','os-londonderry','os-tyrone-46','hull-geology'],'The Drawing Office’s west wall follows Ireland from William Petty’s Down Survey of the 1650s to the Ordnance Survey’s six-inch maps, begun in 1825, with the base line on Lough Foyle in brass across the floor and a name book open at the townlands; Brian Friel’s Translations is set among that survey’s sappers.']
];
function mapRoomPage(){
  const {MAPS,SIZES,HOLDERS,HANG,TABLE,ELSEWHERE,ANNEX_HANG,MARKS,PROJECTIONS,manifest}=mapRoomData();
  const WALLS={north:'the north wall',south:'the south wall',east:'the east wall',west:'the west wall'};
  const where=key=>{const h=HANG.find(e=>e[0]===key);if(h)return h[3]>4.6?`The gallery, ${WALLS[h[1]]}`:`The hall, ${WALLS[h[1]]}`;
    if(TABLE.some(e=>e[0]===key))return 'The map table';if(ELSEWHERE.some(e=>e[0]===key))return 'The table of maps from elsewhere';
    const a=ANNEX_HANG.find(e=>e[0]===key);return a?`The Drawing Office, ${WALLS[a[1]]}`:''};
  const fmt=n=>n>=100?`${(n/100).toFixed(2).replace(/\.?0+$/,'')} m`:`${n} cm`;
  const size=key=>{const s=SIZES[key];return s?`${fmt(s[0])} × ${fmt(s[1])} (${s[2]})`:'Not given here: not to scale'};
  const open=(key,mark)=>`/?room=maps&amp;map=${encodeURIComponent(key)}${mark?`&amp;mark=${mark}`:''}`;
  const order=[...HANG.map(e=>e[0]),...TABLE.map(e=>e[0]),...ELSEWHERE.map(e=>e[0]),...ANNEX_HANG.map(e=>e[0])];
  const theme=([id,name,keys,text])=>`<section class="shelf-list"><h2 id="${id}">${escape(name)}</h2><p>${escape(text)}</p>${id==='projections'?`<ul class="set-list">${PROJECTIONS.map(p=>`<li><strong>${escape(p.name)}</strong>, ${escape(p.when)}<span>${escape(p.card)}</span></li>`).join('')}</ul>`:''}${keys.length?`<ul>${keys.filter(k=>MAPS[k]).map(k=>`<li><a href="${open(k)}">${escape(MAPS[k][0])}</a><span>${escape(MAPS[k][1])}</span></li>`).join('')}</ul>`:''}</section>`;
  const entry=key=>{const [title,maker,note]=MAPS[key],held=HOLDERS[key],info=manifest[key]||{},marks=MARKS[key]||[];
    return `<li class="set-text" id="map-${escape(key)}"><h3><a href="${open(key)}">${escape(title)}</a> <span>${escape(maker)}</span></h3><p>${escape(note)}</p>
<dl><dt>Where</dt><dd>${escape(where(key))}</dd><dt>Size</dt><dd>${escape(size(key))}</dd>${held?`<dt>Held by</dt><dd>${held[1]?`<a href="${escape(held[1])}" rel="noopener">${escape(held[0])}</a>`:escape(held[0])}</dd>`:''}<dt>Picture</dt><dd>${info.drawn?'Drawn for the library after the poem':info.page?`<a href="${escape(info.page)}" rel="noopener">Wikimedia Commons</a>, in the public domain`:'Not yet fetched'}</dd></dl>
${marks.length?`<p class="ways">Marked on it: ${marks.map(([,,name],i)=>`<a href="${open(key,i+1)}">${escape(name)}</a>`).join(' · ')}</p>`:''}</li>`};
  const body=`<main class="catalogue set-texts">
<h1>The Map Room <small>For those who teach and study the history of maps</small></h1>
<p class="intro">A great hall of old maps in the Library After Dark, free to walk through in a web browser, on a phone or a school computer, with no account and no advertising. Below its gallery every map whose size is known hangs at its real size; through an arch, the Drawing Office holds maps of things and the survey of Ireland. Any map can be taken down and looked at closely, and its card says who made it, who holds it and how large it is.</p>
<a class="read" href="/?room=maps">Go to the Map Room</a><a class="plain" href="/?room=drawing-office">Or straight to the Drawing Office</a>
<section class="shelf-list"><h2>Sending a class to a map</h2><p>Every map below has a link of its own, which opens the library in the Map Room with that map down in the viewer, such as <code>libraryafterdark.space/?room=maps&amp;map=snow</code> for John Snow’s cholera map. Some maps have places marked on them; add <code>&amp;mark=1</code> (or 2, 3…) to open the map at that place, ringed, with a sentence about it. In the viewer, the arrows go round the room’s maps, All to scale sets them side by side at one scale, and Escape puts the map back.</p></section>
${MAP_THEMES.map(theme).join('\n')}
<section class="shelf-list"><h2 id="maps">Every map in the room</h2><ul class="set-list">${order.map(entry).join('\n')}</ul></section>
<p class="intro">Every picture is a public-domain photograph or scan from Wikimedia Commons, credited on its card to the library or collection that holds the original; sizes are given only where they are well attested. Corrections and suggestions are welcome in the library’s visitors’ book.</p>
</main>`;
  return layout({title:'The Map Room, for teachers · The Library After Dark',description:'A free hall of old maps at their real size, from the Hereford Mappa Mundi to the Ordnance Survey, with thematic maps, projections and the instruments maps were made with: links for teaching the history of cartography.',canonical:`${SITE}/map-room/`,body});
}
const CSS=`:root{--bg:#120e0b;--panel:#1d1712;--ink:#efe3c8;--soft:#c9b894;--gold:#d7ae60;--line:#3a2e22;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 Georgia,'Times New Roman',serif}
a{color:var(--gold)}a:hover{color:#f3d08a}
.top{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid var(--line)}
.top .home{font-size:15px;letter-spacing:.18em;text-transform:uppercase;text-decoration:none;color:var(--soft)}.top nav{display:flex;gap:18px;flex-wrap:wrap;font-size:16px}.top .enter{color:var(--ink)}
main{max-width:980px;margin:0 auto;padding:40px 24px}
.book{display:grid;grid-template-columns:minmax(180px,300px) 1fr;gap:40px;align-items:start}
@media (max-width:720px){.book{grid-template-columns:1fr}.cover{max-width:220px}}
.cover{width:100%;height:auto;border-radius:4px;box-shadow:0 18px 40px rgba(0,0,0,.55)}
.cover.drawn{aspect-ratio:2/3;background:var(--bg);background:linear-gradient(160deg,var(--bg),#070605);border:2px solid var(--fg);outline:1px solid var(--fg);outline-offset:-10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:26px 18px;text-align:center;color:var(--fg)}
.cover.drawn small{letter-spacing:.2em;font-size:11px}.cover.drawn strong{font-size:22px;line-height:1.25}.cover.drawn span{font-style:italic;font-size:14px}
.shelf{margin:0;color:var(--soft);font-size:14px;letter-spacing:.14em;text-transform:uppercase}
h1 small{display:block;font-size:.4em;color:var(--soft);margin-top:.3em}h1{font-weight:normal;font-size:clamp(30px,5vw,44px);line-height:1.15;margin:.2em 0 .3em}
.author{margin:0 0 1.4em;font-style:italic;color:var(--soft)}
blockquote{margin:0 0 1.6em;padding:20px 24px;background:var(--panel);border-left:3px solid var(--gold);border-radius:0 6px 6px 0}blockquote p{margin:0 0 .6em}
cite{display:block;font-size:15px;color:var(--soft)}cite:before{content:'— '}
.read{display:inline-block;margin:0 0 1.8em;padding:14px 22px;background:var(--gold);color:#1a120a;text-decoration:none;border-radius:6px;font-size:18px}.read:hover{background:#f0c878;color:#1a120a}
.plain{display:inline-block;margin:0 0 1.8em 14px;color:var(--gold);font-size:16px}.plain:hover{color:#f0c878}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;margin:0;font-size:16px}dt{color:var(--soft)}dd{margin:0}
.more,.shelf-list{max-width:980px;margin:0 auto;padding:0 24px 24px}.more h2,.shelf-list h2{font-weight:normal;font-size:22px;border-bottom:1px solid var(--line);padding-bottom:6px}
.more ul,.shelf-list ul{list-style:none;margin:0;padding:0;columns:2 280px;column-gap:32px}.more li,.shelf-list li{break-inside:avoid;padding:4px 0}.more li span,.shelf-list li span{display:block;font-size:14px;color:var(--soft)}
.catalogue .shelf-list{padding:0 0 18px}.intro{color:var(--soft)}
.filter{display:block;margin:0 0 28px;color:var(--soft);font-size:16px}.filter input{display:block;width:100%;max-width:420px;margin-top:6px;padding:10px 12px;font:inherit;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:6px}
ul.set-list{columns:1}.set-text{padding:10px 0 14px!important;border-bottom:1px solid var(--line)}.set-text h3{margin:0 0 .3em;font-weight:normal;font-size:20px}.set-text h3 span{display:inline;font-size:15px;color:var(--soft);font-style:italic;margin-left:.4em}
.set-text p{margin:.2em 0;font-size:16px}.set-text .ways{font-size:15px}code{font-size:.9em;color:var(--ink);background:var(--panel);padding:1px 5px;border-radius:4px}
footer{border-top:1px solid var(--line);padding:24px;text-align:center;color:var(--soft);font-size:15px}
`;

export function build(){
  const {books,whereIs}=loadCatalogue();
  const listed=books.filter(b=>b.title&&b.author).sort((a,b)=>a.title.localeCompare(b.title));
  const byAuthor=new Map(),byShelf=new Map(),byLanguage=new Map();for(const b of listed){if(b.language)(byLanguage.get(b.language)||byLanguage.set(b.language,[]).get(b.language)).push(b);(byAuthor.get(b.author)||byAuthor.set(b.author,[]).get(b.author)).push(b);(byShelf.get(b.category||'Other')||byShelf.set(b.category||'Other',[]).get(b.category||'Other')).push(b)}
  const editions=new Map();for(const b of listed)editions.set(`${b.title}|${b.author}`,(editions.get(`${b.title}|${b.author}`)||0)+1);
  const dir=path.join(OUT,'book');fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
  for(const book of listed)fs.writeFileSync(path.join(dir,pageName(book)),bookPage(book,{whereIs,byAuthor,byShelf,byLanguage,editions}));
  for(const lang of Object.keys(LANDINGS)){const out=path.join(OUT,LANDINGS[lang].path);fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),languagePage(lang,byLanguage.get(lang)||[]))}
  {const out=path.join(OUT,'map-room');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),mapRoomPage())}
  {const out=path.join(OUT,'set-texts');fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),setTextsPage(listed))}
  fs.writeFileSync(path.join(dir,'index.html'),cataloguePage(listed,byShelf));fs.writeFileSync(path.join(dir,'authors.html'),authorsPage(byAuthor));fs.writeFileSync(path.join(dir,'book.css'),CSS);
  const urls=[`${SITE}/`,`${SITE}/book/`,`${SITE}/book/authors.html`,`${SITE}/es/`,`${SITE}/pt/`,`${SITE}/fr/`,`${SITE}/la/`,`${SITE}/it/`,`${SITE}/uk/`,`${SITE}/pl/`,`${SITE}/zh/`,`${SITE}/set-texts/`,`${SITE}/map-room/`,...listed.map(b=>`${SITE}/book/${pageName(b)}`)];
  fs.writeFileSync(path.join(OUT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${encodeURI(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  return {pages:listed.length,withNotes:listed.filter(b=>b.note).length};
}
if(import.meta.url===`file://${process.argv[1]}`){const result=build();console.log(`${result.pages} book pages written (${result.withNotes} with a librarian’s note).`)}
