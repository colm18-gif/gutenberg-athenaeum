// Where each illustrated cover comes from (data/cover-editions.js), shown on the book pages and in the librarian's note.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};vm.runInNewContext(fs.readFileSync('data/cover-editions.js','utf8'),c);const COVERS=c.window.ATHENAEUM_COVER_EDITIONS;
const UNLISTED=[2554,2600,28054]; // pictures of books no longer on the shelves, never shown
test('every illustrated cover says which edition it is from, or that it is not known',()=>{
  const files=fs.readdirSync('covers/books').filter(f=>/^\d+\.jpg$/.test(f)).map(f=>+f.slice(0,-4)).filter(id=>!UNLISTED.includes(id));
  assert.deepEqual(files.sort((a,b)=>a-b),Object.keys(COVERS).map(Number).sort((a,b)=>a-b));
  const known=Object.values(COVERS).filter(Boolean);assert.ok(known.length>=190);
  for(const from of known){assert.ok(from.length>4&&!/'|\[|undefined/.test(from),from);for(const y of from.match(/\b\d{4}\b/g)||[])assert.ok(+y>1590&&+y<2027,from)}
});
test('the book page and the librarian say so',()=>{
  const game=fs.readFileSync('game.js','utf8');assert.ok(game.includes('window.ATHENAEUM_COVER_EDITIONS?.[book.id]'));
  const page=id=>fs.readFileSync('book/'+fs.readdirSync('book').find(f=>f.startsWith(id+'-')),'utf8');
  assert.match(page(12),/<dt>The cover shown<\/dt><dd>Macmillan, 1872\. The text may be from another edition\.<\/dd>/);
  assert.match(game,/cover=!book\.secretBindingTexture&&!selected\.userData\.cinderBinding&&!selected\.userData\.pictureCover/,'not for a book in a binding of the library’s own');
  assert.doesNotMatch(page(8492),/The cover shown|covers\/books/,'a blank page is no cover');
  assert.match(page(45),/does not say which edition it belongs to/);
});
