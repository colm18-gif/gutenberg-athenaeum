const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync('chance-room.js','utf8'),game=fs.readFileSync('game.js','utf8'),stairs=fs.readFileSync('high-staircase.js','utf8');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):pen,apply:()=>pen,set:()=>true});
function room({calm=false}={}){
  const context={window:{},Math};vm.runInNewContext(source,context);const M=()=>new THREE.MeshStandardMaterial();
  const scene=new THREE.Scene(),interactables=[],notices=[],colliders=[],pictures=[],loaded=[],player={pos:new THREE.Vector3(),radius:.42,yaw:0};
  const r=context.window.createChanceRoom({THREE,scene,MAT:{wood:M(),wood2:M(),darkWood:M(),stone:M()},player,interactables,canvasTexture:(draw,w,h)=>{draw(pen,w,h);return new THREE.Texture()},
    bookMaterial:M,findBook:id=>({id,title:'Book '+id}),showNotice:t=>notices.push(t),move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},
    collider:(x,z,w,d)=>colliders.push({x,z,w,d}),sound(){},reducedMotion:()=>calm,showPicture:p=>pictures.push(p),loadTexture:(url,done)=>{loaded.push(url);done(new THREE.Texture())}});
  let t=0;const run=(seconds,dt=.05)=>{for(let k=0;k<seconds/dt;k++)r.update(t+=dt,dt)},go=()=>{r.interact(interactables.find(o=>o.userData.type==='chance-door'));run(1.2)};
  const stand=()=>player.pos.set(r.entrance.x,0,r.entrance.z-2.4);stand();
  return {r,scene,interactables,notices,player,colliders,pictures,loaded,run,go,stand};
}
const facing=yaw=>({x:-Math.sin(yaw),z:-Math.cos(yaw)});// where a plane's front, or a bookcase's open side, looks

test('the portrait on four boards stands in the Restricted Catalogue, against its south wall, clear of the case of ciphers, and adds no light',()=>{
  const {r,scene,interactables,colliders}=room(),portrait=interactables.find(o=>o.userData.type==='chance-door');
  assert(portrait,'the portrait hangs');const f=facing(portrait.rotation.y+Math.PI);assert(f.z<-.99,'its picture faces north, into the room');
  assert(/addBox\(20,8,\.5,wall,47,4,8\)/.test(game),'the Catalogue’s south wall is where it was, at z 8');
  assert(/curatedShelf\(newArrivals\.list\('ciphers'\)[^;]*,47,7\.3,/.test(game),'the ciphers case is at x 47');
  scene.updateMatrixWorld(true);const all=new THREE.Box3().setFromObject(r.front.root);
  assert(all.min.x>37.4,'clear of the west wall');assert(all.max.x<47-4.5-.3,`clear of the ciphers case, nine metres wide: ${all.max.x}`);
  assert(all.max.z<7.8&&all.max.z>7.6,'its back to the wall');assert(all.max.y<7.9&&all.min.y>=-.001);
  let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0);
  assert.equal(colliders.length,1);const c=colliders[0];assert(c.z+c.d/2>7.7&&r.entrance.z-1.9<c.z-c.d/2-.42,'solid, and a reader coming back out stands clear of it');
});

test('the boards turn one at a time by themselves, the handle turns them all, and chance gets one right within seven turns',()=>{
  const a=room(),f=a.r.front;assert(a.loaded.length===0);a.run(.2);assert.deepEqual(a.loaded,['assets/pictures/chance-sitters.jpg'],'the paintings are fetched when a reader comes near');
  for(const b of f.boards)for(const face of b.faces){const uv=face.geometry.attributes.uv;assert(uv.getX(1)-uv.getX(0)<.26&&uv.getY(0)-uv.getY(2)<.2,'front and back, a board carries one strip of one sitter')}
  const now=()=>f.boards.map(b=>b.sitter).join();let was=now(),turned=false;
  // Watched all the while: a board may turn twice and come back to the sitter it began with.
  for(let t=0;t<12;t+=.5){a.run(.5);if(now()!==was)turned=true}assert(turned,'one has turned over');
  const handle=a.interactables.find(o=>o.userData.type==='chance-handle');let whole=0;
  for(let k=0;k<7&&!whole;k++){was=now();a.r.interact(handle);a.run(3);assert.notEqual(now(),was);if(f.whole())whole=k+1;else assert.match(a.notices.at(-1),/^The .+; the eyes of .+; the mouth of .+; and the .+ of .+\.$/)}
  assert(whole,'all four boards agreed');assert.match(a.notices.at(-1),/Chance has got one right/);assert.equal(handle.userData.action,'LOOK CLOSELY');
  a.r.interact(handle);assert.equal(a.pictures.length,1);assert(fs.existsSync(a.pictures[0].src),a.pictures[0].src);assert.equal(handle.userData.action,'TURN IT','and then it turns again');
  // Every board that is up faces the reader the right way up, and shows its own sitter's strip.
  for(const [i,b] of f.boards.entries()){assert(Math.abs(Math.cos(b.g.rotation.x)-(b.up?-1:1))<1e-6);const uv=b.faces[b.up].geometry.attributes.uv;assert.equal(Math.floor(uv.getX(0)*4),b.sitter%4);assert.equal(Math.floor((1-uv.getY(0))*2),Math.floor(b.sitter/4),'board '+i);assert(uv.getY(0)>uv.getY(2))}
});

test('with less motion nothing moves by itself, and the handle and the door still work',()=>{
  const a=room({calm:true}),f=a.r.front,was=f.boards.map(b=>b.sitter).join();a.run(30);assert.equal(f.boards.map(b=>b.sitter).join(),was);
  a.r.interact(a.interactables.find(o=>o.userData.type==='chance-handle'));assert.notEqual(f.boards.map(b=>b.sitter).join(),was);assert(f.boards.every(b=>b.t<0),'at once');
  a.r.interact(a.interactables.find(o=>o.userData.type==='chance-door'));assert.equal(a.r.built,true);
});

test('the leaf swings open before the reader goes in, and stays shut if they walk away; every sitter’s painting is public domain',()=>{
  const a=room(),door=a.interactables.find(o=>o.userData.type==='chance-door');a.r.interact(door);a.run(.3);assert.equal(a.r.built,false);assert(a.r.front.leaf.rotation.y<-.05);
  a.player.pos.z-=9;a.run(2);assert.equal(a.r.built,false,'they changed their mind');assert(Math.abs(a.r.front.leaf.rotation.y)<1e-6);
  const manifest=JSON.parse(fs.readFileSync('assets/pictures/pictures.json','utf8')),fetcher=fs.readFileSync('scripts/fetch-maps.mjs','utf8');
  for(const [key,,who] of a.r.front.sitters){const m=manifest['chance-'+key];assert.match(m?.licence||'',/public domain|CC0/i,key);assert(fetcher.includes(`key: 'chance-${key}'`));assert(fs.existsSync(`assets/pictures/chance-${key}.jpg`));
    const surname=who.match(/Rembrandt|Ghirlandaio|Hals|Antonio|Messina|Weyden/)[0];assert((m.artist+m.description).includes(surname),`${key} is by ${surname}`);const year=who.match(/1\d\d\d/)?.[0];if(year)assert(m.date.includes(year),`${key} ${year}`)}
  assert(fs.statSync('assets/pictures/chance-sitters.jpg').size<450000);
});

test('the room stands clear of the Moon, has its books facing in, and is reached by the portrait or ?room=chance',()=>{
  const a=room(),{room:R}=a.r,[mx,mz,mr]=['mx','mz','moonRadius'].map(k=>+stairs.match(new RegExp(`\\b${k}=([\\d.]+)`))[1]);
  for(const [x,z] of [[R.cx-R.w/2,R.cz-R.d/2],[R.cx-R.w/2,R.cz+R.d/2],[R.cx+R.w/2,R.cz-R.d/2],[R.cx+R.w/2,R.cz+R.d/2]])assert(Math.hypot(x-mx,z-mz)>mr+130,'beyond the camera’s reach from the Moon');
  a.go();assert.equal(a.r.built,true);assert(a.r.allowed(a.player.pos.x,a.player.pos.z),'the reader arrives on open floor');
  const books=a.interactables.filter(o=>o.userData.chance);assert.equal(books.length,42,'every listed book is shelved');
  for(const b of books){const shelf=b.parent,f=facing(shelf.rotation.y),toCentre={x:R.cx-shelf.position.x,z:R.cz-shelf.position.z};assert(f.x*toCentre.x+f.z*toCentre.z>0,`${b.userData.book.id} faces the room`)}
  a.r.interact(a.interactables.find(o=>o.userData.type==='chance-exit'));assert(a.player.pos.z<a.r.entrance.z-1.5&&Math.abs(a.player.pos.x-a.r.entrance.x)<.01,'back out in front of the portrait');
  assert.match(game,/chance:'chance-room'/);assert.match(game,/'chance-room':chanceRoom&&\(\(\)=>chanceRoom\.enter\(\)\)/);
});

test('the way back is lit, in a clear gap, works while carrying a book, and the room is named in the journal',()=>{
  const a=room();a.r.enter();const {room:R}=a.r,exit=a.interactables.find(o=>o.userData.type==='chance-exit');
  assert(exit.material.emissiveMap,'the way back glows');assert(Math.abs(exit.position.x-R.cx)<.01&&exit.position.z>R.cz+R.d/2-.6,'on the south wall, behind the arrival point');
  const south=[...new Set(a.interactables.filter(o=>o.userData.chance).map(b=>b.parent))].filter(g=>g.position.z>R.cz);
  for(const g of south)assert(Math.abs(g.position.x-R.cx)-7.1/2-.22>.8,'the bookcases either side leave the passage clear');
  assert(a.r.allowed(R.cx,R.cz+R.d/2-1.3)&&a.r.atExit(R.cx,R.cz+R.d/2-1.3),'a reader can stand at the way back');assert(!a.r.atExit(R.cx,R.cz),'but not from the middle of the room');
  assert.match(a.notices.at(-1),/way back/);
  assert.match(game,/if\(carryingBook&&chanceRoom\?\.atExit\(\)\)\{returnSelected\(false\);chanceRoom\.leave\(true\)/,'carrying a book does not trap the reader');
  assert.match(game,/\['chance-room','The Room of Chance'\]/);assert.match(game,/chanceRoom\?\.contains\(x,z\)\)return 'chance-room'/);
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'chance-room':\{/);
});

test('the room is freed a while after the reader leaves, keeps the portrait, and is built again on the next visit',()=>{
  const a=room();const portrait=a.interactables.find(o=>o.userData.type==='chance-door');
  a.r.enter();a.r.update(1);assert.equal(a.r.built,true);
  a.r.interact(a.interactables.find(o=>o.userData.type==='chance-exit'));a.r.update(2);a.r.update(20);assert.equal(a.r.built,true,'not straight away');
  a.r.update(40);assert.equal(a.r.built,false,'freed after twenty-five seconds away');
  assert(!a.interactables.some(o=>o.userData.chance||o.userData.type==='chance-exit'),'its books and its way back go with it');
  assert(a.interactables.includes(portrait)&&a.interactables.some(o=>o.userData.type==='chance-handle'),'the portrait stays');
  a.stand();a.go();assert.equal(a.r.built,true);assert.equal(a.interactables.filter(o=>o.userData.chance).length,42,'and the room is built again');
});
