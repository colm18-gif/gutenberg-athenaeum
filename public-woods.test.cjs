// The public rooms' own woods, leather and quieter ceiling (23 December 2026): see `publicFinish` in game.js.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8'),ceiling=fs.readFileSync(__dirname+'/hall-ceiling.js','utf8');
const light=h=>{const n=parseInt(h,16);return .2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255)};
test('the hall and wings are given lighter woods of their own, before anything is batched',()=>{
  assert(game.indexOf('const publicFinish=')>0&&game.indexOf('const publicFinish=')<game.indexOf('const staticBatcher='));
  const base=Object.fromEntries([...game.match(/const MAT=\{.*/)[0].matchAll(/(\w+):new THREE\.MeshStandardMaterial\(\{color:0x([0-9a-f]{6})/g)].map(m=>[m[1],m[2]]));
  for(const key of ['darkWood','wood2','wood']){const m=game.match(new RegExp(`share\\(MAT\\.${key},0x([0-9a-f]{6}),grain\\)`));assert(m,key);assert(light(m[1])>light(base[key])*1.4,`${key} is lighter than the shared one`)}
  assert.equal(base.darkWood,'25140d','rooms behind doors keep the shared woods');
});
test('the plain coffers are duller than the signs over the doors',()=>{
  const panel=ceiling.slice(ceiling.indexOf('const panelTex='),ceiling.indexOf('const panelMat='));
  const gold=light(ceiling.match(/fillStyle='#(e8c46e)'/)[1]);
  for(const [,h] of panel.matchAll(/'#([0-9a-f]{6})'/g))assert(light(h)<gold*.7,h);
});
test('both wings\' ceilings are painted blue',()=>{
  assert.equal([...game.matchAll(/box\(18,\.38,24,wingCeiling,-?28,8\.18,-2,false\)/g)].length,2);
});
