// Books from the Internet Archive's scans (scripts/internet-archive.mjs): the text the Archive read by machine, cleaned
// of Google's notices, page numbers and running heads, kept under a number of its own, and said to be unproofread.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),zlib=require('zlib');
const c={window:{}};vm.runInNewContext(fs.readFileSync('data/new-books.js','utf8'),c);
const LIST=c.window.ATHENAEUM_NEW_BOOKS.filter(([id])=>typeof id==='string'&&id.startsWith('ia:'));
const r={window:{}};vm.runInNewContext(fs.readFileSync('data/new-books-resolved.js','utf8'),r);
const RESOLVED=r.window.ATHENAEUM_NEW_BOOKS_RESOLVED.books;

test('the scan’s text is cleaned',async()=>{
  const {cleanScanText}=await import('./scripts/internet-archive.mjs');
  const page=n=>`${n}\n\nAN SGÉALUIDHE GAEDHEALACH.\n\nBhí fear ann fadó agus dá mbeinn-\nse ann, ní bheinn anois ann. Do chon-\nnaic sé é.\n\nDigitized by VjOOQlC\n\n`;
  const raw='This is a digital copy of a book that was preserved for generations on library shelves before it was carefully scanned by Google\nat http : //books . google . com/\n\n'+[1,2,3,4,5].map(page).join('\f');
  const text=cleanScanText(raw);
  assert.doesNotMatch(text,/Google|Digitized|VjOOQ|SGÉALUIDHE/);assert.doesNotMatch(text,/^\d+$/m);
  assert.match(text,/Do chonnaic sé é\./);assert.match(text,/mbeinn-se ann/,'an emphatic ending keeps its hyphen');
  // A refrain that comes back in every verse, with no page number beside it, is the poem's and stays.
  const ballad=[1,2,3,4,5,6].map(n=>`Verse ${'abcdef'[n-1]} of the ballad goes on here,\nand it tells the tale.\nGlymur dansur í høll,\ndansið riddarar væl.\n`).join('\n');
  assert.equal((cleanScanText(ballad).match(/Glymur dansur/g)||[]).length,6);
});

test('every book from a scan says so, and stands on a shelf',async()=>{
  const {archiveId,archiveIdentifier}=await import('./scripts/internet-archive.mjs');
  assert.ok(LIST.length>=3);
  for(const [id,title,,,room,note] of LIST){
    assert.match(note,/read by machine from a scan/,`${title}: its note says it is unproofread`);
    const found=RESOLVED[room==='irish-gaeilge'?`${title} [ga]`:title];if(!found)continue;
    assert.equal(found.id,archiveId(archiveIdentifier(id)),`${title} keeps its number`);assert.equal(found.source,'archive');
    const file=`texts/bundled-gzip/pg${found.id}.txt.gz`;assert.ok(fs.existsSync(file),file);
    const text=zlib.gunzipSync(fs.readFileSync(file)).toString('utf8');
    assert.match(text,/^Source: Internet Archive, https:\/\/archive\.org\/details\//m);assert.match(text,/not been proofread/);
    assert.match(text,/\*\*\* START OF THE INTERNET ARCHIVE TEXT/);assert.doesNotMatch(text.slice(0,20000),/books\s*\.\s*google/i);
  }
});

test('the reader, the plain text page and the book pages know an Internet Archive text',()=>{
  for(const file of ['game.js','read.html'])assert.match(fs.readFileSync(file,'utf8'),/INTERNET ARCHIVE TEXT/,file);
  assert.match(fs.readFileSync('game.js','utf8'),/found\.source==='archive'/);
  assert.match(fs.readFileSync('scripts/book-pages.mjs','utf8'),/found\.source==='archive'/);
});

test('the Irish Room’s first case in Irish holds nine',()=>{
  const room=fs.readFileSync('irish-room.js','utf8');
  assert.match(room,/gaeilge:9,scealta:9,foghlaim:3\}/);assert.ok(c.window.ATHENAEUM_NEW_BOOKS.filter(e=>e[4]==='irish-gaeilge').length<=9);
});

test('verse numbers go, and a book can be cut to its texts',async()=>{
  const {cleanScanText,archiveStart,archiveEnd}=await import('./scripts/internet-archive.mjs');
  const text=cleanScanText('Preface in English.\nKVÆÐI\nNá bróg er hrácht mo vuíng,\nNá srian les a láir nuíng, 330\n335 As rayd anún har tuíng,\nin 1773 he died.\nORÐASAMLING\nglossary','KVÆÐI','ORÐASAMLING');
  assert.equal(text,'KVÆÐI\nNá bróg er hrácht mo vuíng,\nNá srian les a láir nuíng,\nAs rayd anún har tuíng,\nin 1773 he died.');
  assert.equal(archiveStart('ia:fo:x#A b|C d'),'A b');assert.equal(archiveEnd('ia:fo:x#A b|C d'),'C d');assert.equal(archiveEnd('ia:x#A'),'');
});

test('a book printed facing a translation keeps only its own pages',async()=>{
  const {cleanScanText}=await import('./scripts/internet-archive.mjs');
  const ga='Bhí fear ann fadó agus is é do bhí bocht, agus ní raibh aige acht aon bhó amháin, agus dubhairt sé go rachadh sé chum an aonaigh leis an mbó sin, agus do chuaidh sé ann, agus nuair do bhí sé ag teacht a-bhaile do chonnaic sé an sagart.';
  const fr='Il y avait une fois un homme qui était pauvre, et il ne possédait qu’une vache, et il dit qu’il irait à la foire avec la vache, et il y alla, et quand il revint à la maison il vit le prêtre sur la route de la ville.';
  const raw=[ga,fr,ga,fr].map((p,i)=>`${i+2}\n${p}\nDigitized by Google\n`).join('\n');
  const text=cleanScanText(raw,'','',{language:'ga',only:true});
  assert.equal((text.match(/Bhí fear ann/g)||[]).length,2);assert.doesNotMatch(text,/Il y avait/);
  assert.match(cleanScanText(raw,'','',{language:'ga'}),/Il y avait/,'without only, every page stays');
});
