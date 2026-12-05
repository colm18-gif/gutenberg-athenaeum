const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),zlib=require('zlib');
const src=fs.readFileSync('christmas-parlour.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
const norm=s=>s.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();
test('the Christmas parlour is wired like the other rooms',()=>{
  assert.match(html,/startupScript\('christmas\.js'\)[\s\S]*?startupScript\('christmas-parlour\.js'\)/);
  assert.match(game,/window\.createChristmasParlour\?\.\(/);
  assert.match(game,/'christmas-parlour':christmasParlour&&\(\(\)=>christmasParlour\.enter\(\)\)/);
  assert.match(game,/\['christmas-parlour','The Christmas parlour'\]/);
  assert.match(game,/christmasParlour\?\.contains\(x,z\)\)return 'christmas-parlour'/);
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'christmas-parlour':\{beds:/);
  assert.match(src,/if\(inside\|\|near&&\(root\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)activate\(\)/);
  assert.match(src,/signTexture\('THE GRAND HALL'\)/,'its way out names the hall');
});
test('the toy cupboard stands in the hall only in season, against the west wall under the stopped clock',()=>{
  assert.match(src,/const season=forced\|\|inSeason\(now\(\)\)/);
  const [,x,z]=src.match(/const HALL=\{x:(-?[\d.]+),z:(-?[\d.]+)/).map(Number);
  // Against the wall (5 December 2026: standing out in the floor beside the tree, it crowded the corner), between the
  // Austen Room's door (z to 14.3) and the botanist's portrait (from z 17.3), under Hatter's clock; 1.4 m wide.
  assert(x<-18.3,'against the west wall');
  assert(z-.7>14.4&&z+.7<17.3,'clear of the Austen door and under the clock, not the portrait');
});
test('the room stands far from every other place',()=>{
  const [,cx,cz]=src.match(/const ROOM=\{cx:(-?\d+),cz:(-?\d+)/).map(Number);
  assert.equal(cx,3600);assert.equal(cz,0);
  for(const f of fs.readdirSync('.').filter(f=>/\.js$/.test(f)&&f!=='christmas-parlour.js')){
    const s=fs.readFileSync(f,'utf8');
    for(const m of s.matchAll(/\{cx:(-?\d+),cz:(-?\d+)/g))assert(Math.abs(+m[1]-cx)>40||Math.abs(+m[2]-cz)>40,`${f} has a room at ${m[1]},${m[2]}`);
  }
});
test('every quotation is Ewing’s Hoffmann, in the bundled Serapion Brethren',()=>{
  const text=norm(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg31820.txt.gz')).toString('utf8'));
  const block=src.match(/const QUOTES=\{([\s\S]*?)\n  \};/)[1];
  const quotes=[...block.matchAll(/^\s*\w+:'((?:[^'\\]|\\.)*)'/gm)].map(m=>m[1].replace(/\\'/g,"'"));
  assert(quotes.length>=7);
  for(const q of quotes)assert(text.includes(norm(q).replace(/^\w/,c=>c)),`not in the text: ${q.slice(0,60)}`);
  assert(text.includes('NUTCRACKER AND THE KING OF MICE'),'the passage the book opens at');
  assert.match(src,/const BOOK_ID=31820/);
});
test('its shelves come from the new books and the secret is kept for good',()=>{
  const nb=fs.readFileSync('data/new-books.js','utf8');
  assert((nb.match(/'christmas-books'/g)||[]).length>=10);assert((nb.match(/'christmas-fireside'/g)||[]).length>=5);
  assert.match(nb,/\[31820,'The Serapion Brethren','E\. T\. A\. Hoffmann'.*'christmas-crowns'/);
  assert.match(src,/FOUND_KEY='athenaeum-christmas-mouse-crowns'/);
});
