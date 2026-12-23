const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// hall-ceiling.js: the Grand Hall's coffered ceiling, and the sky over Waterford in its middle, as it is now.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const window={};vm.runInNewContext(fs.readFileSync('hall-ceiling.js','utf8'),{window,Math,Date,Set,Map,Array,Object,String,Number});
const C=window.createHallCeiling;
function build(date){const scene=new THREE.Scene(),interactables=[],notices=[];
  const ceiling=C({THREE,scene,interactables,canvasTexture:draw=>{draw(pen,256,256);return new THREE.Texture()},showNotice:t=>notices.push(t),now:()=>date});
  return {ceiling,scene,interactables,notices}}

test('the stars are where they are: Polaris stands at the latitude, and a star crosses the south when the sidereal time is its right ascension',()=>{
  for(const h of [0,6,12,18]){const {alt}=C.altAz(2.530,89.264,new Date(Date.UTC(2026,11,11,h)));assert.ok(Math.abs(alt-C.LAT)<1,`Polaris at ${alt}`)}
  // Sidereal time on 1 January 2000 at 12:00 UT at Greenwich is 280.46°.
  assert.ok(Math.abs(C.siderealDeg(new Date(Date.UTC(2000,0,1,12)),0)-280.46)<.01);
  // Find the moment Rigel is due south over Waterford tonight, and check its height there: 90 - latitude + declination.
  const t0=Date.UTC(2026,11,11,18);let best=null;for(let m=0;m<12*60;m++){const d=new Date(t0+m*60000),{alt,az}=C.altAz(5.242,-8.202,d);if(!best||Math.abs(az-180)<Math.abs(best.az-180))best={alt,az,d}}
  assert.ok(Math.abs(best.alt-(90-C.LAT-8.202))<.3,`Rigel at ${best.alt}`);
  // Capella and Vega never set from Waterford.
  for(let h=0;h<24;h++)for(const [ra,dec] of [[5.278,45.998],[18.616,38.784]])assert.ok(C.altAz(ra,dec,new Date(Date.UTC(2026,11,11,h))).alt>0);
});

test('on the ceiling: the zenith in the middle, north towards the north wall, east to the right of a reader facing north',()=>{
  const z=C.onCeiling(90,0);assert.ok(Math.abs(z.x)<1e-9&&Math.abs(z.z)<1e-9);
  assert.ok(C.onCeiling(45,0).z<0,'north is -z, the hall’s north wall');assert.ok(C.onCeiling(45,90).x>0,'east is +x');
});

test('on a December night the sky shows Perseus and the Pleiades overhead, and the cards name what is there',()=>{
  const {ceiling,interactables}=build(new Date(Date.UTC(2026,11,11,23)));
  for(const name of ['Perseus','The Pleiades','Auriga'])assert.ok(ceiling.overhead.includes(name),name);
  for(const pick of ceiling.picks)assert.match(pick.userData.author,/Overhead now: .*Perseus/);
  const summer=build(new Date(Date.UTC(2026,6,2,1))).ceiling;assert.ok(summer.overhead.includes('Cygnus')&&summer.overhead.includes('Vega')&&!summer.overhead.includes('Orion'));
  let lights=0;build(new Date()).scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0,'no lights');
});

test('every sign hangs over its own door, and every one of the hall’s doors it names is a real way somewhere',()=>{
  const {ceiling,notices}=build(new Date(Date.UTC(2026,11,11,23)));const explore=fs.readFileSync('exploration.js','utf8');
  assert.equal(ceiling.signs.length,C.SIGNS.length,'each sign has its coffer');
  for(const sign of ceiling.signs){const s=C.SIGNS.find(k=>k[0]===sign.userData.door);
    assert.ok(Math.abs(sign.position.x-s[1])<=38/15/2+.01&&Math.abs(sign.position.z-s[2])<1.6,`${s[0]} sign within a coffer of its door`);
    if(s[0]!=='clio')assert.ok(explore.includes(`'${s[0]}'`)||explore.includes(`${s[0]}:`),`${s[0]} is a door the library knows`);
    // The hall's focus looks only at things within about 7.6 m of their own position: from the floor beneath.
    assert.ok(Math.hypot(0,sign.position.y-1.6)<7.6);assert.ok(sign.userData.reach>=12);
    sign.userData.act()}
  assert.equal(notices.length,C.SIGNS.length);
  for(const pick of ceiling.picks)assert.ok(pick.position.y-1.6<7.6);
  // Nothing is hung over the roof stair's head.
  for(const c of ceiling.cells)assert.ok(!(c.x>11.2&&c.z>26.5));
});

test('it is a startup script before game.js, and game.js wires it in',()=>{
  const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8');
  assert.ok(html.indexOf("startupScript('hall-ceiling.js')")<html.indexOf("startupScript('game.js')"));
  assert.match(game,/createHallCeiling\?\.\(/);assert.match(game,/hallCeiling\.interact\(focus\)/);
});

// The wings' ceilings: ribs, plaster panels and a painted roundel, where a plain blue had looked like open sky.
const wings=()=>{const scene=new THREE.Scene(),interactables=[],notices=[],drawn=[];
  const recorder=calls=>new Proxy(function(){},{get:(t,k)=>k==='fillText'?(...a)=>calls.push(a):pen[k],set:()=>true});
  const made=window.createWingCeilings({THREE,scene,interactables,canvasTexture:draw=>{const calls=[];draw(recorder(calls),1024,1024);drawn.push(calls);return new THREE.Texture()},showNotice:t=>notices.push(t)});
  scene.updateMatrixWorld(true);return {made,scene,interactables,notices,drawn}};
const boxesOf=mesh=>{const m=new THREE.Matrix4(),out=[];mesh.geometry.computeBoundingBox();for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);out.push(mesh.geometry.boundingBox.clone().applyMatrix4(m))}return out};
test('each wing has coffers from wall to wall, with no bare ceiling between them, clear of the shelves, and no light',()=>{
  const {made,scene}=wings(),{WING}=made;let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0);assert.ok(made.parts.length<=8,'a few draw calls');
  for(const side of [-1,1]){const mine=made.parts.filter(o=>o.isInstancedMesh&&Math.sign(boxesOf(o)[0].min.x)===side);assert.equal(mine.length,2);
    const boxes=mine.flatMap(boxesOf),pic=new THREE.Box3().setFromObject(made.roundels.find(r=>Math.sign(r.position.x)===side));boxes.push(pic);
    for(let x=-WING.w/2+.05;x<WING.w/2;x+=.05)for(let z=-WING.d/2+.05;z<WING.d/2;z+=.1){const X=side*WING.x+x,Z=WING.z+z;assert.ok(boxes.some(b=>X>=b.min.x&&X<=b.max.x&&Z>=b.min.z&&Z<=b.max.z),`bare at ${X.toFixed(2)}, ${Z.toFixed(2)}`)}
    for(const b of boxes){assert.ok(b.max.y<7.99&&b.min.y>7.6);assert.ok(b.min.x>=side*WING.x-9.1&&b.max.x<=side*WING.x+9.1)}}
});
test('the compass over the west wing is true, and both roundels answer from the floor',()=>{
  const {made,drawn,notices}=wings(),letters=drawn.flat(),at=l=>letters.find(c=>c[0]===l);
  // The picture's top is over the south of the room, its right over the east.
  const g=made.roundels[0].geometry,uv=g.attributes.uv,pos=g.attributes.position;for(let i=0;i<uv.count;i++){assert.equal(uv.getY(i)>.5,pos.getZ(i)>0);assert.equal(uv.getX(i)>.5,pos.getX(i)>0)}
  assert.ok(at('N')[2]>0&&at('S')[2]<0,'canvas y runs down, so north is over the north');assert.ok(at('E')[1]>0&&at('W')[1]<0);
  for(const r of made.roundels){assert.ok(r.position.y-1.6<7.6);assert.ok(r.userData.reach>=12);r.userData.act()}assert.equal(notices.length,2);
  assert.match(fs.readFileSync('game.js','utf8'),/window\.createWingCeilings\?\.\(/);
});
