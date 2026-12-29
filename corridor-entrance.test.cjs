const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// corridor-entrance.js: the cabinet of curiosities round the Long Corridor's door, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const source=fs.readFileSync('corridor-entrance.js','utf8'),corridor=fs.readFileSync('long-corridor.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
const written=[];
const pen=new Proxy(function(){},{get:(t,k)=>k==='fillText'?s=>{written.push(String(s))}:k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):k==='canvas'?{width:512,height:512}:pen,apply:()=>pen,set:()=>true});
function build({found=new Set(),calm=false}={}){const window={},document={createElement:()=>({width:512,height:512,getContext:()=>pen})};vm.runInNewContext(source,{window,document,Math,Object,Array,String,Number,JSON,Set,Map,console});
  const group=new THREE.Group(),marked=[],player={pos:new THREE.Vector3(12,0,-24.25)};
  const e=window.createCorridorEntrance({THREE,group,kit:{},data:{type:'corridor-door'},mark:m=>marked.push(m),MAT:new Proxy({},{get:()=>new THREE.MeshStandardMaterial()}),canvasTexture:draw=>{const t=new THREE.Texture();t.image={getContext:()=>pen,width:512,height:512};draw(pen,512,512);return t},
    known:k=>found.has(k),player,door:{x:18.72,z:-24.25},loadTexture:()=>new THREE.Texture(),reducedMotion:()=>calm,drawAfterPortal(){}});
  group.updateMatrixWorld(true);return {e,group,window,marked,player}}

test('fourteen curiosities, one for every way on from the corridor, each with a place, a hint and a card',()=>{
  const {window}=build(),{CURIOS}=window.createCorridorEntrance;assert.equal(CURIOS.length,14);
  const ways=[...corridor.match(/const WAYS=\{([\s\S]*?)\};/)[1].matchAll(/(\w+):/g)].map(m=>m[1]);
  for(const c of CURIOS){assert.ok(ways.includes(c.key),`${c.key} leads somewhere`);assert.ok(c.title&&c.hint&&c.name&&c.text);assert.doesNotMatch(c.text,/[“”]/,'cards quote nobody');
    assert.ok(!c.hint.toLowerCase().includes(c.name.toLowerCase()),`${c.key}'s hint gives nothing away`);
    for(const place of c.places)assert.ok(new RegExp(`['"]${place}['"]`).test(game),`${place} is a place in the journal`)}
  assert.equal(new Set(CURIOS.map(c=>c.side+c.slot)).size,14,'each has a niche of its own');
  assert.match(corridor,/Fourteen ways on from one door/);
});

test('the labels hint until a room has been found, and then give its name',()=>{
  written.length=0;build();const before=written.join('|');assert.ok(before.includes('SOMETHING IS COOKING'));
  written.length=0;const {e}=build({found:new Set(['food-history'])});const after=written.join('|');assert.ok(!after.includes('SOMETHING IS COOKING'));assert.equal([...e.found()].length??e.found(),1);
});

test('it adds no light, and nothing goes on for ever',()=>{
  const {group,e}=build();let lights=0,tris=0;group.traverse(o=>{if(o.isLight)lights++;if(o.geometry){const g=o.geometry;tris+=(g.index?g.index.count:g.attributes.position.count)/3}});
  assert.equal(lights,0);assert.ok(tris<22000,`${tris|0} triangles`);
  for(let t=0;t<40;t+=.05)e.update(t,.05);const calm=build({calm:true}).e;for(let t=0;t<40;t+=.05)calm.update(t,.05);
});

test('the case keeps clear of the Night Conservatory’s door and the caravan’s picture, and the glimpse is small',()=>{
  const {group}=build(),b=new THREE.Box3();group.updateMatrixWorld(true);b.setFromObject(group);const w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);
  assert.ok(w<4.6,`${w.toFixed(2)} m wide`);assert.ok(b.max.y<5.6,'under the stopped clock');
  assert.ok(fs.statSync('assets/pictures/long-corridor-glimpse.jpg').size<220000);
  assert.ok(html.indexOf("startupScript('corridor-entrance.js')")<html.indexOf("startupScript('long-corridor.js')"));
});
