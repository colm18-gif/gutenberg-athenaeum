const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');
const ctx3={console,performance,self:{},navigator:{userAgent:'node'}};vm.createContext(ctx3);vm.runInContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx3);const THREE=ctx3.THREE||ctx3.self.THREE;

// new-year.js: midnight on New Year's Eve in the Grand Hall, and the card with Tennyson's bells.
const src=fs.readFileSync('new-year.js','utf8'),window={};vm.runInNewContext(src,{window,Math,Date,JSON,String,URLSearchParams,location:{search:''}});
const N=window.ATHENAEUM_NEW_YEAR;
const CLOCKS=[{key:'havisham',h:8,m:40,ebony:false},{key:'hatter',h:6,m:0,ebony:false},{key:'ebony',h:12,m:0,ebony:true}];
function setup({at,search='',stored={},...over}){
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],world={place:'main-library',covered:false,clock:new Date(at)};let rung=0,frame=0;
  const dials=CLOCKS.map(spec=>{const group=new THREE.Group(),map=new THREE.Texture(),face=new THREE.Mesh(new THREE.CircleGeometry(.36,8),new THREE.MeshStandardMaterial({map}));group.add(face);return {spec,group,face,map,bare:()=>new THREE.Texture()}});
  const year=window.createNewYear({THREE,scene,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),showCard:c=>cards.push(c),openBook:(...a)=>opened.push(a),bookId:7,dials,place:()=>world.place,
    covered:()=>world.covered,bells:()=>rung++,storage:{getItem:k=>stored[k]??null,setItem:(k,v)=>{stored[k]=v}},search,now:()=>world.clock,...over});
  const run=seconds=>{for(let i=0;i<seconds*4;i++){frame+=.25;world.clock=new Date(+world.clock+250);year.update(frame,.25)}};
  return {year,scene,interactables,notices,cards,opened,world,dials,stored,run,rung:()=>rung};
}
const eve=(h,m,s=0)=>new Date(2026,11,31,h,m,s);

test('the hands run on to midnight, tick once into the new year and go back to their books’ hours',()=>{
  for(const {h,m} of CLOCKS){const own=(h%12)*60+m;
    assert.equal(N.shown(h,m,-1),own);assert.equal(N.shown(h,m,N.END),own);
    assert.equal(N.shown(h,m,N.STRUCK)%720,0,'at twelve when it has struck');assert.equal(N.shown(h,m,N.TICK+1)%720,1,'a minute past');
    assert.ok(Math.abs(N.shown(h,m,N.END-.01)-own)<1,'back by the end of the minute');
    // Never a jump of more than a few minutes a frame, and with less motion no sweep at all.
    let last=N.shown(h,m,0);for(let t=0;t<N.END;t+=.05){const now=N.shown(h,m,t);assert.ok(Math.abs(now-last)<5);last=now}
    assert.equal(new Set(Array.from({length:59},(_,t)=>N.shown(h,m,t,true))).size,2)}
  assert.ok(N.STRUCK<N.TICK&&N.TICK<N.BACK&&N.END===60,'one minute');
});

test('midnight comes once a year, by the reader’s own clock, and waits a little for them',()=>{
  const w=setup({at:eve(23,56)});w.run(150);assert.equal(w.notices.length,1);assert.ok(!w.year.running);
  w.run(100);assert.ok(w.year.running,'at midnight');w.run(26);assert.equal(w.year.struck,12);w.run(5);assert.equal(w.rung(),1,'the bells outside');
  assert.ok(w.dials.every(d=>d.face.material.map!==d.map&&d.group.children.length===3));
  w.run(40);assert.ok(!w.year.running);assert.ok(w.dials.every(d=>d.face.material.map===d.map&&d.group.children.length===1),'the clocks are as they were');
  assert.equal(w.stored['athenaeum-new-year'],'2027');
  const again=setup({at:new Date(2027,0,1,0,2),stored:w.stored});again.run(30);assert.ok(!again.year.running,'once');
  const reading=setup({at:eve(23,59,50)});reading.world.covered=true;reading.run(60);assert.ok(!reading.year.running);reading.world.covered=false;reading.run(1);assert.ok(reading.year.running,'it waits for a reader with a book');
  const away=setup({at:eve(23,59,50)});away.world.place='mars';away.run(400);away.world.place='main-library';away.run(5);assert.ok(!away.year.running,'but not for ever');
  const day=setup({at:new Date(2026,6,4,0,0)});day.run(60);assert.ok(!day.year.running&&!day.year.card&&!day.notices.length);
  const link=setup({at:new Date(2026,6,4,15,0),search:'?newyear'});link.run(14);assert.ok(link.year.running);assert.ok(!link.stored['athenaeum-new-year'],'a rehearsal does not use up the year');
});

test('the card is up from New Year’s Eve to Twelfth Night, and its verses are Tennyson’s',()=>{
  assert.ok(N.cardUp(eve(9,0))&&N.cardUp(new Date(2027,0,6))&&!N.cardUp(new Date(2027,0,7))&&!N.cardUp(new Date(2026,11,30)));
  const w=setup({at:eve(12,0)});assert.equal(w.interactables.length,1);assert.ok(w.year.interact(w.year.card));w.cards[0].go();assert.deepEqual([...w.opened[0]],[7,N.PASSAGE]);
  for(const l of N.VERSE)assert.ok(w.cards[0].text.includes(l));
  const resolved={};vm.runInNewContext(fs.readFileSync('data/new-books-resolved.js','utf8'),{window:resolved});
  const id=Number(fs.readFileSync('data/new-books-resolved.js','utf8').match(/"In Memoriam"\s*:\s*\{?[^\d]*(\d+)/)?.[1]);assert.ok(id,'In Memoriam is on the shelves');
  const loose=`texts/pg${id}.txt`,raw=fs.existsSync(loose)?fs.readFileSync(loose,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8');
  const plain=s=>s.replace(/[_\s]+/g,' ').replace(/[’‘]/g,"'").toLowerCase();const at=raw.toLowerCase().indexOf('wild bells');for(const l of N.VERSE)assert.ok(plain(raw).includes(plain(l)),`${l} — the book has: ${raw.slice(at-40,at+420)}`);
});

test('it is wired in: the stopped clocks, the bells outside and the notice on the board',()=>{
  const game=fs.readFileSync('game.js','utf8');assert.match(game,/dials:exploration\?\.dials/);assert.match(game,/christmasSounds\?\.ring\(\)/);assert.match(game,/newYear\.interact\(focus\)/);assert.match(game,/newYear\.update\(t,dt\)/);
  assert.match(fs.readFileSync('lived-in.js','utf8'),/roomLink\('dinosaur'\)/);assert.match(fs.readFileSync('christmas-sounds.js','utf8'),/home&&!item\.anyway/);
  assert.doesNotMatch(src,/PointLight|SpotLight/);
});
