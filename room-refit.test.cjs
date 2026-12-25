const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(`${__dirname}/${f}`,'utf8');
class Attr{constructor(a){this.a=a;this.count=a.length}getX(i){return this.a[i][0]}getZ(i){return this.a[i][2]}setXY(i,u,v){this.a[i]=[u,v]}}
const box=(w,h,d)=>({parameters:{width:w,height:h,depth:d},attributes:{position:new Attr([[-w/2,0,-d/2],[w/2,0,d/2]]),uv:new Attr([[0,0],[1,1]])},clone(){return box(w,h,d)}});
class Material{constructor(o={}){Object.assign(this,o);this.color={set(v){this.v=v}}}clone(){return new Material()}dispose(){this.gone=true}}
function make(){
  const window={},THREE={MeshStandardMaterial:Material,RepeatWrapping:1};vm.runInNewContext(read('room-refit.js'),{window,console,Map,Set});
  const wood=new Material(),light=new Material(),plaster=new Material(),parquet=new Material(),finished=[],R=window.createRoomRefit({THREE,canvasTexture:()=>({dispose(){}}),parquet,woods:()=>new Map([[wood,light]]),wallFor:rgb=>({rgb}),finishWalls:l=>finished.push(...l)});
  return {R,window,wood,light,plaster,parquet,finished};
}
const mesh=(geometry,material,y)=>({isMesh:true,geometry,material,position:{y},userData:{},traverse(go){go(this)}});
test('a room’s floor, ceiling, walls and woods are changed, and shared materials outlive a freed room',()=>{
  const {R,wood,light,plaster,finished}=make(),floor=mesh(box(18,.3,14),wood,-.15),ceiling=mesh(box(18,.25,14),wood,6),wall=mesh(box(18,6,.3),plaster,3),table=mesh(box(2,.1,1),wood,1);
  R.dress([floor,ceiling,wall,table],'food',{size:[18,14],walls:[plaster]});
  assert.equal(floor.material,R.boards());assert.ok(ceiling.material.emissiveMap);assert.equal(table.material,light);assert.deepEqual([...wall.material.rgb],[...R.LOOKS.food.wall]);assert.equal(finished.length,1);assert.equal(wall.userData.wall,true);
  R.walls([wall],[1,1,1]);assert.equal(finished.length,1,'a wall is laid out once');assert.deepEqual([...wall.material.rgb],[1,1,1]);
  floor.material.dispose();ceiling.material.dispose();assert.ok(!floor.material.gone&&!ceiling.material.gone);
  const uv=ceiling.geometry.attributes.uv.a;assert.ok(Math.abs(uv[1][0]-uv[0][0]-18/2.4)<1e-9,'the ceiling is laid out in metres');
});
test('every refitted room has walls and a ceiling, and is wired where it is built',()=>{
  const {R,window}=make(),game=read('game.js');
  for(const [key,look] of Object.entries(R.LOOKS)){assert.equal(look.wall.length,3,key);assert.ok(window.createRoomRefit.CEILINGS[look.ceiling],key)}
  for(const key of ['chart','study','verne','haggard','doyle'])assert.match(game,new RegExp(`\\{key:'${key}',wall:[^\\n]*?rug:'#`),key);
  for(const [f,call] of [['librarian-office.js',"refit?.(root,'office'"],['after-dark-expansion.js','refit?.(room.root,room.key'],['irish-room.js',"refit?.(root,'irish'"],['naturalist-room.js',"refit?.(root,'naturalist'"],['food-history-wing.js',"refit?.(hall,'food'"],['daily-room.js',"refit?.(root,'daily'"],['international-wing.js',"refit?.(root,'hub'"]])assert.ok(read(f).includes(call),f);
  for(const name of ['LibrarianOffice','AfterDarkExpansion','DailyRoom','FoodHistoryWing','NaturalistRoom','InternationalWing'])assert.match(game,new RegExp(`create${name}(\\?\\.)?\\(\\{[^\\n]*?refit:refitRoom,`),name);
  assert.match(game,/roomRefit\.dress\(group,'contested'\)/);const index=read('index.html');assert.ok(index.indexOf('room-refit.js')<index.indexOf("startupScript('game.js')"));
  assert.doesNotMatch(read('room-refit.js'),/PointLight|SpotLight/);
});
test('the Room of the Day has walls for each of its kinds',()=>{const daily=read('daily-room.js');assert.equal([...daily.matchAll(/\{room:\[[\d.,]+\],wall:/g)].length,8)});

test('the Long Corridor and its north branch are refitted too, before they are merged, and gain no lamp',()=>{
  const corridor=require('node:fs').readFileSync(require('node:path').join(__dirname,'long-corridor.js'),'utf8'),game=require('node:fs').readFileSync(require('node:path').join(__dirname,'game.js'),'utf8');
  assert.match(corridor,/for\(const size of \[\[w,d\],\[BRANCH\.w,BRANCH\.d\]\]\)refit\?\.\(root,'corridor',[\s\S]*?mergeStatic\(\);scene\.add\(root\);/);
  assert.match(game,/createLongCorridor\?\.\(\{doorKit:getDoorKit\(\),refit:refitRoom/);
  assert.equal(corridor.match(/new THREE\.PointLight\(/g).length,2,'two down the corridor, made in one loop, and the branch\u2019s own');
  assert.doesNotMatch(corridor,/#5a1a16/,'the maroon runner is gone');
});
