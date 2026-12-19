const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8'),source=fs.readFileSync('map-room.js','utf8'),fetcher=fs.readFileSync('scripts/fetch-maps.mjs','utf8');
const manifest=JSON.parse(fs.readFileSync('assets/maps/maps.json','utf8'));
const arrivals=(()=>{const c={window:{}};vm.runInNewContext(fs.readFileSync('data/new-books.js','utf8'),c);return c.window.ATHENAEUM_NEW_BOOKS})();
class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V().set(this.x,this.y,this.z)}}
class O{constructor(){this.children=[];this.parent=null;this.position=new V();this.scale=new V().set(1,1,1);this.rotation={x:0,y:0,z:0,order:'XYZ',set(x,y,z){Object.assign(this,{x,y,z})}};this.quaternion={clone:()=>({})};this.userData={}}
  add(c){c.parent=this;this.children.push(c);return this}removeFromParent(){if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}traverse(fn){fn(this);for(const c of this.children)c.traverse(fn)}}
class Mesh extends O{constructor(g,m){super();this.geometry=g;this.material=m}}
let disposed=0;const G=class{dispose(){disposed++}},M=class{constructor(p){Object.assign(this,p)}dispose(){disposed++}};
class IM extends Mesh{constructor(g,m,n){super(g,m);this.count=n;this.instanceMatrix={};this.matrices=[]}setMatrixAt(i,m){this.matrices[i]=m}dispose(){disposed++}}
class O3 extends O{constructor(){super();this.matrix={}}updateMatrix(){}}
const THREE={Group:O,Mesh,InstancedMesh:IM,Object3D:O3,RepeatWrapping:1000,BackSide:1,Vector3:V,BoxGeometry:G,CylinderGeometry:G,SphereGeometry:G,PlaneGeometry:G,ConeGeometry:G,CircleGeometry:G,TorusGeometry:G,MeshStandardMaterial:M,MeshBasicMaterial:M,DoubleSide:2,SRGBColorSpace:'srgb',
  PointLight:class extends O{constructor(c,i){super();this.isPointLight=true;this.intensity=i}}};
const byRoom=room=>arrivals.filter(e=>e[4]===room);
const flush=()=>new Promise(r=>setTimeout(r,0));
function room(extra={}){
  const context={window:{},Math,Promise,setTimeout};vm.runInNewContext(source,context);
  const scene=new O(),interactables=[],notices=[],player={pos:new V(),radius:.42},loads=[],viewed=[];
  const r=context.window.createMapRoom({THREE,scene,MAT:{wood:new M({}),darkWood:new M({}),brass:new M({})},player,interactables,canvasTexture:()=>({dispose(){disposed++}}),bookMaterial:()=>new M({}),
    findBook:id=>({id,title:'Book '+id,author:'A'}),arrivals:{voyages:byRoom('map-voyages').map(e=>e[0]),makers:byRoom('map-makers').map(e=>e[0]),lands:byRoom('map-lands').map(e=>e[0]),survey:byRoom('map-survey').map(e=>e[0])},
    showNotice:t=>notices.push(t),playSample:()=>{},move:(x,z)=>player.pos.set(x,0,z),analytics:{track:(name,props)=>viewed.push([name,props])},
    fetchJson:()=>Promise.resolve(manifest),loadTexture:(url,ok)=>{loads.push(url);ok({image:{width:400,height:300},dispose(){disposed++}})},...extra});
  return {r,scene,interactables,notices,player,loads,viewed};
}

test('the Map Room loads before the game and is wired in like the other rooms behind doors',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert(order.indexOf('map-room.js')>=0&&order.indexOf('map-room.js')<order.indexOf('game.js'));
  assert.match(game,/const mapRoom=window\.createMapRoom\?\.\(/);assert.match(game,/\['map-room','The map room'\]/);assert.match(game,/maps:'map-room'/);
  assert.match(game,/'map-room':mapRoom&&\(\(\)=>mapRoom\.enter\(\)\)/);assert.match(game,/mapRoom\?\.update\(t\)/);assert.match(game,/!mapRoom\.viewer\.isOpen&&preMapActive\(\)/,'nothing walks while a map is down');
  for(const key of ['map-voyages','map-makers','map-lands']){assert.match(fs.readFileSync('scripts/new-books.mjs','utf8'),new RegExp(`'${key}'`));assert.match(fs.readFileSync('scripts/book-pages.mjs','utf8'),new RegExp(`'${key}':'The Map Room'`))}
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'map-room':\{/);
  const analytics=fs.readFileSync('analytics.js','utf8');assert.match(analytics,/'Map Viewed'/);assert.match(analytics,/map: label/);
});

test('every map has a card, a public-domain image in two sizes, and a place in the room',()=>{
  const {r}=room(),keys=[...r.hang.map(h=>h[0]),...r.table.map(t=>t[0]),...r.elsewhere.map(e=>e[0]),...r.annexHang.map(a=>a[0])];
  assert.equal(new Set(keys).size,keys.length,'each map hangs once');assert.deepEqual([...keys].sort(),Object.keys(r.maps).sort());
  const fetched=[...fetcher.slice(fetcher.indexOf('export const MAPS'),fetcher.indexOf('export const PICTURES')).matchAll(/key: '([a-z0-9-]+)'/g)].map(m=>m[1]);assert.deepEqual([...fetched].sort(),[...keys].sort(),'scripts/fetch-maps.mjs fetches each of them');
  for(const key of keys){
    const [title,maker,note]=r.maps[key];assert(title&&maker,key);
    assert.equal(note.split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚ“])/).length,3,`${key}: a card of three sentences`);
    const info=manifest[key];assert(info,`${key} is in assets/maps/maps.json`);assert.match(info.licence,/public domain|^pd|cc0/i,`${key}: public domain`);
    assert(info.drawn||/^https:\/\/commons\.wikimedia\.org\//.test(info.page),`${key}: credited to its Commons page`);
    for(const file of [`assets/maps/${key}.jpg`,`assets/maps/${key}-wall.jpg`]){assert(fs.existsSync(file),file);assert(fs.statSync(file).size<1.2e6,`${file} is small enough for phones`)}
  }
  const total=fs.readdirSync('assets/maps').reduce((n,f)=>n+fs.statSync('assets/maps/'+f).size,0);assert(total<28e6,'all the maps together stay modest (only the wall copies load with the room; a large copy only when looked at)');
});

test('every new book on its shelves has a note of three sentences, and each shelf fits',()=>{
  const maps=arrivals.filter(e=>/^map-/.test(e[4]));assert(maps.length>=20);
  for(const [,title,,,,note] of maps)assert.equal(note.split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚŒ“])/).length,3,`${title}: three sentences`);
  const {r}=room();for(const group of r.groups){const all=new Set([...group.ids,...byRoom('map-'+group.key).map(e=>e[0])]);assert(all.size<=({voyages:24,makers:15,lands:24,survey:15})[group.key],group.key);
    for(const id of group.ids)assert(fs.readdirSync('book').some(f=>f.startsWith(id+'-')),`${id} is already in the library`)}
});

test('the door is in the west wing’s north wall, clear of its bookcase and doorway, and the room is well away from the others',()=>{
  const {r}=room();assert.equal(r.door.z,-13.45);assert.equal(r.door.yaw,0);
  assert(r.door.x<-20.3,'clear of the wing’s doorway from the Grand Hall');assert(r.door.x>-22.5,'clear of the wing’s bookcase (x −23.5 to −32.5)');
  for(const [x,z] of [[-330,20],[-330,-60],[-330,100],[-330,-140],[-330,-205],[-330,-290],[-410,100],[-470,100],[-420,182],[-240,-60],[-240,-20],[-180,-24]])assert(Math.hypot(r.room.cx-x,r.room.cz-z)>45,`away from ${x}, ${z}`);
});

test('the room builds on approach, hangs its maps, and is freed after',async()=>{
  const {r,scene,interactables,notices,player,loads}=room();const doorOnly=scene.children.length;
  player.pos.set(r.door.x,0,r.door.z+3);r.update(1);assert.equal(r.built,true);await flush();
  let lights=0;scene.traverse(o=>{if(o.isPointLight)lights++});assert(lights<=4,'the chandelier, a lamp before the wall maps, one by the door and one in the Drawing Office');
  assert.deepEqual([...new Set(r.books.map(b=>b.userData.shelf))].sort(),['lands','makers','survey','voyages']);
  assert.equal(r.frames.length,Object.keys(r.maps).length);assert.equal(loads.length,Object.keys(manifest).length+1,'each wall copy is loaded once, and Waldseemüller’s once more for the Grand Hall');assert(loads.every(u=>/-wall\.jpg$/.test(u)));
  for(const f of r.frames.filter(f=>!f.annex)){const {cx,cz,w,d,h}=r.room,p=f.g.position;assert(Math.abs(p.x-cx)<=w/2&&Math.abs(p.z-cz)<=d/2&&p.y>.9&&p.y+f.face.scale.y/2<h-.1,`${f.key} fits on its wall`);
    assert(f.face.scale.x<=f.maxW+1e-9&&f.face.scale.y<=f.maxH+1e-9,`${f.key} keeps within its space`)}
  r.interact(interactables.find(o=>o.userData.type==='map-door'));assert(r.contains(player.pos.x,player.pos.z));assert.match(notices.at(-1),/^The Map Room/);assert(r.allowed(player.pos.x,player.pos.z));
  r.interact(interactables.find(o=>o.userData.type==='map-exit'));assert(!r.contains(player.pos.x,player.pos.z));player.pos.set(0,0,0);disposed=0;r.update(40);
  assert.equal(r.built,false);assert.equal(scene.children.length,doorOnly);assert(disposed>60);assert(interactables.some(o=>o.userData.type==='map-door'));
  assert(!interactables.some(o=>o.userData.type==='map-view'),'the maps go with the room');
});

test('a map on the wall can be taken down into the viewer, which loads the large copy only then',async()=>{
  const {r,interactables,player,viewed}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  // The viewer is a page over the library; here it is only checked for what it is given.
  assert.match(source,/role','dialog'/);assert.match(source,/aria-modal','true'/);assert.match(source,/e\.key==='Escape'|k==='Escape'/);assert.match(source,/addEventListener\('wheel'/);assert.match(source,/pointers\.size===2/,'pinch to zoom');
  assert.match(source,/\$\{base\}\$\{key\}\.jpg/,'the large copy only when looked at');assert.match(source,/Wikimedia Commons/);
  const frame=interactables.find(o=>o.userData.type==='map-view'&&o.userData.key==='snow');assert(frame,'the cholera map on the table can be looked at');
  assert.equal(frame.userData.action,'LOOK CLOSELY');assert.match(game,/onViewerOpen:\(\)=>\{dragging=false;for\(const k in keys\)keys\[k\]=false/);
  assert.equal(typeof r.viewer.open,'function');assert.equal(r.viewer.isOpen,false);assert.equal(viewed.length,0);
});

test('the viewer gives each map its real size and the holder of the copy shown, as a visiting curator suggested',()=>{
  const {r}=room();
  for(const [key,[w,h,how,part]] of Object.entries(r.sizes)){
    assert(r.maps[key],`${key} is a map in the room`);
    assert(w>5&&w<700&&h>5&&h<400,`${key}'s size is in centimetres`);assert(how.length>5,`${key} says what was measured`);
    // The size is the thing as pictured: a whole sheet should have the photograph's shape, near enough.
    if(!part&&manifest[key]&&key!=='treasure-island'){const a=w/h,b=manifest[key].width/manifest[key].height;assert(Math.abs(a/b-1)<.12,`${key}: ${w}×${h} is the shape of its picture`)}
  }
  // Snow's map is small and Smith's is huge: the point of it.
  assert(r.sizes.snow[0]<50&&r.sizes.smith[1]>250);
  for(const [key,[text,url,extra]] of Object.entries(r.holders)){
    assert(r.maps[key],`${key} is a map in the room`);assert(/^(This copy|The original|The only surviving copy|Konrad Miller)/.test(text),text);
    if(url)assert.match(url,/^https:\/\//);if(extra)assert(url,'a second line needs a link');
  }
  assert.match(r.holders.hereford[1],/themappamundi\.co\.uk/);
  // Each holder agrees with the Source Commons gives for the file.
  for(const [key,pattern] of [['waldseemuller',/loc\.gov/],['hondius',/New South Wales/],['catalan',/Gallica/],['ricci',/Tohoku/],['speed-ireland',/britishmuseum/],['treasure-island',/Bei[dn]ecke/],['mercator',/Basel/],['piri-reis',/Topkapi/]])
    assert.match(manifest[key].credit,pattern,key);
  assert.match(source,/data-act="scale"/);assert.match(source,/function lineup\(/);assert.match(source,/function sizeParts\(/);
});

test('below the gallery every map of known size hangs at its real size, as Matthew Edney suggested',async()=>{
  const {r,player}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  const face=key=>r.frames.find(f=>f.key===key).face.scale,eps=1e-6;
  for(const f of r.frames.filter(f=>!f.annex)){
    if(f.real){const [sw,sh]=r.sizes[f.key].map(v=>v/100);assert(Math.abs(f.maxW-sw)<eps&&Math.abs(f.maxH-sh)<eps,`${f.key} is given its own size`);
      assert(f.face.scale.x<=sw+eps&&f.face.scale.y<=sh+eps&&(Math.abs(f.face.scale.x-sw)<eps||Math.abs(f.face.scale.y-sh)<eps),`${f.key} fills its real size one way`);
      if(f.high)assert(['ebstorf','peutinger'].includes(f.key),`${f.key}: only the two too large for below the gallery hang at their real size above it`);else assert(f.g.position.y<4.4,`${f.key} hangs below the gallery`)}
    else assert(f.high||f.key==='catalan'||r.elsewhere.some(e=>e[0]===f.key),`${f.key}: only the maps above the gallery, the Catalan detail and the maps from elsewhere are not to scale`)}
  for(const key of Object.keys(r.sizes))if(key!=='catalan')assert(r.frames.find(f=>f.key===key).real,`${key} has a size, so it hangs at it`);
  // His example: Waldseemüller's of 1507 is larger than Mercator's of 1569, and both are wall maps, beside each other.
  assert(face('waldseemuller').x>face('mercator').x);
  const north=r.hang.filter(e=>e[1]==='north'&&!e[3]).map(e=>e[0]);assert.equal(north.join(),'hereford,kangnido,waldseemuller,mercator,ricci,smith');
  assert(Math.abs(north.indexOf('waldseemuller')-north.indexOf('mercator'))===1);
  // The atlas maps across the hall are all smaller than any printed wall map.
  const atlas=r.hang.filter(e=>e[1]==='east'&&!e[3]).map(e=>e[0]);assert(atlas.length>=6);
  for(const a of atlas)for(const wmap of ['waldseemuller','mercator','ricci','smith'])assert(face(a).x*face(a).y<face(wmap).x*face(wmap).y/4,`${a} is an atlas map, much smaller than ${wmap}`);
  for(const [key] of r.table)assert(r.frames.find(f=>f.key===key).real,`${key} on the table is at its real size`);
  // Every map below the gallery has a plate that says so, or says it is not to scale.
  for(const f of r.frames.filter(f=>!f.high))assert.match(r.plateText(f.key),/real size|not to scale|1602 printing/);
  for(const f of r.frames.filter(f=>f.high))assert.match(r.plateText(f.key),f.real?/real size/:/not to scale/);
  // The Peutinger table, 6.75 m long, against a book map that would fit in a hand: the point again.
  {const frame=key=>r.frames.find(f=>f.key===key);assert(frame('peutinger').maxW>6.7&&frame('psalter').maxH<.18)}
});

test('the hall’s maps hang clear of one another, the gallery, the pilasters and the doors, and a reader can stand before each',async()=>{
  const {r,player,interactables}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  const {cx,cz,w,d}=r.room,walls=['north','south','east','west'];
  const along=f=>{const p=f.g.position;return Math.abs(p.z-(cz-d/2+.2))<.01?['north',p.x-cx]:Math.abs(p.z-(cz+d/2-.2))<.01?['south',cx-p.x]:Math.abs(p.x-(cx-w/2+.2))<.01?['west',p.z-cz]:Math.abs(p.x-(cx+w/2-.2))<.01?['east',cz-p.z]:['table',0]};
  const hung=r.frames.filter(f=>!f.flat&&!f.annex).map(f=>{const [wall,a]=along(f),m=f.moulding.scale;return {key:f.key,wall,a0:a-m.x/2,a1:a+m.x/2,y0:f.g.position.y-m.y/2,y1:f.g.position.y+m.y/2}});
  for(const f of hung){assert(walls.includes(f.wall),`${f.key} is on a wall`);
    if(f.y1<r.gallery.y)assert(f.y0>=.99&&f.y1<r.gallery.y-.5,`${f.key} keeps to the wall between the dado and the gallery`);else assert((f.y0>r.gallery.y+1.15||f.key==='ebstorf'&&f.y0>r.galleryFloor+.2)&&f.y1<9.1,`${f.key} is above the balustrade (the Ebstorf map, 3.6 m high, above the gallery’s floor) and below the cornice`);
    for(const g of hung)if(g!==f&&g.wall===f.wall&&f.a0<g.a1&&g.a0<f.a1)assert(f.y1<g.y0||g.y1<f.y0,`${f.key} and ${g.key} do not overlap`);
    if(f.wall==='north'&&f.y1<r.gallery.y)for(const p of [-7.5,-2.5,2.5,7.5])assert(f.a1<p-.25||f.a0>p+.25,`${f.key} is between the pilasters`)}
  // The Medicine Room's door at the south end of the east wall, the kit locker in the north-west corner.
  const door={z:cz+d/2-2.1};for(const f of hung.filter(f=>f.wall==='east'))assert(cz-f.a1>door.z+1.4||cz-f.a0<door.z-1.4||f.y0>3.5);
  assert(cz+r.eastShelf.z+r.eastShelf.length/2<door.z-1.4,'the mapmakers’ shelf stops short of the door');
  for(const f of hung.filter(f=>f.wall==='west'))assert(cz+f.a0>cz-d/2+2.7,`${f.key} is clear of the kit locker`);
  // The reader arrives clear, and can stand 1.6 m in front of every map below the gallery.
  r.interact(interactables.find(o=>o.userData.type==='map-door'));assert(r.allowed(player.pos.x,player.pos.z));
  for(const f of r.frames.filter(f=>!f.high&&!f.flat)){const p=f.g.position,yaw=f.g.rotation.y,x=p.x+Math.sin(yaw)*1.6,z=p.z+Math.cos(yaw)*1.6;assert(r.allowed(x,z),`a reader can stand before ${f.key}`)}
  for(const g of r.globes)assert(!r.allowed(cx+g.dx,cz+g.dz),'the globes are solid');
  const globe=interactables.find(o=>o.userData.type==='map-globe');assert(globe);assert.equal(r.interact(globe),true);
  for(const key of ['rule','upper','wall','book','manuscript'])assert(interactables.some(o=>o.userData.type==='map-card'&&o.userData.title&&o.userData.author&&o.userData.author.length>40),key);
});

test('the gallery can be walked: up the stair from its foot, round the ring, and down again, and not by any other way',async()=>{
  const {r,player,interactables}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  r.interact(interactables.find(o=>o.userData.type==='map-door'));
  const {cx,cz,w,d}=r.room,s=r.stair,zc=(s.z0+s.z1)/2,go=(x,z)=>{if(!r.allowed(x,z))return false;player.pos.x=x;player.pos.z=z;player.pos.y=r.floorAt(x,z);return true};
  // Walk to the foot of the stair, then up it a little at a time, as game.js moves a reader.
  assert(go(s.x0-.8,zc),'the foot of the stair is clear');
  for(let x=s.x0-.8;x<s.x1+.9;x+=.08)assert(go(x,zc),`the stair can be climbed at x ${x.toFixed(2)}`);
  assert(Math.abs(player.pos.y-r.galleryFloor)<1e-9,'at the top, the gallery’s floor');
  // Along the east gallery to the north wall, then west along it to the lands' shelf: the ring is walkable.
  for(let z=player.pos.z;z>cz-d/2+1.2;z-=.1)assert(go(player.pos.x,z),`the east gallery at z ${z.toFixed(2)}`);
  for(let x=player.pos.x;x>cx-w/2+1.3;x-=.1)assert(go(x,player.pos.z),`the north gallery at x ${x.toFixed(2)}`);
  for(let z=player.pos.z;z<cz;z+=.1)assert(go(player.pos.x,z),`the west gallery at z ${z.toFixed(2)}`);
  assert.equal(player.pos.y,r.galleryFloor);
  assert(!r.allowed(player.pos.x+1.2,player.pos.z),'nobody steps off the gallery into the hall');
  assert(r.books.some(b=>b.userData.shelf==='lands'&&b.position.y>r.galleryFloor),'the lands not on any map are up here');
  // The maps of no particular size are at eye level up here (the eye is 1.72 m above the floor).
  for(const f of r.frames.filter(f=>f.high))assert(Math.abs(f.g.position.y-(r.galleryFloor+1.72))<1.2,`${f.key} is at a gallery reader’s eye level`);
  // Back down, the same way.
  for(let z=player.pos.z;z>cz-d/2+1.2;z-=.1)go(player.pos.x,z);for(let x=player.pos.x;x<cx+w/2-1.3;x+=.1)go(x,player.pos.z);
  for(let z=player.pos.z;z<zc;z+=.1)assert(go(player.pos.x,z));for(let x=player.pos.x;x>s.x0-.8;x-=.08)assert(go(x,zc),`down at x ${x.toFixed(2)}`);
  assert.equal(player.pos.y,0);
  // From the floor: under the gallery is the hall's floor, and the stair cannot be climbed from its side or its top.
  assert(go(cx+w/2-1.2,cz-4)&&player.pos.y===0,'under the east gallery is the hall');
  player.pos.set(cx+w/2-1.2,0,s.z0-.6);assert(!r.allowed(s.x1-.3,zc),'not onto the top of the stair from the floor');
  player.pos.set((s.x0+s.x1)/2,0,s.z0-.7);assert(!r.allowed((s.x0+s.x1)/2,s.z0+.2),'not onto the stair from its side');
  // The Medicine Room's door, under the stair's landing, is still reached from the floor.
  player.pos.set(cx+w/2-1.1,0,cz+d/2-2.1);assert(r.allowed(cx+w/2-1.1,cz+d/2-2.1)&&r.floorAt(cx+w/2-1.1,cz+d/2-2.1)===0);
});

test('for teaching: five projections that stretch as they should, how maps were made, and maps from elsewhere',async()=>{
  const {r,player,interactables,notices}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  const P=key=>r.projections.find(p=>p.key===key),rad=Math.PI/180;
  assert.equal(r.projections.map(p=>p.key).join(),'equirectangular,mercator,gall-peters,mollweide,azimuthal');
  for(const p of r.projections)assert.equal(p.card.split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚ“])/).length,3,`${p.key}: three sentences`);
  // Mercator: at 60° a small square is twice as wide as at the equator, and keeps its shape (as tall as it is wide).
  {const m=P('mercator'),e=.01,cell=lat=>{const [x0,y0]=m.at(0,lat),[x1]=m.at(e,lat),[,y1]=m.at(0,lat+e);return [x1-x0,y1-y0]};
    const [w0,h0]=cell(0),[w60,h60]=cell(60);assert(Math.abs((w60/h60)/(w0/h0)-Math.cos(60*rad))<.01,'conformal: the cell keeps the globe’s shape');assert(Math.abs(h60/h0-2)<.01,'twice as tall at 60°, and so twice as large across on the globe’s scale')}
  // Gall–Peters and Mollweide keep areas: a cell of a degree at 60° has half the area of one at the equator, as on the globe.
  for(const key of ['gall-peters','mollweide','equirectangular']){const p=P(key),e=.5,area=lat=>{const [x0,y0]=p.at(0,lat),[x1]=p.at(e,lat),[,y1]=p.at(0,lat+e);return Math.abs((x1-x0)*(y1-y0))};
    const ratio=area(60)/area(0);if(key==='equirectangular')assert(Math.abs(ratio-1)<.02,'the plate carrée gives every cell the same area');else assert(Math.abs(ratio-Math.cos(60.25*rad)/Math.cos(.25*rad))<.02,`${key} is equal-area`)}
  // The azimuthal: the equator is half way out, and distance from the pole is even.
  {const a=P('azimuthal'),[x,y]=a.at(37,0);assert(Math.abs(Math.hypot(x,y)-.5)<1e-9);assert(Math.abs(Math.hypot(...a.at(0,45))-.25)<1e-9)}
  // The lectern turns through all five and back.
  const lectern=interactables.find(o=>o.userData.type==='map-projection');assert(lectern,'the lectern');const seen=new Set([r.projection.key]);
  for(let i=0;i<5;i++){assert.equal(r.interact(lectern),true);seen.add(r.projection.key);assert.match(notices.at(-1),new RegExp(r.projection.name))}
  assert.equal(seen.size,5);assert.equal(r.projection.key,'equirectangular');
  // The case and the plane table: every instrument and way of copying has its card.
  for(const key of ['Gunter’s chain','The compass and the log line','The mariner’s astrolabe','The theodolite','Drawn by hand','The woodcut','Copper engraving','Lithography','The plane table','The waywiser','How maps were made','Maps from elsewhere','The shape of the world'])
    assert(interactables.some(o=>o.userData.title===key&&o.userData.author.split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚ“])/).length===3),key);
  // The maps from elsewhere lie on their own table, can be looked at, and say they are not to scale.
  for(const [key] of r.elsewhere){const f=r.frames.find(f=>f.key===key);assert(f&&f.flat&&!f.real,key);assert.match(r.plateText(key),/not to scale/);
    assert(interactables.some(o=>o.userData.type==='map-view'&&o.userData.key===key),key)}
  // Everything stands clear of the way in, the globes, the map table, the stair, the shelves and the Medicine Room's door,
  // and a reader can stand in front of each.
  r.interact(interactables.find(o=>o.userData.type==='map-door'));const {cx,cz,d}=r.room;
  const {lectern:L,made:M,other:O,plane:Q}=r.teaching;
  for(const [x,z] of [[L.x,L.z],[M.x,M.z],[O.x,O.z],[Q.x,Q.z]])assert(!r.allowed(x,z),'solid');
  for(const [x,z] of [[L.x,L.z+1.1],[M.x,M.z+1.1],[O.x,O.z+1.4],[Q.x,Q.z+1.2],[O.x-1,O.z+1.4],[O.x+1,O.z+1.4]])assert(r.allowed(x,z),`a reader can stand at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  for(let z=cz+d/2-1.4;z>cz-5.5;z-=.2)assert(r.allowed(cx,z)||Math.abs(z-(cz+3.2))<2.1,`the way in up the middle is clear at ${z.toFixed(1)}`);
  for(let z=cz+d/2-1.5;z>cz+1;z-=.2){assert(r.allowed(cx+w2(r),z),`the way to the Medicine Room’s door is clear at ${z.toFixed(1)}`)}
  function w2(r){return r.room.w/2-1.6}
  assert.equal(r.teaching.lectern.z<r.stair.z0-1.5,true,'the lectern stands clear of the stair');
});

test('the Drawing Office: through the arch in the south wall, maps of things and the survey of Ireland, walkable and solid where it should be',async()=>{
  const {r,player,interactables}=room();player.pos.set(r.door.x,0,r.door.z+3);r.update(1);await flush();
  r.interact(interactables.find(o=>o.userData.type==='map-door'));
  const {cx,cz,d}=r.room,a=r.annex,arch=r.arch,ax=(arch.x0+arch.x1)/2,go=(x,z)=>{if(!r.allowed(x,z))return false;player.pos.x=x;player.pos.z=z;player.pos.y=r.floorAt(x,z);return true};
  // The arch is between the door's pilaster and the foot of the stair, under the south gallery, and the office is south of the hall.
  assert(arch.x0>cx+1.95&&arch.x1<r.stair.x0,'clear of the pilaster and the stair');assert(arch.h<r.gallery.y-.5);
  assert.equal(a.z0,cz+d/2);assert(a.x0>=cx-13&&a.x1<=cx+13);
  // Walk from the door to the arch and through it, and on to the far wall.
  assert(go(ax,cz+d/2-1.4));for(let z=cz+d/2-1.4;z<a.cz;z+=.1)assert(go(ax,z),`through the arch at z ${z.toFixed(2)}`);
  for(let x=ax;x>ax-2.4;x-=.1)assert(go(x,player.pos.z));for(let z=player.pos.z;z<a.z1-1.2;z+=.1)assert(go(player.pos.x,z),`round the trestle to the south wall at z ${z.toFixed(2)}`);
  assert(r.contains(player.pos.x,player.pos.z)&&player.pos.y===0);
  // Not through the wall beside the arch, from either side.
  player.pos.set(arch.x0-.9,0,a.z0+1);assert(!r.allowed(arch.x0-.9,a.z0-.3));player.pos.set(arch.x0-.9,0,a.z0-1);assert(!r.allowed(arch.x0-.9,a.z0+.3));
  for(const [x,z] of [[a.x0+.2,a.cz],[a.x1-.2,a.cz],[a.cx,a.z1-.2]])assert(!r.allowed(x,z),'the office’s walls are solid');
  // Every map in it is on its walls, within it, and a reader can stand before each; Minard's at its real size.
  const frames=r.frames.filter(f=>f.annex);assert.equal(frames.length,r.annexHang.length);
  for(const f of frames){const p=f.g.position;assert(p.x>a.x0&&p.x<a.x1&&p.z>a.z0&&p.z<a.z1&&p.y>1&&p.y+f.face.scale.y/2<a.h-.5,f.key);
    const x=p.x+Math.sin(f.g.rotation.y)*1.6,z=p.z+Math.cos(f.g.rotation.y)*1.6;player.pos.set(x,0,z);assert(r.allowed(x,z),`a reader can stand before ${f.key}`)}
  for(const wall of ['west','east']){const on=r.annexHang.filter(e=>e[1]===wall).map(e=>{const f=frames.find(f=>f.key===e[0]);return [e[2]-f.moulding.scale.x/2,e[2]+f.moulding.scale.x/2]});
    on.forEach(([a0,a1],i)=>{assert(a0>-a.d/2+.4&&a1<a.d/2-.4);if(i)assert(a0>on[i-1][1]+.3,'the maps hang apart')})}
  const minard=frames.find(f=>f.key==='minard-1869');assert(minard.real&&Math.abs(minard.maxW-.62)<1e-6&&Math.abs(minard.maxH-.3)<1e-6);
  assert(r.annexHang.filter(e=>e[1]==='west').every(e=>/^(petty|os-|hull)/.test(e[0])),'the survey of Ireland on the west');
  // The plan chest moved in from the hall; the furniture is solid; the shelf and its books; the cards.
  for(const t of r.office.tables)assert(!r.allowed(a.cx+t.dx,a.cz+t.dz));assert(!r.allowed(a.cx+r.office.bars.dx,a.cz+r.office.bars.dz));assert(!r.allowed(a.cx+r.office.chest.dx,a.z0+.8));
  assert(r.allowed(a.cx,a.cz+r.office.base.dz),'the base line is in the floor, walked over');
  const survey=r.books.filter(b=>b.userData.shelf==='survey');assert(survey.length>=6);for(const b of survey)assert(b.position.z>a.z0&&b.position.z<a.z1);
  for(const key of ['office','survey','things','base','bars','namebook','drawing','colouring','teachers'])
    assert.equal(r.cards[key][1].split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚ“])/).length,3,`${key}: three sentences`);
  const link=interactables.find(o=>o.userData.type==='map-link');assert.equal(link.userData.url,'https://libraryafterdark.space/map-room/');
  assert.match(game,/'drawing-office':'map-room'/);assert.match(game,/survey:arrivalIds\('map-survey'\)/);assert.match(game,/openLink:card=>openLinkCard\(card\)/);
});

test('places marked on maps in the viewer are on the picture, named and explained',()=>{
  const {r}=room();assert(Object.keys(r.marks).length>=5);
  for(const [key,marks] of Object.entries(r.marks)){assert(r.maps[key],key);assert(marks.length>=3,key);
    for(const [fx,fy,name,note] of marks){assert(fx>0&&fx<1&&fy>0&&fy<1,`${key}: ${name} is on the picture`);assert(name.length>2);assert.match(note,/^[A-Z].*[.]$/,`${key}: ${name}`)}}
  assert.match(source,/data-act','mark'|dataset\.act='mark'/);assert.match(source,/function goMark\(/);assert.match(source,/map:q\.get\('map'\)/,'a link can open a map');
});

test('a globe given a turn is heard: a rumble, a creak and the bearing ticking slower as it stops',()=>{
  const started=[],param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  const node=kind=>({kind,frequency:param(),gain:param(),Q:param(),type:'',buffer:null,connect(n){return n},start(at){started.push([kind,at])},stop(){}});
  const ctx={currentTime:10,sampleRate:8000,resume(){},createBuffer:(c,len)=>({getChannelData:()=>new Float32Array(len)}),
    createBufferSource:()=>node('noise'),createBiquadFilter:()=>node('filter'),createGain:()=>node('gain'),createOscillator:()=>node('tone')};
  const {r,player,interactables}=room({audio:()=>({ctx,master:node('master')})});
  player.pos.set(r.door.x,0,r.door.z+3);r.update(1);r.interact(interactables.find(o=>o.userData.type==='map-door'));
  for(const kind of ['terrestrial','celestial']){started.length=0;
    assert.equal(r.interact(interactables.find(o=>o.userData.type==='map-globe'&&o.userData.globe===kind)),true);
    assert(started.some(s=>s[0]==='noise'),'the rumble');const ticks=started.filter(s=>s[0]==='tone').map(s=>s[1]);
    assert(ticks.length>6,'a creak and the ticks');const gaps=ticks.slice(2).map((t,i)=>t-ticks[i+1]);
    assert(gaps.every((g,i)=>i===0||g>=gaps[i-1]-1e-9),'the ticks slow down');assert(Math.max(...ticks)-10<4.6)}
  // Without sound it turns quietly.
  const quiet=room();quiet.player.pos.set(quiet.r.door.x,0,quiet.r.door.z+3);quiet.r.update(1);quiet.r.interact(quiet.interactables.find(o=>o.userData.type==='map-door'));
  assert.equal(quiet.r.interact(quiet.interactables.find(o=>o.userData.type==='map-globe')),true);
  assert.match(game,/createMapRoom\?\.\([\s\S]{0,900}audio:\(\)=>/,'game.js hands the room its audio');
});

test('maps looked at closely have deep squares, all present, the shape of the copy they sharpen',()=>{
  const script=fs.readFileSync('scripts/fetch-maps.mjs','utf8'),wanted=[...script.matchAll(/key: '([a-z0-9-]+)'[^\n]*deep: (\d+)/g)].map(m=>[m[1],Number(m[2])]);
  assert(wanted.length>=20&&wanted.some(([k])=>k==='peutinger'),'the Peutinger Table and the great maps are wanted deep');
  assert.match(script,/key: 'peutinger'[^\n]*crop: \[/,'the Peutinger squares are cropped as its copy was');
  const manifest=JSON.parse(fs.readFileSync('assets/maps/maps.json','utf8'));let made=0;
  for(const [key] of wanted){const d=manifest[key]?.deep;if(!d?.w)continue;made++;const info=manifest[key];
    assert(Math.abs((d.w/d.h)/(info.width/info.height)-1)<.013,`${key}'s squares are the shape of its copy`);
    for(let r=0;r*d.tile<d.h;r++)for(let c=0;c*d.tile<d.w;c++)assert(fs.existsSync(`assets/maps/deep/${key}/${c}-${r}.jpg`),`${key} ${c}-${r}`)}
  // The viewer fetches only the squares on the screen, and only past the copy's own pixels.
  assert.match(source,/function deepTiles\(\)/);assert.match(source,/scale\*dpr<=1\.1/);assert.match(source,/deep\/\$\{deepKey\}\/\$\{id\}\.jpg/);
  console.log(`deep maps made: ${made} of ${wanted.length}`);
});

test('the Map Room is signposted from the Grand Hall: a real-size map on its west wall, a lit sidelight, a ceiling sign, a fallen book, a cover line and the globe heard through the door',async()=>{
  const {r,interactables,viewed}=room();const hall=r.hallMap,at=r.hallMapAt,[w,h]=r.sizes.waldseemuller.map(n=>n/100);
  // On the hall's west wall (x −18.72), facing into the hall, south of the west wing's door (z ±3.72 and its casing),
  // above the card catalogue (z 7.3), and below the gallery-free height of the wall.
  assert(Math.abs(at.x+18.7)<.1&&hall.g.rotation.y===Math.PI/2);assert(at.z-w/2-.1>4.4&&at.z+w/2+.1<8.6,'between the wing door and the gramophone');
  assert(at.y-h/2-.1>1.6,'clear of the card catalogue below');assert(hall.plaque.position.y>h/2&&at.y+hall.plaque.position.y-.11>2.3,'its plate hangs over the map, clear of the catalogue’s sign (top about 2.2 m)');assert.equal(hall.face.geometry.constructor.name,'G');
  assert(interactables.includes(hall.face),'it can be looked at');assert.match(hall.data.author,/real size/);assert.match(hall.data.author,new RegExp(`${Object.keys(r.maps).length-1} more`));assert.match(hall.data.author,/west wing/);
  assert(!r.built,'hanging it builds nothing of the room');const opened=[];r.viewer.open=key=>opened.push(key);assert(r.interact(hall.face));await flush();await flush();assert.deepEqual(opened,['waldseemuller']);assert(viewed.some(([n,p])=>n==='Map Viewed'&&p.from==='grand-hall'));
  assert(r.sidelight.x<-1.2,'the sidelight is beside the door, not on it');
  const ceiling=fs.readFileSync('hall-ceiling.js','utf8');assert.match(ceiling,/\['map-room',-17\.8,0,'map'/);
  assert.match(game,/\[120,'Its map lies on a table in the Map Room/);assert.match(html,/'A hall of old maps, the great ones at their real size\.'/);
  const ambience=fs.readFileSync('room-ambience.js','utf8');assert.match(ambience,/globe:\(\)=>buffer\(/);assert.match(ambience,/'map-room':\{[^}]*\['globe',/);
});
