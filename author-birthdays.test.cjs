const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// author-birthdays.js: ribbons and candle stubs on a writer's books on the day they were born.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
function load(search=''){const window={location:{search}};vm.runInNewContext(fs.readFileSync('author-birthdays.js','utf8'),{window,Math,Date,JSON,Object,Array,String,Number,URLSearchParams,setTimeout:f=>f()});return window}

test('every birthday is a real date for a writer whose books are on the shelves',async()=>{
  const {BIRTHDAYS=null}={BIRTHDAYS:load().ATHENAEUM_BIRTHDAYS};const {loadCatalogue}=await import('./scripts/book-pages.mjs');
  const authors=new Set(loadCatalogue().books.map(b=>b.author));const seen=new Set();
  for(const [author,born] of BIRTHDAYS){assert.ok(authors.has(author),`${author} has books in the catalogue`);assert.ok(!seen.has(author),`${author} once`);seen.add(author);
    assert.match(born,/^\d{4}-\d\d-\d\d$/);const d=new Date(born+'T12:00:00Z');assert.equal(d.toISOString().slice(0,10),born,`${born} is a real date`)}
  for(const left of ['William Shakespeare','Daniel Defoe','Molière'])assert.ok(!seen.has(left),`${left} is known by a baptism or a tradition, not a birth`);
});

test('on Austen’s birthday her books wear a ribbon and a candle, and the librarian says so once',()=>{
  const window=load(),interactables=[],notices=[],stored={};const g=new THREE.Group();
  const book=(author,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.65,.22));m.position.set(i*1.7,1.14,.48);g.add(m);m.userData={type:'book',book:{id:i,title:'T'+i,author},home:{parent:g}};interactables.push(m);return m};
  const austen=book('Jane Austen',0),other=book('Jane Austen',1),dickens=book('Charles Dickens',2);
  const storage={getItem:k=>stored[k]??null,setItem:(k,v)=>{stored[k]=String(v)}};
  const b=window.createAuthorBirthdays({THREE,interactables,showNotice:t=>notices.push(t),storage,now:()=>new Date(2026,11,16,21),inHall:()=>true});
  b.update(0,.1);assert.ok(b.decorated(austen)&&b.decorated(other));assert.ok(!b.decorated(dickens));
  assert.equal(notices.length,1);assert.match(notices[0],/Jane Austen was born on 16 December 1775, 251 years ago today/);
  // Carried away, the book takes its ribbon but leaves its candle.
  const scene=new THREE.Group();scene.add(austen);b.update(1,.1);let candle=null;austen.userData.birthday.traverse(o=>{if(o.geometry?.type==='CylinderGeometry')candle=o});assert.equal(candle.visible,false);
  g.add(austen);b.update(2,.1);assert.equal(candle.visible,true);
  const again=window.createAuthorBirthdays({THREE,interactables:[],showNotice:t=>notices.push(t),storage,now:()=>new Date(2026,11,16,23),inHall:()=>true});again.update(0,3);assert.equal(notices.length,1,'once a day');
  const morning=window.createAuthorBirthdays({THREE,interactables:[],showNotice:()=>{},now:()=>new Date(2026,11,17,4)});assert.equal(morning.today[0].author,'Jane Austen','before six it is still the night before');
});

test('shared birthdays are named together, and most days have none',()=>{
  const {birthdaysOn,line}=load().createAuthorBirthdays;const nov30=birthdaysOn(new Date(2026,10,30,20));
  assert.deepEqual(JSON.parse(JSON.stringify(nov30.map(b=>b.author).sort())),['Jonathan Swift','L. M. Montgomery','Mark Twain']);assert.match(line(nov30),/^Birthdays in the library/);
  assert.equal(birthdaysOn(new Date(2026,11,13,20)).length,0);assert.equal(line([]),'');
});
