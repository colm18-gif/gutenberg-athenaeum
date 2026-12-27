const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');

const wing=fs.readFileSync('international-wing.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const shelves=[...load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),...load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING')],spanish=shelves.filter(entry=>entry[4]==='spanish'),portuguese=shelves.filter(entry=>entry[4]==='portuguese');

test('the Spanish Reading Room has its classics, each with a note in Spanish',()=>{
  assert.ok(spanish.length>=40,`${spanish.length} Spanish books`);
  assert.equal(new Set(spanish.map(entry=>entry[1])).size,spanish.length,'each title once');
  for(const [,title,,,,note] of spanish){
    assert.ok(note&&note.length>=80,`${title} needs a librarian’s note`);
    assert.match(note,/\b(el|la|los|las|de|que|en|un|una)\b/,`${title}: the note should be in Spanish`);
    assert.doesNotMatch(note,/\b(the|and|which|with)\b/i,`${title}: the note should be in Spanish`);
  }
  // There is a place on the racks for every book (ten across three tiers on the north wall, six on the west).
  assert.match(wing,/cols=def\.window\?12:10/);assert.match(wing,/for\(let row=0;row<3;row\+\+\)for\(let i=0;i<cols;i\+\+\)/);assert.match(wing,/for\(let row=0;row<3;row\+\+\)for\(let i=0;i<6;i\+\+\)/);
  assert.ok(spanish.length<=48,'more books than places on the racks');
});

test('the Portuguese Reading Room has its classics, each with a note in Portuguese',async()=>{
  const {ROOMS,ROOM_LANGUAGES}=await import('./scripts/new-books.mjs');assert.ok(ROOMS.includes('portuguese'));assert.equal(ROOM_LANGUAGES.portuguese,'pt');
  assert.ok(portuguese.length>=35&&portuguese.length<=48,`${portuguese.length} Portuguese books`);
  assert.equal(new Set(portuguese.map(entry=>entry[1])).size,portuguese.length,'each title once');
  for(const [id,title,,,,note] of portuguese){
    assert.ok(Number.isInteger(id),`${title}: give its number from Gutenberg's catalogue`);
    assert.ok(note&&note.length>=80,`${title} needs a librarian’s note`);
    assert.match(note,/\b(o|a|os|as|de|que|em|um|uma|do|da)\b/,`${title}: the note should be in Portuguese`);
    assert.doesNotMatch(note,/\b(the|and|which|with)\b/i,`${title}: the note should be in Portuguese`);
  }
  // Titles are shared with no other Portuguese book: data/new-books-resolved.js is keyed by title and language.
  for(const [,title,,,room] of shelves)if(room!=='portuguese')assert.ok(!portuguese.some(entry=>entry[1]===title),title);
});

test('the pipeline looks for Spanish books in Spanish, and counts accented words whole',async()=>{
  const {ROOMS,ROOM_LANGUAGES,countWords}=await import('./scripts/new-books.mjs');
  assert.ok(ROOMS.includes('spanish'));assert.equal(ROOM_LANGUAGES.spanish,'es');
  assert.equal(countWords('*** START OF THE PROJECT GUTENBERG EBOOK X ***\nLa canción del pirata, ¡qué alegría!\n*** END OF THE PROJECT GUTENBERG EBOOK X ***'),6);
  const newBooks=fs.readFileSync('scripts/new-books.mjs','utf8'),daily=fs.readFileSync('scripts/daily-room.mjs','utf8');
  assert.match(newBooks,/const language=ROOM_LANGUAGES\[room\]\|\|'en'/);assert.match(newBooks,/\{language\}\)/);
  // A translation cannot stand in for the Spanish text: the text's own Language line must say Spanish.
  const {textMatches}=await import('./scripts/daily-room.mjs'),head=lang=>`Title: Marianela\nAuthor: Benito Pérez Galdós\nLanguage: ${lang}\n`;
  assert.ok(textMatches(head('Spanish'),'Marianela','Benito Pérez Galdós','es'));assert.ok(!textMatches(head('English'),'Marianela','Benito Pérez Galdós','es'));assert.ok(textMatches(head('English'),'Marianela','Benito Pérez Galdós'));
  assert.match(daily,/gutendex\.com\/books\?languages=\$\{language\}/);
  const {authorMatches}=await import('./scripts/daily-room.mjs');assert.ok(authorMatches('Anónimo','Anonymous'));
  assert.match(fs.readFileSync('.github/workflows/new-books.yml','utf8'),/branches: \[main, 'claude\/\*\*'\]/);
});

test('the International Wing is a room behind its own door, built only when needed',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert.ok(order.indexOf('international-wing.js')>-1&&order.indexOf('international-wing.js')<order.indexOf('game.js'));
  assert.match(wing,/const DOOR=\{x:8\.6,z:30\.45,yaw:Math\.PI\}/,'on the Grand Hall’s south wall, beside the visitors’ book');
  // Well away from the other rooms behind doors (all at x -330).
  assert.match(wing,/spanish:\{cx:-410,cz:100,w:24,d:15,h:6,language:'es'/);assert.match(wing,/portuguese:\{cx:-410,cz:132,w:24,d:15,h:6,language:'pt'/);
  // Each room is built on approach and freed on its own; the wing's two lamps follow the reader instead of multiplying.
  assert.match(wing,/if\(key!==here&&t-lastNeeded\[key\]>KEEP&&!isHolding\(\)/);assert.match(wing,/function placeLamps\(key\)\{\s*if\(!lamps\)/);
  assert.doesNotMatch(wing.slice(wing.indexOf('function buildRoom'),wing.indexOf('function placeLamps')),/PointLight/,'rooms borrow the wing’s lamps');
  assert.match(wing,/data=\{type:'intl-go',room:key,door:key,title,author,action:'ENTER'\}/,'a door for each room in the lobby');assert.match(wing,/portuguese:\['SALA DE LEITURA EM PORTUGUÊS'/);assert.match(wing,/中文閱覽室/);
  assert.match(game,/const internationalWing=window\.createInternationalWing\?\.\(/);
  assert.match(game,/arrivals:room=>newArrivals\.list\(room\)/);
  assert.match(game,/if\(internationalWing\?\.contains\(x,z\)\)return 'international-wing';/);
  assert.match(game,/\['international-wing','The International Wing'\]/);
  assert.match(game,/internationalWing\?\.update\(t\)/);
  assert.match(game,/'international-wing':internationalWing&&\(\(\)=>enterWing\('hub'\)\),'spanish-room':internationalWing&&\(\(\)=>enterWing\('spanish'\)\),'portuguese-room':internationalWing&&\(\(\)=>enterWing\('portuguese'\)\)/);
  assert.match(game,/pt:'portuguese-room',portuguese:'portuguese-room'/);
  assert.match(game,/international:'international-wing',wing:'international-wing',lobby:'international-wing',spanish:'spanish-room',espanol:'spanish-room',es:'spanish-room'/);
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'international-wing':\{beds:/);
  // A link into the wing is greeted in Spanish on the entry screen.
  assert.match(html,/rooms:\['es','spanish','espanol','español','spanish-room'\]/);assert.match(html,/rooms:\['pt','portuguese','portugues','português','portuguese-room'\]/);
  assert.match(html,/enter:'Entrar en la biblioteca'/);assert.match(html,/enter:'Entrar na biblioteca'/);
});

test('Spanish books are known to be Spanish: word help steps aside, and their pages are in Spanish',()=>{
  assert.match(game,/ROOM_LANGUAGES=\{spanish:'es',portuguese:'pt'[,}]/);assert.match(game,/if\(ROOM_LANGUAGES\[room\]\|\|found\.language&&found\.language!=='en'\)book\.language=ROOM_LANGUAGES\[room\]\|\|found\.language/);
  const help=fs.readFileSync('word-help.js','utf8');
  assert.match(help,/function enabled\(\)\{return !foreign&&/);assert.match(help,/foreign=!!book\?\.language&&book\.language!=='en'/);
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'intl-pages-'));
  execFileSync(process.execPath,['scripts/book-pages.mjs'],{env:{...process.env,OUT:out}});
  const landing=fs.readFileSync(path.join(out,'es/index.html'),'utf8');
  assert.match(landing,/<html lang="es">/);assert.match(landing,/<h1>Libros en español<\/h1>/);assert.match(landing,/href="\/\?room=spanish-room"/);
  assert.match(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8'),/<loc>https:\/\/libraryafterdark\.space\/es\/<\/loc>/);
  assert.equal(fs.readFileSync('es/index.html','utf8'),landing,'run: node scripts/book-pages.mjs');
  const pt=fs.readFileSync(path.join(out,'pt/index.html'),'utf8');
  assert.match(pt,/<html lang="pt">/);assert.match(pt,/<h1>Livros em português<\/h1>/);assert.match(pt,/href="\/\?room=portuguese-room"/);
  assert.equal(fs.readFileSync('pt/index.html','utf8'),pt,'run: node scripts/book-pages.mjs');
  const resolved=load('data/new-books-resolved.js','ATHENAEUM_NEW_BOOKS_RESOLVED')?.books||{};
  const found=spanish.map(entry=>resolved[`${entry[1]} [es]`]).find(Boolean);
  if(found){
    const page=fs.readdirSync(path.join(out,'book')).find(f=>f.startsWith(`${found.id}-`)),text=fs.readFileSync(path.join(out,'book',page),'utf8');
    assert.match(text,/<html lang="es">/);assert.match(text,/<cite>La bibliotecaria<\/cite>/);assert.match(text,/"inLanguage":"es"/);
    assert.match(text,/<a href="\/\?room=spanish-room">El ala internacional: Sala de lectura en español<\/a>/);assert.doesNotMatch(text,/<p class="shelf">(Society|Comedy|Poetry|History)<\/p>/);
  }
});

test('the Chinese Reading Room: classics in Chinese behind the red door, matched and counted by the character',async()=>{
  const chinese=shelves.filter(entry=>entry[4]==='chinese');
  const {ROOMS,ROOM_LANGUAGES,countWords}=await import('./scripts/new-books.mjs');assert.ok(ROOMS.includes('chinese'));assert.equal(ROOM_LANGUAGES.chinese,'zh');
  assert.ok(chinese.length>=35&&chinese.length<=48,`${chinese.length} Chinese books`);
  assert.equal(new Set(chinese.map(entry=>entry[1])).size,chinese.length,'each title once');
  for(const [id,title,author,,,note] of chinese){
    assert.ok(Number.isInteger(id),`${title}: give its number from Gutenberg's catalogue`);
    assert.match(author,/^\p{Script=Han}+ \([A-Za-z' ]+\)$/u,`${title}: write the author as 曹雪芹 (Cao Xueqin), so the pinyin in the text's header can be checked`);
    assert.ok(note&&note.length>=40,`${title} needs a librarian’s note`);assert.match(note,/[。」]$/,`${title}: the note should be in Chinese`);
    assert.doesNotMatch(note,/[简这说书们对]/,`${title}: the note should be in traditional characters`);
  }
  const {textMatches}=await import('./scripts/daily-room.mjs'),head=(title,author,lang)=>`Title: ${title}\nAuthor: ${author}\nLanguage: ${lang}\n`;
  assert.ok(textMatches(head('紅樓夢','Xueqin Cao','Chinese'),'紅樓夢','曹雪芹 (Cao Xueqin)','zh'));
  assert.ok(!textMatches(head('紅樓夢','Xueqin Cao','English'),'紅樓夢','曹雪芹 (Cao Xueqin)','zh'),'a translation is not the text');
  assert.ok(!textMatches(head('三國志演義','Guanzhong Luo','Chinese'),'紅樓夢','曹雪芹 (Cao Xueqin)','zh'));
  assert.ok(!textMatches(head('紅樓夢','Guanzhong Luo','Chinese'),'紅樓夢','曹雪芹 (Cao Xueqin)','zh'));
  assert.equal(countWords('*** START OF THE PROJECT GUTENBERG EBOOK X ***\n滿紙荒唐言，一把辛酸淚。\n*** END OF THE PROJECT GUTENBERG EBOOK X ***'),10,'Chinese is counted by the character');
  // The red door in the Spanish room opens now, onto a room of its own.
  assert.match(wing,/chinese:\{cx:-470,cz:100,w:24,d:15,h:6,language:'zh'/);assert.match(wing,/chinese:\['中文閱覽室'/);assert.doesNotMatch(wing,/intl-coming/);
  assert.match(game,/ROOM_LANGUAGES=\{spanish:'es',portuguese:'pt',chinese:'zh'[,}]/);
  assert.match(game,/zh:'chinese-room',chinese:'chinese-room'/);assert.match(game,/'chinese-room':internationalWing&&\(\(\)=>enterWing\('chinese'\)\)/);
  // The reader breaks Chinese lines between characters, since there are no spaces to break at.
  assert.match(game,/if\(CJK_CHAR\.test\(paragraph\)\)/);
  assert.match(html,/rooms:\['zh','chinese','zhongwen','chinese-room'\]/);assert.match(html,/enter:'進入圖書館'/);
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'zh-pages-'));
  execFileSync(process.execPath,['scripts/book-pages.mjs'],{env:{...process.env,OUT:out}});
  const zh=fs.readFileSync(path.join(out,'zh/index.html'),'utf8');
  assert.match(zh,/<html lang="zh-Hant">/);assert.match(zh,/<h1>中文書<\/h1>/);assert.match(zh,/href="\/\?room=chinese-room"/);
  assert.equal(fs.readFileSync('zh/index.html','utf8'),zh,'run: node scripts/book-pages.mjs');
  assert.match(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8'),/<loc>https:\/\/libraryafterdark\.space\/zh\/<\/loc>/);
  const {readingTime,slug}=await import('./scripts/book-pages.mjs');assert.equal(readingTime(700000,'zh-Hant'),'33 小時 20 分鐘');assert.equal(slug('紅樓夢'),'紅樓夢');
});

test('the French Reading Room: classics in French behind the blue door, kept apart from the English editions',async()=>{
  const french=shelves.filter(entry=>entry[4]==='french');
  const {ROOMS,ROOM_LANGUAGES,resolvedKey}=await import('./scripts/new-books.mjs');assert.ok(ROOMS.includes('french'));assert.equal(ROOM_LANGUAGES.french,'fr');
  // 48 on the racks, and up to 8 more in the Rayon suisse on the east wall.
  assert.ok(french.length>=35&&french.length<=56,`${french.length} French books`);
  const swiss=wing.match(/corner:\{ids:\[([\d,]+)\]/)[1].split(',').map(Number);
  assert.ok(swiss.length>=5&&swiss.length<=8,'a short Swiss shelf');
  for(const id of swiss)assert.ok(french.some(entry=>entry[0]===id),`${id} on the Swiss shelf is one of the French room's books`);
  assert.ok(french.length-swiss.length<=48,'the rest fit the racks');
  assert.match(wing,/list\.filter\(book=>!inCorner\(book\)&&!apart\(def,book\)\)/,'the Swiss books leave the racks for their own case');
  assert.equal(new Set(french.map(entry=>entry[1])).size,french.length,'each title once');
  for(const [id,title,,,,note] of french){
    assert.ok(Number.isInteger(id),`${title}: give its number from Gutenberg's catalogue`);
    assert.ok(note&&note.length>=80,`${title} needs a librarian’s note`);
    assert.match(note,/\b(le|la|les|de|du|des|et|un|une|qui)\b/,`${title}: the note should be in French`);
    assert.doesNotMatch(note,/\b(the|and|which|with)\b/i,`${title}: the note should be in French`);
  }
  // Madame Bovary is on the English shelves too: the two editions are kept under different keys.
  assert.notEqual(resolvedKey('Madame Bovary','french'),resolvedKey('Madame Bovary','shelves'));
  assert.equal(resolvedKey('Madame Bovary','french'),'Madame Bovary [fr]');
  assert.match(game,/resolved\[ROOM_LANGUAGES\[room\]\?`\$\{title\} \[\$\{ROOM_LANGUAGES\[room\]\}\]`:title\]/);
  const {textMatches}=await import('./scripts/daily-room.mjs'),head=lang=>`Title: Madame Bovary\nAuthor: Gustave Flaubert\nLanguage: ${lang}\n`;
  assert.ok(textMatches(head('French'),'Madame Bovary','Gustave Flaubert','fr'));assert.ok(!textMatches(head('English'),'Madame Bovary','Gustave Flaubert','fr'));
  // The blue door stands between the green and the red in the Spanish room's east wall.
  assert.match(wing,/french:\{cx:-470,cz:132,w:24,d:15,h:6,language:'fr'/);assert.match(wing,/french:\['SALLE DE LECTURE EN FRANÇAIS'/);
  assert.match(wing,/french:\{x:HUB\.cx\+7,z:NORTH,yaw:Math\.PI,wall:'north'\}/);assert.match(wing,/chinese:\{x:EAST,z:HUB\.cz-3\.6,yaw:-Math\.PI\/2,wall:'east'\}/);
  assert.match(game,/fr:'french-room',french:'french-room',francais:'french-room'/);assert.match(game,/'french-room':internationalWing&&\(\(\)=>enterWing\('french'\)\)/);
  assert.match(html,/rooms:\['fr','french','francais','français','french-room'\]/);assert.match(html,/enter:'Entrer dans la bibliothèque'/);
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'fr-pages-'));
  execFileSync(process.execPath,['scripts/book-pages.mjs'],{env:{...process.env,OUT:out}});
  const fr=fs.readFileSync(path.join(out,'fr/index.html'),'utf8');
  assert.match(fr,/<html lang="fr">/);assert.match(fr,/<h1>Livres en français<\/h1>/);assert.match(fr,/href="\/\?room=french-room"/);
  assert.equal(fs.readFileSync('fr/index.html','utf8'),fr,'run: node scripts/book-pages.mjs');
  assert.match(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8'),/<loc>https:\/\/libraryafterdark\.space\/fr\/<\/loc>/);
  const {readingTime}=await import('./scripts/book-pages.mjs');assert.equal(readingTime(15000,'fr'),'une heure');assert.equal(readingTime(30000,'fr'),'2 heures');
});

test('the wing’s rooms stand clear of every other place, Crusoe’s island included',()=>{
  const rooms=[...wing.matchAll(/(\w+):\{cx:(-?\d+),cz:(-?[\d.]+),w:(\d+),d:(\d+)/g)].map(m=>({key:m[1],cx:+m[2],cz:+m[3],w:+m[4],d:+m[5]}));
  // The Ukrainian room's memorial bay reaches south of its south wall: count it in.
  const bay=+wing.match(/const BAY=\{[^}]*depth:([\d.]+)/)[1],U=rooms.find(r=>r.key==='ukrainian');U.cz+=bay/2;U.d+=bay;
  assert.equal(rooms.length,9,'the lobby and eight reading rooms');
  const isle=fs.readFileSync('crusoe-island.js','utf8'),[,ix,iz]=isle.match(/ISLE=\{x:(-?\d+),z:(-?\d+)/),[,rx,rz]=isle.match(/SAND=\{rx:(\d+),rz:(\d+)\}/);
  for(const a of rooms){
    // The nearest point of the room to the island's centre must lie outside its sand.
    const px=Math.max(a.cx-a.w/2,Math.min(+ix,a.cx+a.w/2)),pz=Math.max(a.cz-a.d/2,Math.min(+iz,a.cz+a.d/2));
    assert.ok(((px-ix)/rx)**2+((pz-iz)/rz)**2>1.05,`${a.key} overlaps Crusoe’s island`);
    for(const b of rooms)if(a!==b)assert.ok(Math.abs(a.cx-b.cx)>=(a.w+b.w)/2+2||Math.abs(a.cz-b.cz)>=(a.d+b.d)/2+2,`${a.key} and ${b.key} overlap`);
  }
  // Their chairs can be sat in, and open one of the room's own books.
  assert.match(wing,/registerSeat\(\[seat,back\],chair,new THREE\.Vector3\(0,1\.28,\.08\),yaw\+Math\.PI,\{title:def\.seat\[0\],author:def\.seat\[1\],bookIds,wingRoom:key\}\);room\.ours\.push\(seat,back\)/);
  assert.match(game,/isHolding:\(\)=>!!selected,registerSeat,/);
  assert.match(game,/bm\?\.userData\?\.seatCopy\?seated\?\.seat\?\.wingRoom/);
});

test('the Latin Reading Room: Latin texts behind a stone door off the lobby, with notes and pages in English',async()=>{
  const latin=shelves.filter(entry=>entry[4]==='latin');
  const {ROOMS,ROOM_LANGUAGES}=await import('./scripts/new-books.mjs');assert.ok(ROOMS.includes('latin'));assert.equal(ROOM_LANGUAGES.latin,'la');
  assert.ok(latin.length>=30&&latin.length<=48,`${latin.length} Latin books`);
  assert.equal(new Set(latin.map(entry=>entry[1])).size,latin.length,'each title once');
  for(const [id,title] of latin)assert.ok(Number.isInteger(id),`${title}: give its number from Gutenberg's catalogue`);
  const {textMatches}=await import('./scripts/daily-room.mjs'),head=lang=>`Title: Aeneidos\nAuthor: Virgil\nLanguage: ${lang}\n`;
  assert.ok(textMatches(head('Latin'),'Aeneidos','Virgil','la'));assert.ok(!textMatches(head('English'),'Aeneidos','Virgil','la'),'a translation is not the text');
  assert.match(wing,/latin:\{cx:-470,cz:164,w:24,d:15,h:6,language:'la'/);assert.match(wing,/latin:\{x:WEST,z:HUB\.cz\+3\.6,yaw:Math\.PI\/2,wall:'west'\}/);assert.match(wing,/latin:\['CONCLAVE LATINVM'/);
  assert.match(game,/la:'latin-room',latin:'latin-room',latina:'latin-room'/);assert.match(game,/'latin-room':internationalWing&&\(\(\)=>enterWing\('latin'\)\)/);
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'la-pages-'));
  execFileSync(process.execPath,['scripts/book-pages.mjs'],{env:{...process.env,OUT:out}});
  const la=fs.readFileSync(path.join(out,'la/index.html'),'utf8');
  assert.match(la,/<html lang="en">/);assert.match(la,/<h1>Libri Latini<\/h1>/);assert.match(la,/href="\/\?room=latin-room"/);
  assert.equal(fs.readFileSync('la/index.html','utf8'),la,'run: node scripts/book-pages.mjs');
  assert.match(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8'),/<loc>https:\/\/libraryafterdark\.space\/la\/<\/loc>/);
});

test('the wing’s books load only on the way there, or on a link that may lead there',()=>{
  const main=load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),wingList=load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING');
  const WING=new Set(['spanish','portuguese','french','latin','italian','chinese','ukrainian','polish','polish-irish','polish-short','polish-moon']);
  assert.ok(main.every(entry=>!WING.has(entry[4])),'the wing’s books belong in data/new-books-wing.js');
  assert.ok(wingList.length>150&&wingList.every(entry=>WING.has(entry[4])),'only the wing’s books in data/new-books-wing.js');
  // Not among the files every visitor downloads: only for a ?book= or a ?room= in the wing.
  assert.match(html,/const WING_ROOM=\/\^\(international\|international-wing\|wing\|lobby\|spanish-room\|es\|[^)]*latin-room\|[^)]*zh[^)]*\)\$\/;[^]*?WING_ROOM\.test\(room\)\)startupScript\('data\/new-books-wing\.js'\)/);
  assert.match(html,/window\.libraryVersionedSource=src=>versionedSource\(src\)/);
  // In the library: fetched within 9 m of the door (the reader starts 10.7 m away), at one of the wing's doors, or before a link enters a room.
  assert.match(game,/add\(window\.ATHENAEUM_NEW_BOOKS\);add\(window\.ATHENAEUM_NEW_BOOKS_WING\);/);
  assert.match(game,/script\.onload=\(\)=>\{newArrivals\.add\(window\.ATHENAEUM_NEW_BOOKS_WING\);this\.ready=true;done\(\)\}/);
  assert.match(game,/<9(\|\|[^;]*)?\)+this\.load\(\)/);assert.match(game,/function enterWing\(key\)\{wingBooks\.load\(\)\.then\(\(\)=>internationalWing\.enter\(key\)\)\}/);
  assert.match(game,/\(wingBooks\.ready\?internationalWing\?\.update\(t\):wingBooks\.near\(\)\)/);
  assert.match(game,/!wingBooks\.ready&&String\(focus\.userData\?\.type\)\.startsWith\('intl-'\)/);
  assert.match(fs.readFileSync('.github/workflows/new-books.yml','utf8'),/'data\/new-books-wing\.js'/);
});

test('every chair in the rooms can be sat in',()=>{
  // The rooms behind doors pass their chairs to the library's seats and free them with the room.
  for(const [file,count] of [['evening-room.js',1],['periodicals-room.js',1],['daily-room.js',1]]){
    const source=fs.readFileSync(file,'utf8');
    assert.match(source,/registerSeat=null[,}]/,`${file} takes registerSeat`);
    assert.equal((source.match(/registerSeat\(\[/g)||[]).length,count,`${file} registers its chairs`);
    assert.match(source,/Object\.defineProperty\(data,'bookIds',\{get:/,`${file}: a seat opens one of the room's own books`);
  }
  for(const key of ['createDailyRoom','createEveningRoom','createPeriodicalsRoom'])assert.match(game,new RegExp(`window\\.${key}\\?\\.\\(\\{doorKit:getDoorKit\\(\\),THREE,scene,MAT,player,interactables,registerSeat,`),key);
  // Watson's chair and the broken chairs of the forgotten rooms are seats too, not only notes.
  assert.match(game,/registerSeat\(\[leather,frame\],g,new THREE\.Vector3\(-\.1,1\.3,0\),r-Math\.PI\/2,\{title,author\}\)/);
  assert.match(game,/armchair\(fx-3\.1,fz-2\.4,-\.85,\{[^}]*\},'Watson’s chair'/);
  assert.match(game,/const data=registerSeat\(\[seat,back\],g,new THREE\.Vector3\(0,1\.36,\.12\),0,/);
  assert.doesNotMatch(game,/note\(chair,'Watson’s chair'/);
});

test('the Ukrainian room’s north racks and stacks have a place for every book that stands on them',()=>{
  // Its west wall is a window, so it has the north racks only: three tiers of twelve. The children's books, the
  // Executed Renaissance and the book in Shevchenko's boot stand elsewhere (apart); the rest must all find a place.
  const wing=fs.readFileSync('international-wing.js','utf8'),list=load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING').filter(e=>e[4]==='ukrainian').map(e=>e[1]);
  const titles=name=>[...wing.match(new RegExp(`const ${name}=\\[([^\\]]*)\\]`))[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m=>m[1].replace(/\\'/g,"'"));
  const apart=new Set([...titles('CHILDREN'),...titles('MEMORIAL'),'Княжна']),racked=list.filter(t=>!apart.has(t));
  // Beyond the racks' 36, the wall cases either side of the west window: cols×4 each.
  const stacks=[...wing.match(/const STACKS=\[([^\]]*)\]/)[1].matchAll(/cols:(\d+)/g)].reduce((n,m)=>n+4*Number(m[1]),0);
  assert.ok(racked.length<=36+stacks,`${racked.length} books for ${36+stacks} places on the north racks and the stacks`);
});

test('the Ukrainian Reading Room: classics from Wikisource behind a blue door with a rushnyk',async()=>{
  const wingList=load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING'),ukrainian=wingList.filter(entry=>entry[4]==='ukrainian');
  const {ROOMS,ROOM_LANGUAGES,validate}=await import('./scripts/new-books.mjs'),ws=await import('./scripts/wikisource.mjs');
  assert.ok(ROOMS.includes('ukrainian'));assert.equal(ROOM_LANGUAGES.ukrainian,'uk');
  assert.ok(ukrainian.length>=20&&ukrainian.length<=120,`${ukrainian.length} Ukrainian books`);// the children's room holds some of them
  for(const [id,title,author,,,note] of ukrainian){
    assert.ok(ws.isWikisource(id),`${title}: from Wikisource, as Gutenberg has no Ukrainian texts`);
    assert.ok(/[а-щьюяєіїґ]/i.test(title)||/^[A-Z]/.test(title),`${title}: in the spelling of its edition`);
    assert.ok(/[а-щьюяєіїґ]/i.test(note)&&note.length>=80,`${title}: a note in Ukrainian`);
    assert.ok(/[а-щьюяєіїґ]/i.test(author),`${title}: the author in Ukrainian`);
  }
  assert.deepEqual(validate(ukrainian),[]);
  // Each Wikisource page has a number of its own, clear of Gutenberg's, and always the same one.
  const numbers=ukrainian.map(([id])=>ws.wikisourceId(ws.wikisourcePage(id)));
  assert.equal(new Set(numbers).size,numbers.length);assert.ok(numbers.every(n=>n>=950000&&n<1000000));
  assert.equal(ws.wikisourceId('Лісова пісня'),ws.wikisourceId('Лісова пісня'));
  // Wikisource's HTML comes out as text, without its header, notes or references, and the header's author link is read.
  const {text,links}=ws.htmlToText('<div class="ws-header"><a href="/wiki/A" title="Автор:Леся Українка">Л</a></div><div><p>Мавка<br>виходить з лісу.</p><sup class="reference">[1]</sup><p><a href="/wiki/X/I" title="X/I">I</a></p></div>');
  assert.equal(text,'Мавка\nвиходить з лісу.\n\nI');assert.deepEqual(links.map(l=>[l.title,l.header]),[['Автор:Леся Українка',true],['X/I',false]]);
  // Wikisource's licence notices are left out, but not a sentence that happens to begin the same way.
  assert.equal(ws.htmlToText('<p>Текст.</p><p>Ця робота перебуває в суспільному надбанні в усьому світі.</p><p>Робота кипіла.</p>').text,'Текст.\n\nРобота кипіла.');
  const kept=ws.wikisourceText({title:'Лісова пісня',author:'Леся Українка',page:'Лісова пісня',url:ws.wikisourceUrl('Лісова пісня'),body:'Мавка.'});
  assert.ok(ws.isWikisourceText(kept,'Лісова пісня'));assert.match(kept,/^Language: Ukrainian$/m);assert.match(kept,/Текст з Вікіджерел/);
  // The reader and the word count read a Wikisource text as they read a Gutenberg one.
  assert.match(game,/START OF \(THE\|THIS\) \(PROJECT GUTENBERG EBOOK\|WIKISOURCE TEXT\|INTERNET ARCHIVE TEXT\)/);
  const {countWords}=await import('./scripts/new-books.mjs');assert.equal(countWords(kept),1,'the credit line is not counted');
  // The room: at the far end of the wing, reached through the Spanish room's south wall, and signed in Ukrainian.
  assert.match(wing,/ukrainian:\{cx:-530,cz:102\.5,w:24,d:20,h:6,language:'uk',sign:'УКРАЇНСЬКА ЧИТАЛЬНЯ'/);
  assert.match(wing,/ukrainian:\{x:HUB\.cx,z:NORTH,yaw:Math\.PI,wall:'north'\}/,'straight ahead of the way into the lobby');assert.match(wing,/ukrainian:\['УКРАЇНСЬКА ЧИТАЛЬНЯ'/);
  assert.match(wing,/if\(key==='ukrainian'\)\{\/\/ A rushnyk/);assert.match(wing,/if\(kind==='vyshyvanka'\)/);
  assert.match(game,/uk:'ukrainian-room'/);assert.match(game,/'ukrainian-room':internationalWing&&\(\(\)=>enterWing\('ukrainian'\)\)/);
  assert.match(html,/\|uk\|ua\|ukrainian\|ukrainska\|українська\|ukrainian-room\|forest-song\|lisova-pisnia\|лісова-пісня\|mavka\|lesia-ukrainka\|carpathians\|karpaty\|polonyna\|полонина\|chornohora\|hutsul\|trembita\|shadows-of-forgotten-ancestors\|tini\)\$\/;[^]*?WING_ROOM\.test\(room\)\)startupScript/);
  // Book pages: in Ukrainian, credited to Wikisource, with addresses in Latin letters.
  const pages=await import('./scripts/book-pages.mjs');assert.equal(pages.slug('Хіба ревуть воли, як ясла повні?'),'khiba-revut-voly-yak-yasla-povni');
  assert.equal(pages.slug('Григорій Квітка-Основ’яненко'),'hryhorii-kvitka-osnovianenko');assert.equal(pages.readingTime(60000,'uk'),'4 год');
});


test('a reader whose browser speaks one of the wing\'s languages is shown the way to its room, and books can report a mistake',()=>{
  const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8');
  for(const code of ['es','pt','fr','it','zh','uk','pl'])assert.ok(html.includes(`href="/?room=${code}"`),code);
  assert.match(html,/navigator\.languages/);assert.match(html,/class="reader-source reader-report"/);
  assert.match(game,/const REPORT_LABELS=\{en:\['Report a mistake'/);assert.match(game,/uk:\['Повідомити про помилку'/);
  assert.match(game,/report\.href='mailto:libraryafterdark1@gmail\.com\?subject='/);
  const wing=fs.readFileSync('data/new-books-wing.js','utf8');assert.match(wing,/'María','Jorge Isaacs'/);assert.match(wing,/'Poesías','José Asunción Silva'/);
});

test('the Ukrainian room has its flags, a Petrykivka painting under a rushnyk, sunflowers and pysanky, with no lights of its own',()=>{
  const src=fs.readFileSync('international-wing.js','utf8'),i=src.indexOf('function dressUkrainian('),body=src.slice(i,src.indexOf('\n    }\n',i));
  assert.ok(i>0);assert.match(src,/if\(key==='ukrainian'\)dressUkrainian\(/);
  for(const word of ['Прапор України','Петриківський розпис','Писанки','Соняшники','#0057b7','#ffd500','InstancedMesh'])assert.ok(body.includes(word),word);
  assert.doesNotMatch(body,/Light\(/);
});

test('the Italian Reading Room: Italian texts behind green doors in the lobby and the Latin room, under a della Robbia roundel',async()=>{
  const italian=shelves.filter(entry=>entry[4]==='italian');
  const {ROOMS,ROOM_LANGUAGES,validate}=await import('./scripts/new-books.mjs');assert.ok(ROOMS.includes('italian'));assert.equal(ROOM_LANGUAGES.italian,'it');
  assert.ok(italian.length>=24&&italian.length<=48,`${italian.length} Italian books`);assert.deepEqual(validate(italian),[]);
  assert.equal(new Set(italian.map(entry=>entry[1])).size,italian.length,'each title once');
  for(const [id,title,,,,note] of italian){assert.ok(Number.isInteger(id),`${title}: give its number from Gutenberg's catalogue`);assert.ok(note.length>=80&&/\b(il|che|di|della|una)\b/.test(note)&&!/\b(the|and|which|with)\b/i.test(note),`${title}: a note in Italian`)}
  const {textMatches}=await import('./scripts/daily-room.mjs'),head=lang=>`Title: I promessi sposi\nAuthor: Alessandro Manzoni\nLanguage: ${lang}\n`;
  assert.ok(textMatches(head('Italian'),'I promessi sposi','Alessandro Manzoni','it'));assert.ok(!textMatches(head('English'),'I promessi sposi','Alessandro Manzoni','it'),'a translation is not the text');
  // From Virgil to Dante: the door is in the Latin room's east wall, and the way back leads there.
  assert.match(wing,/italian:\{cx:-530,cz:132,w:24,d:15,h:6,language:'it',sign:'SALA DI LETTURA IN ITALIANO'/);
  assert.match(wing,/italian:\{x:EAST,z:HUB\.cz\+3\.6,yaw:-Math\.PI\/2,wall:'east'\},\s*'italian-latin':\{room:'italian',from:'latin',x:ROOMS\.latin\.cx\+ROOMS\.latin\.w\/2-\.2,z:ROOMS\.latin\.cz,yaw:-Math\.PI\/2\}/);
  assert.match(wing,/italian:\['SALA DI LETTURA IN ITALIANO'/,'its own door from the lobby');
  assert.match(wing,/if\(key==='latin'\)eastDoor\(ROOM_DOORS\['italian-latin'\]\.z,'italian',\{type:'intl-go',room:'italian',door:'italian-latin'/);
  assert.match(wing,/key==='italian'\?italianExit\(/);assert.match(wing,/const door=via\.italian==='italian-latin'\?'italian-latin':'italian'/);assert.match(wing,/into=outOf\(data\.back\);activate\(into\)/);
  assert.match(wing,/if\(here===outOf\(key\)&&Math\.hypot\(x-door\.x,z-door\.z\)<PRELOAD\)activate\(opensOn\(key\)\)/);assert.match(wing,/if\(key==='italian'\)\{\/\/ A glazed terracotta roundel/);assert.match(wing,/if\(kind==='maiolica'\)/);
  const src=fs.readFileSync('international-wing.js','utf8'),i=src.indexOf('function dressItalian('),body=src.slice(i,src.indexOf('\n    }\n',i));
  assert.ok(i>0);assert.match(body,/InstancedMesh/);assert.doesNotMatch(body,/Light\(/);
  assert.match(game,/it:'italian-room',italian:'italian-room'/);assert.match(game,/'italian-room':internationalWing&&\(\(\)=>enterWing\('italian'\)\)/);assert.match(game,/italian:'it'/);
  assert.match(html,/\|it\|italian\|italiano\|italia\|italian-room\|/);
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'it-pages-'));
  execFileSync(process.execPath,['scripts/book-pages.mjs'],{env:{...process.env,OUT:out}});
  const it=fs.readFileSync(path.join(out,'it/index.html'),'utf8');
  assert.match(it,/<html lang="it">/);assert.match(it,/<h1>Libri in italiano<\/h1>/);assert.match(it,/href="\/\?room=italian-room"/);
  assert.equal(fs.readFileSync('it/index.html','utf8'),it,'run: node scripts/book-pages.mjs');
  assert.match(fs.readFileSync(path.join(out,'sitemap.xml'),'utf8'),/<loc>https:\/\/libraryafterdark\.space\/it\/<\/loc>/);
  const {readingTime}=await import('./scripts/book-pages.mjs');assert.equal(readingTime(15000,'it'),'un’ora');assert.equal(readingTime(30000,'it'),'2 ore');
  for(const file of ['.github/workflows/new-books.yml','.github/workflows/book-pages.yml'])assert.match(fs.readFileSync(file,'utf8'),/ la it uk /,file);
});

test('the Ukrainian room keeps a shelf for the Executed Renaissance, Shevchenko’s boot, a bandura and, at Christmas, a didukh',()=>{
  const src=fs.readFileSync('international-wing.js','utf8'),game=fs.readFileSync('game.js','utf8');
  const wingList=load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING'),titles=new Set(wingList.filter(entry=>entry[4]==='ukrainian').map(entry=>entry[1]));
  const memorial=JSON.parse(src.match(/const MEMORIAL=(\[[^\]]*\])/)[1].replace(/'/g,'"'));
  assert.equal(memorial.length,8,'two tiers of four');
  for(const title of [...memorial,'Княжна'])assert.ok(titles.has(title),`${title} is on the room's list`);
  // They stand apart from the main racks and the lectern, and the boot's book is no chair's to open.
  assert.match(src,/memorial:MEMORIAL,boot:'Княжна'/);assert.match(src,/const bookIds=list\.filter\(book=>book\.title!==def\.boot\)/);
  assert.match(src,/function featured\(key='spanish',list=shelf\(key\)\)\{list=list\.filter\(book=>!apart\(ROOMS\[key\],book\)\)/);
  // Found once and kept; the secret is counted like the others.
  assert.match(src,/const BOOT_KEY='athenaeum-shevchenko-boot'/);assert.match(src,/analytics\?\.track\('Secret Found',\{secret:'shevchenko-boot'\}\)/);
  // Shchedryk on the bandura, a plucked voice of the library's own synthesiser; no lights in any of it.
  assert.match(src,/tone\(freq,at,beats\*beat\+\.5,\.06,'bandura'\)/);assert.match(game,/bowed=voice!=='piano'&&voice!=='bandura'/);
  assert.match(game,/createInternationalWing\?\.\(\{doorKit:getDoorKit\(\),tone:pianoTone,/);
  const body=src.slice(src.indexOf('function furnishUkrainian('),src.indexOf('// ---------- the books ----------'));
  for(const word of ['РОЗСТРІЛЯНЕ ВІДРОДЖЕННЯ','Солдатський чобіт','Бандура','Дідух','shevchenko-kateryna','shevchenko-1848','pymonenko-night'])assert.ok(body.includes(word),word);
  assert.doesNotMatch(body,/Light\(/);assert.match(body,/if\(md>=1124\|\|md<=19\)/,'the didukh from Christmas Eve to Vodokhreshche');
  // The pictures come from Commons through the map fetcher, into a folder of their own.
  const fetcher=fs.readFileSync('scripts/fetch-maps.mjs','utf8');for(const key of ['shevchenko-kateryna','shevchenko-1848','pymonenko-night'])assert.ok(fetcher.includes(`key: '${key}'`),key);
  // The Day of Ukrainian Writing and Language puts the Eneida on the lectern.
  assert.match(src,/const writingDay=\(date=new Date\(\)\)=>date\.getMonth\(\)===9&&date\.getDate\(\)===27/,'27 October since 2023');
  assert.match(src,/key==='ukrainian'&&eneidaDays\(today\(\)\)/,'the Eneida stays out until 9 November');
});

test('the Unwritten: blank spines beside the Executed Renaissance, a card true to Chytomo’s report, and a plaque that opens it',()=>{
  const src=fs.readFileSync('international-wing.js','utf8'),from=src.indexOf('const UNWRITTEN='),def=src.slice(from,src.indexOf('};',from)+2);
  assert.ok(from>src.indexOf('const MEMORIAL='),'below MEMORIAL, out of the mitten’s quotations');
  const U=vm.runInNewContext(`(()=>{${def};return UNWRITTEN})()`);
  assert.match(U.card,/more than three hundred/,'not a count that goes out of date');assert.doesNotMatch(U.card,/\b30\d\b/);
  for(const words of ['Victoria Amelina','Maksym Kryvtsov','Olena Herasymiuk','Yevhen Lir','in 2014','Недописані','did not end in 1937'])assert.ok(U.card.includes(words),words);
  assert.match(U.url,/^https:\/\/chytomo\.com\/en\/ukraine-s-unwritten-memorial-project/);
  const i=src.indexOf('function furnishUkrainian('),body=src.slice(i,src.indexOf('\n    }\n',i));
  assert.match(body,/new THREE\.InstancedMesh\(spine,/,'the blank spines are one mesh');assert.match(body,/const link=\{type:'intl-link',title:UNWRITTEN\.title,author:`\$\{UNWRITTEN\.spines\} \$\{UNWRITTEN\.card\}`,url:UNWRITTEN\.url/);assert.match(body,/mark\(tag,link\);mark\(spines,\{\.\.\.link\}\)/,'either opens it');
  // The game finds things to pick by each object's own position: the spines' mesh must stand where they do, not at the origin.
  assert.match(body,/spines\.position\.set\(sx,1\.34,s0\)/);
  assert.ok(body.indexOf("'НЕДОПИСАНІ'")>body.indexOf("'РОЗСТРІЛЯНЕ ВІДРОДЖЕННЯ'"),'beside the Executed Renaissance');assert.doesNotMatch(body,/Light\(/);
  // The link is a real one the reader clicks in a dialog: a tab opened from the game loop is often blocked.
  assert.match(src,/if\(data\.type==='intl-link'\)\{if\(openLink\)openLink\(\{/);assert.doesNotMatch(src,/window\.open/);
  assert.match(game,/showNotice,openLink:openLinkCard,showPicture:showRoomPicture,playSample/);assert.match(game,/function openLinkCard\(/);
  assert.match(html,/<a class="primary" id="linkCardGo" href="#" target="_blank" rel="noopener noreferrer">/);
});

test('the Slovo Prosvity desk: two cuttings from the archive, each opening in Ukrainian or English, on a desk that takes more',()=>{
  const src=fs.readFileSync('international-wing.js','utf8'),from=src.indexOf('const SLOVO=');
  assert.ok(from>src.indexOf('const PROSVITA='),'below PROSVITA, whose archive these come from');
  const def=src.slice(from,src.indexOf('}]};',from)+4),S=vm.runInNewContext(`(()=>{${def};return SLOVO})()`);
  assert.equal(S.items.length,2,'two to begin with: the desk is curated, not a list of everything sent');
  for(const item of S.items){
    assert.match(item.url,/^https:\/\/prosvita\.digital\/spadshchyna\//,'the Ukrainian article');
    assert.equal(item.en.url,item.url.replace('prosvita.digital/','prosvita.digital/en/'),'the English translation beside it');
    for(const text of [item.card,S.card])assert.ok(/[\u0400-\u04FF]/.test(text)&&/[a-z]/.test(text),'Ukrainian first, English after');
  }
  assert.ok(S.items[0].card.includes('Kyiv Prosvita'),'the first says why this room and PROSVITA DIGITAL stand together');
  assert.ok(S.items[1].card.includes('Forest Song'),'the second stands with Lukash’s sopilka');
  const i=src.indexOf('function furnishUkrainian('),body=src.slice(i,src.indexOf('\n    }\n',i));
  // The desk stands against the east wall between the PROSVITA sheet (AZ+7) and the frame of cuttings (AZ+8.7).
  assert.match(body,/const dx=EX-\.5,dz=AZ\+7\.9/);
  assert.ok(body.indexOf('const dx=EX-.5,dz=AZ+7.9')>body.indexOf('pz=AZ+7,link=\{type:\'intl-link\',title:PROSVITA.title'.replace(/\\/g,'')),'after the sheet it belongs to');
  assert.match(body,/block\(dx,dz,\.95,1\.72\)/,'the reader walks round it, not through it');
  // Each cutting is its own link, with the English translation offered beside it; the desk's own card names the collection.
  assert.match(body,/SLOVO\.items\.forEach\(\(item,i\)=>\{const link=\{type:'intl-link',title:item\.title,author:item\.card,url:item\.url,also:item\.en/);
  assert.match(body,/map:clipping\(item\.name,item\.kicker,item\.title\)/,'cut from the paper like the others');
  assert.match(body,/data=\{type:'intl-card',title:SLOVO\.title,author:SLOVO\.card/);
  assert.doesNotMatch(body,/window\.open/);
});
