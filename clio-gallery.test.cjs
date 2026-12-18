// Clio's gallery (clio-gallery.js): built for real with a stand-in for Three.js. The cat flap is hung in the Grand Hall
// at startup and kept; the room fills its shelf from the catalogue, every photograph it hangs is in the repository, the
// frame turned to the wall gives her washing and Alice, and Alice's words about Dinah are read against texts/pg11.txt.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('clio-gallery.js','utf8');
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),exploration=fs.readFileSync('exploration.js','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');
const squash=s=>s.replace(/\s+/g,' ');

class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V(this.x,this.y,this.z)}copy(v){return this.set(v.x,v.y,v.z)}}
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
function thing(){
  let self;const scale=Object.assign(function(){return self},{x:1,y:1,z:1,set(){return scale}});
  const t={children:[],parent:null,visible:true,position:new V(),scale,userData:{},rotation:{x:0,y:0,z:0,set(){return this}},quaternion:{clone:()=>({})},
    add(...c){for(const x of c){x.parent=self;t.children.push(x)}return self},removeFromParent(){if(t.parent)t.parent.children.splice(t.parent.children.indexOf(self),1);t.parent=null},
    traverse(fn){fn(self);for(const c of t.children)c.traverse?.(fn)}};
  return self=new Proxy(t,{get:(o,k)=>k in o?o[k]:typeof k==='symbol'?undefined:any,set:(o,k,v)=>{o[k]=v;return true}});
}
const THREE=new Proxy({},{get:(o,k)=>k==='Vector3'?V:function(){return thing()}});
const listed=room=>arrivals.filter(e=>e[4]===room).map((e,i)=>e[0]??90000+i);
function gallery({stored=[],search=''}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,setTimeout:fn=>fn()};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],cards=[],pictures=[],opened=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[];
  const g=context.window.createClioGallery({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},
    move:(x,z)=>player.pos.set(x,0,z),bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    showPicture:p=>pictures.push(p),showCard:c=>cards.push(c),openBook:(id,passage)=>opened.push([id,passage]),
    arrivals:{'clio-cats':listed('clio-cats')},analytics:{track:(e,p)=>tracked.push([e,p])},storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search});
  return {g,player,interactables,notices,seats,cards,pictures,opened,store,tracked};
}

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.includes('clio-gallery.js')&&order.indexOf('clio-gallery.js')<order.indexOf('game.js'));
  for(const term of ['clioGallery.floorAt','clioGallery.allowed','clioGallery.interact','clioGallery.update',"if(clioGallery?.contains(x,z))return 'clio-gallery'","'clio-gallery':clioGallery&&(()=>clioGallery.enter())","['clio-gallery','Clio’s gallery']","arrivalIds('clio-cats')"])
    assert.ok(game.includes(term),term);
  assert.ok(ambience.includes("'clio-gallery':{beds:"),'it has an ambience');
  assert.ok(exploration.includes("'clio-gallery':["),'the despatch tube has a hint for it');
});

test('the cat flap is in the hall’s west wall between her basket and the fireside armchair, and stays when the room is freed',()=>{
  const {g,player,interactables}=gallery();
  assert.ok(Math.abs(g.flap.x-(-18.72))<.05,'in the west wall');assert.ok(g.flap.z<-21.25-.3&&g.flap.z>-23.93+.5,'between the basket and the armchair');
  const flap=()=>interactables.filter(o=>o.userData.type==='cliogallery-flap');assert.ok(flap().length>0,'hung at startup');
  g.interact(flap()[0]);assert.ok(g.built&&g.contains(player.pos.x,player.pos.z));assert.ok(g.allowed(player.pos.x,player.pos.z),'standing where it is allowed');
  const out=interactables.find(o=>o.userData.type==='cliogallery-exit');assert.ok(out,'the way out is a cat flap too');assert.match(out.userData.title,/cat flap/);
  g.interact(out);assert.ok(!g.contains(player.pos.x,player.pos.z),'out through the flap');assert.ok(Math.hypot(player.pos.x-g.flap.x,player.pos.z-g.flap.z)<2,'beside the hall’s flap');
  player.pos.set(0,0,0);g.update(1);g.update(40);assert.equal(g.built,false,'freed after the reader leaves');
  assert.ok(flap().length>0,'the flap still answers');
});

test('every photograph is in the repository, each with its own caption, and the shelf and the armchair are filled',()=>{
  const {g,interactables,seats,pictures}=gallery();g.enter();
  for(const p of [...g.photos,g.hidden]){for(const f of [`assets/pictures/clio-${p.key}.jpg`,`assets/pictures/clio-${p.key}-wall.jpg`])assert.ok(fs.existsSync(f),f);assert.ok(p.text.length>40,p.key)}
  assert.equal(new Set(g.photos.map(p=>p.key)).size,g.photos.length);assert.ok(g.photos.length>=18);
  const photo=interactables.find(o=>o.userData.type==='cliogallery-photo');g.interact(photo);assert.match(pictures[0].src,/assets\/pictures\/clio-/);
  assert.ok(g.books.length>=g.own.length,'the library’s own cat books stand on the shelf');
  assert.ok(listed('clio-cats').length>=8,'the shelf of cat books');
  for(const e of arrivals.filter(e=>e[4]==='clio-cats'))assert.ok(e[5].split(/[.!?](\s|$)/).filter(s=>s.trim().length>3).length>=3,e[1]);
  assert.equal(seats.length,1);assert.ok(seats[0].bookIds.length>0);
});

test('no photograph hangs over another on the same wall',()=>{
  const {g}=gallery();const all=[...g.photos,g.hidden];
  for(const a of all)for(const b of all){if(a===b||a.wall!==b.wall)continue;const ha=a.w*a.r/2+.07,hb=b.w*b.r/2+.07;
    const apart=Math.abs(a.at-b.at)>a.w/2+b.w/2+.1||Math.abs(a.y-b.y)>ha+hb;assert.ok(apart,`${a.key} and ${b.key}`)}
});

test('the frame turned to the wall gives her washing and Alice on Dinah, found for good',()=>{
  const text=squash(fs.readFileSync('texts/pg11.txt','utf8'));
  const {g,interactables,cards,opened,store,tracked}=gallery();g.enter();
  assert.ok(text.includes(g.alice),'Alice’s words about Dinah are in the book');
  const back=interactables.find(o=>o.userData.type==='cliogallery-turned');assert.ok(back,'the turned frame');
  g.interact(back);assert.equal(store.get('athenaeum-clio-yawn'),'1');assert.equal(cards.length,1);assert.ok(cards[0].text.includes(g.alice));
  cards[0].go();assert.equal(opened[0][0],11);assert.ok(text.replace(/[^A-Za-z]/g,'').includes(opened[0][1].replace(/[^A-Za-z]/g,'')),'opens at a passage in the book');
  assert.equal(JSON.stringify(tracked.at(-1)),JSON.stringify(['Secret Found',{secret:'clio-yawn'}]));
  const again=gallery({stored:['athenaeum-clio-yawn']});again.g.enter();assert.ok(!again.interactables.some(o=>o.userData.type==='cliogallery-turned'),'found for good');
  const asked=gallery({search:'?yawn'});asked.g.enter();assert.ok(asked.g.found);
  const washing=gallery({search:'?washing'});washing.g.enter();assert.ok(washing.g.found);
  assert.ok(!g.photos.some(p=>p.key===g.hidden.key)&&g.photos.some(p=>p.key==='yawn'),'the yawn hangs and the washing is hidden');
});

test('Clio herself is found asleep in her gallery, under her portrait, one time in four',()=>{
  const src=require('fs').readFileSync(require('path').join(__dirname,'game.js'),'utf8');
  assert.match(src,/zone==='clio-gallery'&&clioGallery\?\.built/,'a spot in the gallery');assert.match(src,/chance:\.25,line:'Clio is asleep under her own portrait/,'one time in four');
  assert.match(src,/clioGallery\?\.contains\(player\.pos\.x,player\.pos\.z\)\?'clio-gallery'/,'the gallery is one of her haunts');
});

test('her private room has a little door with a pussycat on it, under the photographs, and nobody goes in',()=>{
  const {g,interactables,notices,player}=gallery();g.enter();
  const door=interactables.filter(o=>o.userData.type==='cliogallery-private');assert.ok(door.length>=3,'the leaf, the pussycat plate and the PRIVATE card');
  assert.equal(door[0].userData.action,'KNOCK');assert.match(door[0].userData.author,/private/i);assert.match(source,/pussycat/i);
  // Below every photograph on the east wall, and clear of the case (cz to cz+1.5) and the tower in the north-east corner.
  const p=g.private,top=p.h+.1;for(const ph of [...g.photos,g.hidden].filter(x=>x.wall==='east'))if(Math.abs(ph.at-p.at)<ph.w/2+p.w/2)assert.ok(ph.y-ph.w*ph.r/2>top,ph.key);
  const z=g.room.cz-p.at;assert.ok(z-p.w/2>g.room.cz+1.6&&z+p.w/2<g.room.cz+g.room.d/2-.2,'between the case and the south-east corner');
  const before=player.pos.clone(),already=notices.length;for(const d of door)g.interact(d);assert.equal(notices.length-already,door.length);assert.ok(notices.slice(already).every(n=>/private|somewhere else/i.test(n)));
  assert.deepEqual([player.pos.x,player.pos.z],[before.x,before.z],'knocking takes nobody in');
  assert.ok(!g.allowed(g.room.cx+g.room.w/2+.3,z),'the wall behind it is solid');
});

test('Clio wears a Christmas hat in the season, on her head',()=>{
  assert.match(game,/christmasSeason\?\.inSeason\?\.\(new Date\(\)\)\|\|new URLSearchParams\(location\.search\)\.has\('christmas'\)/);
  assert.match(game,/hat\.name='clio-hat'[^]*?head\.add\(hat\)/);
  assert.match(game,/const catParts=\[body,head,bib,\.\.\.catHat\]/,'petting the hat pets her');
});
