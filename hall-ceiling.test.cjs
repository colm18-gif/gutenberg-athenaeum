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
