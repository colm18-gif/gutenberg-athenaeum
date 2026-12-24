// Pictures from old editions in the reader (data/book-pictures.js): each picture is in the repository, credited as
// public domain, fetched by the Book illustrations workflow from the edition its credit names, and any caption printed
// under it is the edition's own, word for word.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm');
const c={window:{}};vm.runInNewContext(fs.readFileSync('data/book-pictures.js','utf8'),c);
const PICTURES=c.window.ATHENAEUM_BOOK_PICTURES;
const game=fs.readFileSync('game.js','utf8')+fs.readFileSync('data/new-books.js','utf8'),index=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('scripts/fetch-book-illustrations.mjs','utf8');

test('every picture is there, credited, and was chosen in the workflow',()=>{
  assert.ok(Object.keys(PICTURES).length>=3);
  for(const [id,list] of Object.entries(PICTURES)){
    assert.ok(new RegExp(`\\[${id},\\s*['"]`).test(game),`${id} is a book in the core list`);
    assert.ok(list.length>=2,`${id} has pictures`);
    // Pictures photographed whole on Commons (Tenniel's Looking-Glass): fetched by scripts/fetch-maps.mjs, public domain.
    if(list.every(p=>p.commons)){
      const manifest=JSON.parse(fs.readFileSync('assets/pictures/pictures.json','utf8')),maps=fs.readFileSync('scripts/fetch-maps.mjs','utf8');
      for(const p of list){const key=p.src.match(/assets\/pictures\/(.+)\.jpg$/)?.[1];assert.ok(key&&fs.existsSync(p.src),p.src);
        assert.match(manifest[key]?.licence||'',/public domain/i,`${key} is in the public domain`);assert.ok(maps.includes(`key: '${key}'`),`${key} is in fetch-maps.mjs`);
        assert.match(p.credit,/Wikimedia Commons\. Public domain\.$/);assert.ok(p.title&&p.caption,p.src)}
      continue;
    }
    const chosen=script.match(new RegExp(`\\n  ${id}: \\{([^\\n]*)\\}`))?.[1];assert.ok(chosen,`${id} is chosen in fetch-book-illustrations.mjs`);
    const from=Number(chosen.match(/from: (\d+)/)?.[1]||id);
    for(const p of list){
      assert.ok(fs.existsSync(p.src),p.src);assert.match(p.credit,/Public domain\.$/);assert.ok(p.title&&p.caption,p.src);
      assert.match(p.credit,new RegExp(`eBook #${from}\\b`),`${p.src} credits the edition it came from`);
      assert.ok(chosen.includes(`'images/${p.src.split('/').pop().replace(/\.jpg$/,'')}.`),`${p.src} is listed in CHOSEN`);
      if(p.printed){const survey=JSON.parse(fs.readFileSync(`assets/illustrations/survey/${from}.json`,'utf8'));
        assert.ok(survey.pictures.some(s=>s.caption===p.printed),`${p.printed} is printed in eBook #${from}`)}
    }
  }
});

test('the Twisted Lip’s picture is left out of the Holmes',()=>{
  assert.ok(!PICTURES[1661].some(p=>/illus134a/.test(p.src)));assert.doesNotMatch(script,/'images\/illus134a\.jpg'/);
});

test('the reader looks a book’s pictures up by number, and the list loads before game.js',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert.ok(order.indexOf('data/book-pictures.js')>=0&&order.indexOf('data/book-pictures.js')<order.indexOf('game.js'));
  assert.match(game,/window\.ATHENAEUM_BOOK_PICTURES\?\.\[book\?\.id\]/);
});

test('a quotation in a caption is in the book, word for word',()=>{
  const norm=s=>s.replace(/[‘’']/g,"'").replace(/[“”"]/g,'"').replace(/_/g,'').replace(/--/g,'—').replace(/\s+/g,' ').toLowerCase();
  let checked=0;
  for(const [id,list] of Object.entries(PICTURES)){const text=norm(fs.existsSync(`texts/pg${id}.txt`)?fs.readFileSync(`texts/pg${id}.txt`,'utf8'):require('zlib').gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'));
    for(const p of list)for(const m of p.caption.matchAll(/“([^”]*(?:‘[^’]*’[^”]*)*)”/g)){
      const q=norm(m[1].replace(/‘([^’]*)’/g,'“$1”')).replace(/[.!?,]$/,'');assert.ok(text.includes(q),`${p.src}: “${m[1]}”`);checked++}}
  assert.ok(checked>=10,`${checked} quotations checked`);
});
