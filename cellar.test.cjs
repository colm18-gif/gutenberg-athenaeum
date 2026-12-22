const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),source=read('cellar.js'),game=read('game.js');
const window={};new Function('window',source)(window);const C=window.ATHENAEUM_CELLAR;

test('the cellar is furnished as it is built, and freed with it',()=>{
  const build=game.slice(game.indexOf('function buildBasement('),game.indexOf("registerPerformanceZoneObjects('basement',existing)"));
  assert.match(build,/cellar=window\.furnishCellar\?\.\(/);assert.match(game,/basementBuilt=false;cellar=null;/);
  assert.match(game,/freeableBuilds\.basement\?\.books\.push\(bm\)/,'the book from the bucket is freed too');
  assert.match(game,/if\(cellar&&player\.pos\.y<-2\)cellar\.update/,'nothing moves there while the reader is upstairs');
  assert.doesNotMatch(source,/new THREE\.\w*Light\(/,'no lights');
});

test('every year laid down opens a book from the library, whose text is bundled',()=>{
  const years=C.VINTAGES.map(v=>v[0]);assert.deepEqual(years,[...years].sort((a,b)=>a-b));
  const known={521:1719,829:1726,1342:1813,84:1818,768:1847,2701:1851,11:1865,345:1897};
  for(const [year,id] of C.VINTAGES){assert.equal(known[id],year);assert.match(game,new RegExp(`\\[${id},\\s*['"]`));assert.ok(fs.existsSync(path.join(__dirname,`texts/pg${id}.txt`))||fs.existsSync(path.join(__dirname,`texts/bundled-gzip/pg${id}.txt.gz`)),`${id}`)}
  assert.match(game,/b\.id===1355/);assert.ok(fs.existsSync(path.join(__dirname,'texts/pg1355.txt')));
});

test('the way from the ladder to the narrow door, and to the desk, is clear',()=>{
  const solid=[...C.PIERS.map(([x,z])=>[x,z,1.35,1.35]),[C.WELL.x,C.WELL.z,2.6,2.5],[C.WELL.x+1.95,C.WELL.z+.15,1.3,1.3],[C.RACK.x,C.RACK.z,1,C.RACK.w+.3],[-17,-64.5,1.2,4.4],[0,-66.3,9.6,1.1]];
  const free=(x,z)=>solid.every(([cx,cz,w,d])=>Math.abs(x-cx)>w/2+.38||Math.abs(z-cz)>d/2+.38);
  // the earlier reader's footprints, as exploration.js lays them
  for(let f=0;f<=1.0001;f+=1/52)assert.ok(free(.6+f*15.8,-44.2-Math.sin(f*Math.PI*.5)*3.9+Math.sin(f*9)*.25),`footprint ${f}`);
  for(let z=-43.5;z>-50;z-=.25)assert.ok(free(0,z));
  for(const [x,z] of [[-6,-59],[6,-59]])assert.ok(free(x,z),'the chairs');
});
