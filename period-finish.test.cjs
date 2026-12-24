const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// period-finish.js: the look the furnished rooms share (old pigments, prints, rubbed paint).
const P=(()=>{const c={window:{},Math};vm.runInNewContext(fs.readFileSync('period-finish.js','utf8'),c);return c.window.ATHENAEUM_PERIOD})();
const parts=h=>[h>>16&255,h>>8&255,h&255],strength=h=>{const p=parts(h);return Math.max(...p)-Math.min(...p)};

test('a poster colour becomes a pigment, and keeps its hue',()=>{
  for(const hex of [0xff0000,0x00ff00,0x2060ff,0xe0a932,0xd9663f,0x3f9a4a,0xff40c0]){const a=P.colour(hex);assert.ok(strength(a)<strength(hex)*.8,hex.toString(16));const was=parts(hex),is=parts(a);assert.equal(is.indexOf(Math.max(...is)),was.indexOf(Math.max(...was)),`${hex.toString(16)} is still the same colour`)}
  assert.ok(Math.max(...parts(P.colour(0xffffff)))<235,'nothing is quite white');assert.ok(Math.max(...parts(P.colour(0x14110f)))<40,'black is still black');
});

test('plain things wear rubbed paint; glass, metal and pictures do not, and pictures glow less',()=>{
  const THREE={RepeatWrapping:1000},paint=o=>P.paint(THREE,()=>({}),o),wood=paint({color:0x8a6440,roughness:.3});assert.ok(wood.map);assert.equal(wood.roughness,.5,'nothing plain is glossy');assert.equal(paint({color:0x7a3030}).map,wood.map,'one texture for them all');
  assert.equal(paint({color:0xffffff,transparent:true}).map,undefined);assert.equal(paint({color:0xc79a4a,metalness:.5}).map,undefined);
  const picture={},lit=paint({color:0xffffff,map:picture,emissiveMap:picture,emissiveIntensity:1});assert.equal(lit.map,picture);assert.ok(lit.emissiveIntensity<.6);
});

test('every furnished room paints through it, and it loads first',()=>{
  const html=fs.readFileSync('index.html','utf8'),at=f=>html.indexOf(`startupScript('${f}')`);
  for(const f of ['more-rooms.js','late-rooms.js','language-rooms.js','learners-furnishings.js','medicine-furnishings.js','small-rooms.js','time-laboratory.js']){assert.ok(at('period-finish.js')>0&&at('period-finish.js')<at(f),f);const s=fs.readFileSync(f,'utf8');assert.match(s,/PERIOD\./);if(f!=='more-rooms.js'){assert.match(s,/PERIOD\.paint\(THREE,canvasTexture/);assert.match(s,/PERIOD\.print\(draw\)/)}}
  assert.doesNotMatch(fs.readFileSync('period-finish.js','utf8'),/PointLight|SpotLight|fetch\(/);
});

test('every picture a theme room hangs is in the library',()=>{
  const game=fs.readFileSync('game.js','utf8'),art=[...game.matchAll(/art:\[[^\]]*'(assets\/[^']+)'\]/g)].map(m=>m[1]);assert.ok(art.length>=6);
  for(const file of art)assert.ok(fs.existsSync(file),file);
});
