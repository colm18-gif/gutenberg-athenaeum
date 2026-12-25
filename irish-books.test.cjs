// The books in Irish in Seomra na hÉireann (25 December 2026): their texts are clean, their notes say what is in them, the
// chart of the old letters is made of words the books really print, and a reader can stand before each case and the stand.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const read=f=>fs.readFileSync(`${__dirname}/${f}`,'utf8');
const c={window:{}};for(const f of ['data/new-books.js','data/new-books-resolved.js'])vm.runInNewContext(read(f),c);
const LIST=c.window.ATHENAEUM_NEW_BOOKS.filter(e=>/^irish-(gaeilge|scealta|foghlaim)$/.test(e[4])),RESOLVED=c.window.ATHENAEUM_NEW_BOOKS_RESOLVED.books;
const text=title=>zlib.gunzipSync(fs.readFileSync(`${__dirname}/texts/bundled-gzip/pg${RESOLVED[`${title} [ga]`].id}.txt.gz`)).toString('utf8');
const plain=s=>s.normalize('NFD').replace(/([a-z])\u0307/gi,(m,a)=>a+'h').normalize('NFC').toLowerCase().replace(/\u2011|\u2010/g,'-');

test('every book in Irish is held, and says it is in Irish',()=>{
  assert.ok(LIST.length>=20);
  for(const [,title] of LIST){assert.ok(RESOLVED[`${title} [ga]`],`${title}: resolved`);assert.match(text(title).slice(0,3000),/^Language: Irish/m,title)}
});
test('a book from wikisource.org is the book alone: no page numbers, no spelling list, no soft hyphens',async()=>{
  const {cleanIrish,irishGloss}=await import('./scripts/wikisource.mjs');
  assert.equal(cleanIrish("[ page ]\nana shocair: an-shocair // not 'anacair'!\n’na: ina\nshean-Úna : Shean-Úna\nBhí fear ann [ 12 ] agus dúis\u00adigheadh é."),'Bhí fear ann agus dúisigheadh é.');
  for(const verse of ['PEIG: Cad é sin?','Mise Éire:','Mór mo ghlóir:','Go ndearnais mí-ghníomh: can go fíor'])assert.equal(irishGloss(verse),false,verse);
  assert.match(plain(text('Suantraidhe agus Goltraidhe')),/mise éire:\n+[^\n]*béarra/,'no line of the poem is lost');assert.doesNotMatch(text('An t-Oileánach'),/AN FEAR EAGAIR/);
  for(const [id,title] of LIST)if(String(id).startsWith('ws:')){const t=text(title);assert.match(t,/^Source: Wikisource, https:\/\/wikisource\.org\//m,title);assert.doesNotMatch(t,/\u00ad|➰|\[ ?(page|\d+) ?\]/,title);assert.deepEqual(t.split('\n').slice(8).filter(l=>irishGloss(l.trim())),[],title)}
});
test('the notes say what is in the books',()=>{
  const has=(title,...words)=>{const t=plain(text(title));for(const w of words)assert.ok(t.includes(plain(w)),`${title}: ${w}`)};
  has('An Crann Géagach','asal beag dubh');has('Suantraidhe agus Goltraidhe','Mise Éire','Fornocht do chonnac thu');has('An t-Oileánach','Mar ná beidh ár leithéidí arís ann');
  has('Seacht mBuaidh an Eirghe-amach','1918','1921','easbuic','siopa seandachta');has('An Mháthair agus Sgéalta Eile','Lá Samhna, 1915','1916');has('Eachtradh Eibhlís i dTír na nIongantas','1922','Alice in Wonderland');
  has('Caoimhghin Ó Cearnaigh','1913','sgéal úrnua');has('Mo Sgéal Féin','An Gorta','1915');has('Aesop a tháinig go h-Éirinn','Norma Borthwick','1908');has('Cnó coilleadh craobhaighe','conversations','children\'s games','ar lorg na Gaedhilge');
});
test('the chart’s old spellings are printed in the books',()=>{
  const all=LIST.map(e=>plain(text(e[1]))).join('\n'),src=read('irish-room.js'),chart=src.slice(src.indexOf('const CHART='),src.indexOf('window.createIrishRoom='));
  const words=[...chart.slice(chart.indexOf('words:')).matchAll(/\['([^']+)','([^']+)'\]/g)];assert.equal(words.length,9);
  for(const [,old] of words)assert.ok(new RegExp(`(^|[^\\p{L}])${plain(old)}(?![\\p{L}])`,'u').test(all),old);
});
