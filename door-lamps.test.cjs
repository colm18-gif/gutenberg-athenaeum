const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// door-lamps.js, and the layout changes made with it (18 December 2026, after an audit of the Grand Hall found its doors
// small, dark and alike from where readers arrive): lamps, a line of light and a sign at each door; the doors in their
// rooms' colours; an arch through the long bookcase; the side cases moved in from the walls; a tour step that turns round.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const source=fs.readFileSync('door-lamps.js','utf8'),game=fs.readFileSync('game.js','utf8');
const window={};vm.runInNewContext(source,{window,Math,Object,parseInt,String,Number,Array});
const MAT={brass:new THREE.MeshStandardMaterial(),darkWood:new THREE.MeshStandardMaterial()};
function build(){const scene=new THREE.Scene();const lamps=window.createDoorLamps({THREE,MAT,scene,canvasTexture:(draw,w=256,h=256)=>{draw(pen,w,h);return new THREE.Texture()}});return {scene,lamps}}

test('every door listed stands on a wall of the hall or a wing, facing into it',()=>{
  for(const [key,x,z,yaw] of window.DOOR_LAMPS){
    const fx=Math.sin(yaw),fz=Math.cos(yaw);
    if(Math.abs(Math.abs(x)-18.7)<.05)assert.ok(fx*Math.sign(x)<-.99,`${key} faces the hall`);
    else if(Math.abs(z-30.43)<.05)assert.ok(fz<-.99,`${key} faces north into the hall`);
    else{assert.ok(Math.abs(x)>19&&Math.abs(x)<37&&Math.abs(z)<14,`${key} is in a wing`)}
  }
});

test('it adds no light, and the signs and names are one material each, so the lot can be batched',()=>{
  assert.doesNotMatch(source,/PointLight|SpotLight|DirectionalLight/);
  const {scene,lamps}=build();let lights=0;const maps=new Set();scene.traverse(o=>{if(o.isLight)lights++;if(o.isMesh&&o.material.emissiveMap)maps.add(o.material)});
  assert.equal(lights,0);assert.equal(maps.size,2,'one medallion atlas and one name atlas');
  assert.equal(lamps.doors.length,window.DOOR_LAMPS.length);
  let drawn=0;scene.traverse(o=>{if(o.isMesh)drawn++});assert.ok(drawn<=12,`every door together is a dozen draw calls at most (${drawn})`);
  lamps.update(0,()=>false);let after=0;scene.traverse(o=>{if(o.isMesh)after++});assert.ok(after<=12,'and still after the fresh light is merged');
  const signs=window.DOOR_LAMPS.filter(d=>d[4]);assert.ok(signs.length<=8,'the atlas has eight cells');
  assert.equal(new Set(signs.map(d=>d[4])).size,signs.length,'every sign differs');
});

test('the signs sit above their doors and clear of what hangs on the walls',()=>{
  for(const [key,,,,sign,,,o] of window.DOOR_LAMPS){if(!sign)continue;const y=o.y??4.4,r=o.r??.58;assert.ok(y-r-.06-r*3.3/6>3.4,`${key}: the name clears the door's cornice`)}
  // The Long Corridor has Havisham's clock over it, the International Wing its lintel and the Room of the Day its plate.
  for(const key of ['corridor','international','daily'])assert.equal(window.DOOR_LAMPS.find(d=>d[0]===key)[4],null,key);
});

test('the hall-side doors are painted in their rooms’ colours, and every coloured door is one the hall really has',()=>{
  const kit=fs.readFileSync('library-doors.js','utf8');assert.match(kit,/color:window\.LIBRARY_DOOR_COLOURS\?\.\[title\]\?\?null/);
  const all=fs.readdirSync('.').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(f,'utf8')).join('\n');
  for(const title of Object.keys(window.LIBRARY_DOOR_COLOURS))assert.ok(all.includes(`readingRoom?.('${title.replace('\n','\\n')}'`)||all.includes(`LIBRARY_DOOR_COLOURS?.['${title.replace('\n','\\n')}']`),title);
  // Loaded before game.js, which hangs the hall's doors.
  const order=[...fs.readFileSync('index.html','utf8').matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert.ok(order.indexOf('door-lamps.js')>=0&&order.indexOf('door-lamps.js')<order.indexOf('game.js'));
});

test('an arch goes through the middle of the long bookcase, and the side cases stand clear of the walls',()=>{
  assert.match(game,/shelf\(0,-17,0,12,false,0,true,1\.45\)/);
  assert.match(game,/shelf\(-12\.4,-7,Math\.PI\/2,8,false,0,true\);shelf\(12\.4,-7,-Math\.PI\/2,8,false,0,true\)/);
  // The arch: two colliders either side, nothing in the middle.
  const fn=game.slice(game.indexOf('function shelf('),game.indexOf('function curatedShelf('));
  assert.match(fn,/collider\(x-sx-\.06,z,w,D\)/);assert.match(fn,/collider\(x\+sx\+\.06,z,w,D\)/);
  assert.match(fn,/if\(arch&&row<2&&/,'no books stand in the archway');
});

test('the tour turns new readers round to see the doors behind them',()=>{
  assert.match(game,/Now turn round\. Behind you, each door with a lamp and a sign over it opens on a room/);
  assert.match(game,/Math\.cos\(player\.yaw\)<-\.5/);
});

test('a door the reader has not been through glows warmer until they have, and every door names a place in the journal',()=>{
  const {lamps}=build();const groups=game.slice(game.indexOf('const PLACE_GROUPS'),game.indexOf('const PLACE_GROUPS')+20000);
  for(const d of lamps.doors){assert.ok(d.place,`${d.key} names its place`);assert.ok(groups.includes(`['${d.place}'`),`${d.place} is in PLACE_GROUPS`)}
  const known=new Set(['irish-room']);lamps.update(0,id=>known.has(id));
  const fresh=lamps.fresh();assert.ok(fresh.includes('periodicals')&&!fresh.includes('irish'),'only doors not yet opened are fresh');
  const irish=lamps.doors.find(d=>d.key==='irish'),per=lamps.doors.find(d=>d.key==='periodicals');
  assert.notEqual(irish.under.material,per.under.material,'the fresh door has its own warmer light');
  known.add('periodicals-room');lamps.update(1,id=>known.has(id));assert.ok(lamps.fresh().includes('periodicals'),'checked only every two seconds');
  lamps.update(3,id=>known.has(id));assert.ok(!lamps.fresh().includes('periodicals'),'and settles once the reader has been through');
  assert.equal(per.under.material,irish.under.material);
  assert.match(game,/doorLamps\.update\(t,placeKnown\)/,'game.js hands over placeKnown');
});
