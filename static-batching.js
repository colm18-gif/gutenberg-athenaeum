(()=>{
'use strict';

// Static batching. The library is built from thousands of small boxes, rails, brackets and trims
// that share a handful of materials (wood, brass, stone), and each one used to cost a draw call.
// Once a piece has stayed still for a couple of seconds it is merged with its neighbours of the
// same material into a single mesh. The original stays where it was, hidden from the camera; if
// any code later moves, hides, re-parents or restyles it, it is handed straight back (within the
// same frame) and its batch is rebuilt without it, so animated or scripted pieces keep working.
// Pieces with a draw order (a door leaf drawn after the painted passage behind it, renderOrder 1002) are batched
// only with pieces of the same order, and the batch keeps it, so what is drawn before or after what never changes.
// Originals are hidden by giving them an empty culling sphere rather than by changing layers or
// visibility, so collision and picking rays (which use the geometry itself) still find them.
window.createStaticBatcher=function({THREE,scene,exclusions=()=>[],cell=14,wideCell=20,shared=()=>false,unseen=()=>null,scanEvery=2,changeStamp=null}){
  const MERGEABLE=new Set(['MeshStandardMaterial','MeshPhysicalMaterial','MeshBasicMaterial','MeshLambertMaterial','MeshPhongMaterial']);
  const ALLOWED_ATTRIBUTES=new Set(['position','normal','uv','uv1','uv2','color']);
  const defaultBeforeRender=THREE.Object3D.prototype.onBeforeRender;
  const members=new Map();        // hidden original -> {batch,state}
  const sightings=new Map();      // candidate -> state when first seen unchanged
  const released=new WeakSet();   // pieces that moved after batching: never batched again
  const batches=new Map();        // key -> batch
  const dirty=new Set();
  const urgent=new Set();        // batches that lost a piece and must be rebuilt this frame
  let nextScan=performance.now()+500,enabled=true,lastStamp=null,scansLeft=3;
  // Neighbours in different groups (25 December 2026). The Grand Hall is furnished from hundreds of small groups, and a brass knob in one
  // was never merged with a brass knob in the next. A piece whose groups all stand still is now merged with every piece of its
  // material within `wideCell`, under the room's own root (or the scene, for tops that `shared` says stand in the hall for good). Its
  // groups are watched as it is; when one moves, is hidden or is taken away, all that hangs from it is handed back in the
  // same frame, and from then on is merged only within its own group, as before.
  const ancestors=new Map();      // watched group -> {state, meshes}
  const restless=new WeakSet();   // groups that have moved
  // An interactive piece may be merged too (rays still find the original), unless it says that it moves or is a book.
  const KEPT=['book','performanceDynamic','turns','noDetailCull','noBatch','home','booksFace'];
  const settled=data=>typeof data.type==='string'&&data.type!=='book'&&!KEPT.some(key=>data[key]!==undefined);
  const groupState=g=>{const p=g.position,q=g.quaternion,k=g.scale;return [p.x,p.y,p.z,q.x,q.y,q.z,q.w,k.x,k.y,k.z,g.visible,g.parent,g.renderOrder]};
  function groupStill(g,s){const p=g.position,q=g.quaternion,k=g.scale;return p.x===s[0]&&p.y===s[1]&&p.z===s[2]&&q.x===s[3]&&q.y===s[4]&&q.z===s[5]&&q.w===s[6]&&k.x===s[7]&&k.y===s[8]&&k.z===s[9]&&g.visible===s[10]&&g.parent===s[11]&&g.renderOrder===s[12]}
  // The groups a piece hangs from, up to where its batch would stand; null when it must stay within its own group.
  function standing(mesh){
    const chain=[];let top=mesh.parent;if(top===scene)return {root:scene,chain};
    for(let g=top;g!==scene;g=g.parent){if(!g)return null;chain.push(g);top=g}
    const root=shared(top)?scene:top;if(root!==scene)chain.pop();
    for(const g of chain)if(restless.has(g)||g.isCamera||!g.visible||!g.matrixAutoUpdate||g.scale.x*g.scale.y*g.scale.z<=0||g.renderOrder||g.userData.performanceDynamic||g.userData.turns)return null;
    return {root,chain}}
  function watch(mesh,chain){for(const g of chain){let w=ancestors.get(g);if(!w)ancestors.set(g,w={state:groupState(g),meshes:new Set()});w.meshes.add(mesh)}}
  function unwatch(mesh,record){if(record?.chain)for(const g of record.chain){const w=ancestors.get(g);if(w){w.meshes.delete(mesh);if(!w.meshes.size)ancestors.delete(g)}}}
  function forget(mesh){const record=members.get(mesh);unwatch(mesh,record);return members.delete(mesh)}
  const inverse=new THREE.Matrix4(),relative=new THREE.Matrix4(),spot=new THREE.Vector3();
  const matrix=new THREE.Matrix3(),vector=new THREE.Vector3(),hiddenSphere=new THREE.Sphere(new THREE.Vector3(0,-1e9,0),0);
  const cullSphere=new THREE.Sphere(new THREE.Vector3(0,-2e9,0),0); // a small thing too far away to see (`updateDetail`)
  // A hidden original's local matrix is not recomposed every frame (about two thousand of them): `unchanged` watches
  // its position, rotation and scale, not its matrix, so a moved piece is still caught and handed back, recomposed.
  function hide(mesh){mesh.boundingSphere=hiddenSphere;mesh.updateMatrix();mesh.matrixAutoUpdate=false}
  function show(mesh){delete mesh.boundingSphere;if(!mesh.matrixAutoUpdate){mesh.matrixAutoUpdate=true;mesh.updateMatrix()}}

  function state(mesh){const p=mesh.position,q=mesh.quaternion,s=mesh.scale;return [p.x,p.y,p.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z,mesh.visible,mesh.parent,mesh.material,mesh.geometry,mesh.geometry?.attributes.position?.version,mesh.renderOrder,mesh.castShadow,mesh.receiveShadow]}
  function sameState(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
  // The per-frame check compares in place, so watching thousands of pieces allocates nothing.
  function unchanged(mesh,s){const p=mesh.position,q=mesh.quaternion,k=mesh.scale;return p.x===s[0]&&p.y===s[1]&&p.z===s[2]&&q.x===s[3]&&q.y===s[4]&&q.z===s[5]&&q.w===s[6]&&k.x===s[7]&&k.y===s[8]&&k.z===s[9]&&mesh.visible===s[10]&&mesh.parent===s[11]&&mesh.material===s[12]&&mesh.geometry===s[13]&&mesh.geometry?.attributes.position?.version===s[14]&&mesh.renderOrder===s[15]&&mesh.castShadow===s[16]&&mesh.receiveShadow===s[17]}
  function attributeSignature(geometry){const names=Object.keys(geometry.attributes).sort();for(const name of names)if(!ALLOWED_ATTRIBUTES.has(name))return null;if(!geometry.attributes.position||!geometry.attributes.normal||geometry.attributes.position.itemSize!==3)return null;return names.map(name=>name+geometry.attributes[name].itemSize).join('|')}
  function eligible(mesh,excluded){
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.type!=='Mesh'||!mesh.parent||mesh.parent.isCamera||mesh.children.length)return false;
    if(released.has(mesh)||!mesh.visible||mesh.layers.mask!==1||!mesh.frustumCulled||mesh.boundingSphere!==undefined&&mesh.boundingSphere!==cullSphere||!Number.isFinite(mesh.renderOrder)||mesh.onBeforeRender!==defaultBeforeRender)return false;
    if(excluded.has(mesh)?!settled(mesh.userData):Object.keys(mesh.userData).length&&!settled(mesh.userData))return false;
    const material=mesh.material;if(!material||Array.isArray(material)||!MERGEABLE.has(material.type)||material.transparent||!material.visible||material.colorWrite===false||material.depthTest===false||material.depthWrite===false||material.stencilWrite)return false;
    const geometry=mesh.geometry;if(!geometry?.isBufferGeometry||Object.keys(geometry.morphAttributes).length||geometry.drawRange.start!==0||geometry.drawRange.count!==Infinity||mesh.morphTargetInfluences)return false;
    if(mesh.scale.x*mesh.scale.y*mesh.scale.z<=0)return false;
    return !!attributeSignature(geometry);
  }
  // Where a piece is, is the middle of its shape. Its own position will not do: pieces drawn out in the library's coordinates all stand
  // at nought, and until 27 December 2026 those of rooms kilometres apart were merged into one, too large ever to be out of the picture.
  function middle(mesh,matrix){const g=mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere();spot.copy(g.boundingSphere.center);return Number.isFinite(spot.x+spot.y+spot.z)?spot.applyMatrix4(matrix):spot.setFromMatrixPosition(matrix)}
  function keyFor(mesh,place){if(place){mesh.updateWorldMatrix(true,false);middle(mesh,mesh.matrixWorld);return `w${place.root.id}:${mesh.material.id}:${mesh.renderOrder}:${attributeSignature(mesh.geometry)}:${mesh.castShadow?1:0}${mesh.receiveShadow?1:0}:${Math.floor(spot.x/wideCell)},${Math.floor(spot.z/wideCell)}`}
    mesh.updateMatrix();middle(mesh,mesh.matrix);
    return `${mesh.parent.id}:${mesh.material.id}:${mesh.renderOrder}:${attributeSignature(mesh.geometry)}:${mesh.castShadow?1:0}${mesh.receiveShadow?1:0}:${Math.floor(spot.x/cell)},${Math.floor(spot.z/cell)}`}

  function component(attribute,index,c){return c===0?attribute.getX(index):c===1?attribute.getY(index):c===2?attribute.getZ(index):attribute.getW(index)}
  function mergeGeometry(pieces,root){
    root.updateWorldMatrix(true,false);inverse.copy(root.matrixWorld).invert();
    const names=Object.keys(pieces[0].geometry.attributes);let vertexCount=0,indexCount=0;
    for(const piece of pieces){const g=piece.geometry;vertexCount+=g.attributes.position.count;indexCount+=g.index?g.index.count:g.attributes.position.count}
    const arrays={};for(const name of names)arrays[name]=new Float32Array(vertexCount*pieces[0].geometry.attributes[name].itemSize);
    const index=vertexCount>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);let vertexOffset=0,indexOffset=0;
    for(const piece of pieces){
      if(piece.parent===root){piece.updateMatrix();relative.copy(piece.matrix)}else{piece.updateWorldMatrix(true,false);relative.multiplyMatrices(inverse,piece.matrixWorld)}const g=piece.geometry,count=g.attributes.position.count;matrix.getNormalMatrix(relative);
      for(const name of names){const source=g.attributes[name],size=source.itemSize,target=arrays[name];
        for(let i=0;i<count;i++){const o=(vertexOffset+i)*size;
          if(name==='position'){vector.set(source.getX(i),source.getY(i),source.getZ(i)).applyMatrix4(relative);target[o]=vector.x;target[o+1]=vector.y;target[o+2]=vector.z}
          else if(name==='normal'){vector.set(source.getX(i),source.getY(i),source.getZ(i)).applyMatrix3(matrix).normalize();target[o]=vector.x;target[o+1]=vector.y;target[o+2]=vector.z}
          else for(let c=0;c<size;c++)target[o+c]=component(source,i,c)}}
      if(g.index)for(let i=0;i<g.index.count;i++)index[indexOffset+i]=g.index.getX(i)+vertexOffset;else for(let i=0;i<count;i++)index[indexOffset+i]=i+vertexOffset;
      vertexOffset+=count;indexOffset+=g.index?g.index.count:count;
    }
    const merged=new THREE.BufferGeometry();for(const name of names)merged.setAttribute(name,new THREE.BufferAttribute(arrays[name],pieces[0].geometry.attributes[name].itemSize));merged.setIndex(new THREE.BufferAttribute(index,1));merged.computeBoundingBox();merged.computeBoundingSphere();return merged;
  }

  function release(mesh,spare=false){const record=members.get(mesh);if(!record)return;forget(mesh);show(mesh);if(!spare)released.add(mesh);record.batch.pieces.delete(mesh);urgent.add(record.batch)}
  function rebuild(batch){
    if(batch.mesh){batch.mesh.parent?.remove(batch.mesh);batch.mesh.geometry.dispose();batch.mesh=null}
    for(const piece of batch.pieces)if(batch.wide?!piece.parent:piece.parent!==batch.parent){if(forget(piece))show(piece);batch.pieces.delete(piece)}
    const pieces=[...batch.pieces];
    if(pieces.length<2||!batch.parent.parent&&batch.parent!==scene){for(const piece of pieces){if(forget(piece))show(piece)}batch.pieces.clear();batches.delete(batch.key);return}
    for(const piece of pieces){const record=members.get(piece);if(record?.pending){record.pending=false;hide(piece)}}
    const first=pieces[0],mesh=new THREE.Mesh(mergeGeometry(pieces,batch.parent),batch.material);
    mesh.name='static-batch';mesh.renderOrder=first.renderOrder;mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.matrixAutoUpdate=false;mesh.updateMatrix();
    batch.parent.add(mesh);batch.mesh=mesh;
  }

  // Spread over frames: the scene is walked a slice at a time and batches are merged a few at a time, a few
  // milliseconds a frame, and none of it in the frame after a tap (`defer`), so a tap is answered first.
  // A piece joins its batch (`pending`) but stays drawn on its own until the batch is merged with it.
  const SLICE_MS=3;
  let scanning=null; // {queue,at,excluded,ready}
  function startScan(){const queue=[];scene.traverse(object=>{if(object.isMesh)queue.push(object)});scanning={queue,at:0,excluded:new Set(exclusions()),ready:new Map()}}
  function stepScan(until){
    const {queue,excluded,ready}=scanning;
    while(scanning.at<queue.length){
      if((scanning.at&63)===0&&performance.now()>until)return false;
      const object=queue[scanning.at++];
      if(members.has(object)||!object.parent||!eligible(object,excluded))continue;
      const current=state(object),seen=sightings.get(object),now=performance.now();
      if(!seen||!sameState(seen.state,current)){sightings.set(object,{state:current,at:now});continue}
      if(now-seen.at<scanEvery*900)continue;
      const place=standing(object),key=keyFor(object,place);if(!ready.has(key))ready.set(key,{place,pieces:[]});ready.get(key).pieces.push(object);
    }
    for(const [key,{place,pieces}] of ready){
      let batch=batches.get(key);
      if(!batch&&pieces.length<2)continue;
      if(!batch){batch={key,wide:!!place,parent:place?place.root:pieces[0].parent,material:pieces[0].material,pieces:new Set(),mesh:null};batches.set(key,batch)}
      for(const piece of pieces){if(!piece.parent||!unchanged(piece,sightings.get(piece)?.state||state(piece)))continue;let chain=null;if(batch.wide){const now=standing(piece);if(!now||now.root!==batch.parent)continue;chain=now.chain;watch(piece,chain)}sightings.delete(piece);members.set(piece,{batch,state:state(piece),pending:true,chain});batch.pieces.add(piece)}
      dirty.add(batch);
    }
    // Forget candidates that have left the scene.
    for(const object of sightings.keys())if(!object.parent)sightings.delete(object);
    scanning=null;return true;
  }

  function update(dt,defer=false){
    if(!enabled)return;
    for(const [group,watched] of ancestors)if(!groupStill(group,watched.state)){restless.add(group);ancestors.delete(group);
      for(const mesh of [...watched.meshes]){const record=members.get(mesh);if(!record)continue;if(record.pending){forget(mesh);record.batch.pieces.delete(mesh)}else release(mesh,true)}scansLeft=Math.max(scansLeft,3)}
    for(const [mesh,record] of members){
      if(record.pending){if(!unchanged(mesh,record.state)){forget(mesh);record.batch.pieces.delete(mesh)}continue}
      if(mesh.boundingSphere!==hiddenSphere||!mesh.frustumCulled||mesh.layers.mask!==1||!unchanged(mesh,record.state))release(mesh);
    }
    // A batch that lost a moved piece is rebuilt at once, so the piece is never drawn twice.
    if(urgent.size){for(const batch of urgent){dirty.delete(batch);rebuild(batch)}urgent.clear()}
    if(defer)return;
    const until=performance.now()+SLICE_MS;
    if(scanning){if(!stepScan(until))return}
    /* Wall-clock timing: a slow device's clamped frame times would otherwise delay every scan. */else{const now=performance.now();if(now>=nextScan){nextScan=now+scanEvery*1000;
      /* Walking the whole scene every couple of seconds caused regular hitches. Scan only after something
         changes (a room is built or a zone swapped in), a few times so newly placed pieces can settle. */
      const stamp=changeStamp?changeStamp():undefined;if(stamp===undefined||stamp!==lastStamp){lastStamp=stamp;scansLeft=3}if(scansLeft>0){scansLeft--;startScan();if(!stepScan(until))return}}}
    // At least one batch a frame, then more while the slice lasts.
    for(const batch of dirty){dirty.delete(batch);rebuild(batch);if(performance.now()>until)break}
  }
  function setEnabled(on){enabled=on;if(!on){for(const mesh of members.keys())show(mesh);members.clear();ancestors.clear();for(const batch of batches.values())if(batch.mesh){batch.mesh.parent?.remove(batch.mesh);batch.mesh.geometry.dispose()}batches.clear();sightings.clear();dirty.clear();urgent.clear();scanning=null}}
  // Small things far away. From one end of the Grand Hall a fifth to a quarter of the draw calls went on
  // objects a few pixels tall at the other (a cup, a pen, a book on a far table), and a phone pays for every
  // draw call whatever its size. Each is checked a slice at a time; one whose bounding sphere is smaller than
  // `RATIO` of its distance (about six pixels tall on a laptop) is hidden from the camera the same way a
  // batched original is, and comes back a little nearer than that (`RATIO_BACK`), so nothing flickers at the
  // edge. Rays and focus use the geometry, so picking is untouched. Only lit, opaque materials with no glow:
  // a far lamp, flame or label is left alone. Other cameras (the camera obscura's, a headset's) see everything.
  const RATIO=.005,RATIO_BACK=.00625,PER_FRAME=350;
  const CULLABLE=new Set(['MeshStandardMaterial','MeshPhysicalMaterial','MeshLambertMaterial','MeshPhongMaterial']);
  const culled=new Set(),eyeWas=new THREE.Vector3(1e9,0,0),worldSphere=new THREE.Sphere();
  let detailQueue=[],detailAt=0,mainCamera=null,suspended=false;
  function cullable(o){
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.name==='static-batch'||!o.frustumCulled||!o.geometry||members.has(o)||o.userData.noDetailCull)return false;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!CULLABLE.has(m.type)||m.blending!==THREE.NormalBlending)return false;if(m.emissive&&m.emissiveIntensity>0&&m.emissive.r+m.emissive.g+m.emissive.b>.05)return false}
    return true}
  // Things behind a shut door (`unseen`, game.js) are left out the same way, whatever they are made of. An InstancedMesh keeps a sphere
  // of its own, which is put back as it was.
  const ownSphere=new Map();
  const cull=o=>{if(o.isInstancedMesh)ownSphere.set(o,o.boundingSphere===undefined?null:o.boundingSphere);o.boundingSphere=cullSphere};
  const reveal=o=>{if(o.boundingSphere!==cullSphere)return;if(ownSphere.has(o))o.boundingSphere=ownSphere.get(o);else delete o.boundingSphere};
  function uncull(o){reveal(o);ownSphere.delete(o);culled.delete(o)}
  let behind=null,hurry=false; // the first pass after a door shuts is a quicker one
  function sphereOf(o){let own=o.isInstancedMesh?(o.boundingSphere===cullSphere?ownSphere.get(o):o.boundingSphere):null;if(o.isInstancedMesh&&!own)return null;
    const g=o.geometry;if(!own){if(!g.boundingSphere)g.computeBoundingSphere();own=g.boundingSphere}return worldSphere.copy(own).applyMatrix4(o.matrixWorld)}
  function restoreDetail(){for(const o of [...culled])uncull(o)}
  function installHooks(camera){mainCamera=camera;
    scene.onBeforeRender=(renderer,s,cam)=>{if(cam===mainCamera||!culled.size)return;for(const o of culled)reveal(o);suspended=true};
    scene.onAfterRender=()=>{if(!suspended)return;suspended=false;for(const o of culled)if(o.boundingSphere===undefined||o.isInstancedMesh&&o.boundingSphere!==cullSphere)cull(o)}}
  function updateDetail(camera,eye){
    if(mainCamera!==camera)installHooks(camera);
    // A jump (a teleport, a lift, a room's way out) shows everything again at once; the next pass hides what is small.
    const door=unseen(eye);let jumped=false;
    if(door!==behind||eye.distanceToSquared(eyeWas)>9){jumped=true;if(door!==behind)hurry=true;behind=door;restoreDetail();detailAt=detailQueue.length}eyeWas.copy(eye);
    if(detailAt>=detailQueue.length){if(detailQueue.length&&!jumped)hurry=false;detailQueue=[];scene.traverseVisible(o=>{if(o.isMesh||o.isPoints)detailQueue.push(o)});detailAt=0;for(const o of [...culled])if(!o.parent||o.boundingSphere!==cullSphere)uncull(o)}
    const end=Math.min(detailQueue.length,detailAt+(hurry?PER_FRAME*4:PER_FRAME));
    for(;detailAt<end;detailAt++){const o=detailQueue[detailAt];if(!o.parent)continue;const mine=o.boundingSphere===cullSphere;if(!mine&&o.boundingSphere!==undefined&&!o.isInstancedMesh)continue;
      if(behind&&o.frustumCulled&&o.geometry&&!members.has(o)){const ball=sphereOf(o);if(ball&&Number.isFinite(ball.radius)&&behind(ball)){if(!mine){cull(o);culled.add(o)}continue}}
      if(!cullable(o)){if(mine)uncull(o);continue}
      const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();worldSphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!Number.isFinite(worldSphere.radius))continue;
      const ratio=worldSphere.radius/Math.max(.5,worldSphere.center.distanceTo(eye)-worldSphere.radius);
      if(mine){if(ratio>RATIO_BACK)uncull(o)}else if(ratio<RATIO){cull(o);culled.add(o)}}
  }
  return {update,setEnabled,release,updateDetail,restoreDetail,get stats(){let meshes=0;for(const batch of batches.values())if(batch.mesh)meshes++;return {batches:meshes,pieces:members.size,culled:culled.size}}};
};
})();
