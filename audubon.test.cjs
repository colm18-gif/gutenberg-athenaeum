const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8'),room=fs.readFileSync('naturalist-room.js','utf8'),fetcher=fs.readFileSync('scripts/fetch-book-pages.mjs','utf8');
const manifest=JSON.parse(fs.readFileSync('assets/audubon/audubon.json','utf8'));
const context={window:{},Math,setTimeout};for(const f of ['fine-books.js','audubon-book.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),context);
const book=context.window.createAudubonBook({THREE:{},renderer:{}}),spec=context.window.AUDUBON_BOOK;

test('the Birds of America loads after the fine-books engine and before the game, and is handed to the Naturalist’s Cabinet',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert(order.indexOf('fine-books.js')<order.indexOf('audubon-book.js')&&order.indexOf('audubon-book.js')<order.indexOf('game.js'));
  assert.match(game,/audubonBook=window\.createAudubonBook\?\.\(fineBookOptions\)/);assert.match(game,/audubon:audubonBook/);
  assert.match(game,/audubonBook\?\.isOpen/,'the world is not drawn while it is open');
  assert.match(room,/type:'naturalist-audubon'/);assert.match(room,/data\.type==='naturalist-audubon'\)\{if\(audubon\)audubon\.open\(\)/);
  assert.match(room,/assets\/audubon\/001-case\.jpg/);assert(fs.existsSync('assets/audubon/001-case.jpg'));
});

test('every plate has a card, a public-domain photograph from one copy, a facing page, and a place in the book',()=>{
  const block=fetcher.slice(fetcher.indexOf('BOOKS.audubon = {')),fetched=[...block.slice(0,block.indexOf('\n};')).matchAll(/key: '(\d{3})'/g)].map(m=>m[1]),plates=[...book.faces].filter(key=>/^\d{3}$/.test(key));
  assert.deepEqual([...plates].sort(),Object.keys(book.folios).sort(),'every plate with a card is bound in');
  assert.equal(plates.length,10);assert.deepEqual(fetched,plates,'scripts/fetch-book-pages.mjs fetches the same plates, in the same order');
  for(const key of plates){
    assert(fs.existsSync(`assets/audubon/${key}.jpg`),`${key}.jpg`);assert.match(manifest[key]?.licence||'',/public domain/i,`${key} is in the public domain`);
    assert.match(manifest[key].file,/^The birds of America\. \(Livraison\) \d+, Plate /,`${key} is from the Bibliothèque nationale de France’s copy`);
    const number=Number(key),[label,title,note]=book.folios[key];assert.equal(label,`Plate ${number===1?'I':number}`);assert(title&&note.length>40);
    // The plate's own number, as Commons names the file, is the one the book gives it.
    const named=manifest[key].file.match(/Plate ([IVXLC]+|\d+),/)[1],roman=s=>{const v={I:1,V:5,X:10,L:50,C:100};let n=0;for(let i=0;i<s.length;i++){const a=v[s[i]],b=v[s[i+1]]||0;n+=a<b?-a:a}return n};
    assert.equal(/^\d+$/.test(named)?Number(named):roman(named),number);
    assert(book.faces.indexOf(`about-${key}`)+1===book.faces.indexOf(key)&&book.faces.indexOf(key)%2===0,`plate ${key} faces its named page`);
    assert(spec.DRAWN[`about-${key}`],`a card for the page facing ${key}`);
  }
  assert.equal(new Set(book.faces).size,book.faces.length);assert.equal(book.faces.length,2*book.pages);
  assert.deepEqual([...book.spreadAt(1)],['paste-front','b-title']);assert.deepEqual([...book.spreadAt(book.pages)],['colophon','paste-back']);
  assert(!fs.existsSync('assets/audubon/survey'),'the survey pictures are gone');
});

test('its cards keep to what is attested',()=>{
  const text=JSON.stringify(spec.FOLIOS);
  assert.match(text,/1 September 1914/);assert.match(text,/young bald eagle/);assert.match(text,/Lizars/);
  assert.doesNotMatch(text,/extinct for certain|last ever seen/i);
});
