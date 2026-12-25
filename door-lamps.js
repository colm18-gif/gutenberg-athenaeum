// Door lamps (18 December 2026, the owner's wish, after an audit of the Grand Hall found its doors small, dark and alike
// from where readers arrive): every room's door off the hall and its wings gets a threshold of its own. A warm line of
// light under the leaf and a fan of it on the boards, a brass bracket lamp either side, and over the door a painted
// medallion with the room's sign and a gilt name, large enough to read across the hall. In the wings, where the doors
// stand at the end of alleys between the shelves, the same lamps light the alley's end. Built at startup and kept.
// No lights: shades, glows and halos are drawn, and the medallions and names are one atlas each, so the static batcher
// can merge the lot.
(function(){
  'use strict';
  const H=Math.PI/2;
  // [key, x, z of the door's face, yaw (its +z faces the reader), sign or null, name, colour, options]
  // `lamps` is how far either side of the door's middle the brackets stand (0 for none), `y` the medallion's height.
  const DOORS=[
    ['austen',-18.7,12.9,H,'quill','THE AUSTEN ROOM','#4f7486',{}],
    ['daily',-18.7,-14.5,H,null,'',null,{under:false}],
    // The unfolding map (map-door.js), 6.2 m wide and 4 m high: its lamps stand clear of its sides, its name over it.
    ['map-hall',-18.7,-8.2,H,'map','THE MAP ROOM','#1f4f55',{lamps:3.42,y:5.45,under:false}],
    // The cabinet round the Long Corridor's door (corridor-entrance.js) is lit in itself, and stands where the brackets would.
    ['corridor',18.7,-24.25,-H,null,'',null,{lamps:0}],
    ['periodicals',0,30.43,Math.PI,'paper','PERIODICALS','#6a2a22',{}],
    ['boathouse',-4.5,30.43,Math.PI,'boat','THE BOATHOUSE','#1f4a63',{}],
    ['irish',-8.3,30.43,Math.PI,'harp','IRELAND & SCOTLAND','#1f5a37',{}],
    ['international',8.6,30.43,Math.PI,null,'',null,{lamps:1.78,lampY:3.35}],
    ['map-room',-21.4,-13.43,0,'compass','THE MAP ROOM','#1f4f55',{y:4.3,r:.48,alley:true}],
    ['english',-23,9.43,Math.PI,'book','THE ENGLISH ROOM','#5a1f2e',{y:4.3,r:.48,alley:true}],
    ['evening',21.8,9.43,Math.PI,'moon','THE EVENING ROOM','#35294f',{y:4.3,r:.48,lamps:0,alley:true}],
    ['office',35,-13.65,0,null,'',null,{lampY:2.6}],
    ['staff',-36.72,8.5,H,null,'',null,{lampY:2.6}],
    ['departures',36.72,7.3,-H,null,'',null,{lampY:2.6}]
  ];
  // The journal's name for the place each door opens on (game.js's placeKnown). Until the reader has been through, the
  // light under the door is warmer and brighter and breathes, and its lamps glow stronger; once they have, it settles.
  const PLACES={austen:'austen-room',daily:'daily-room',corridor:'long-corridor',periodicals:'periodicals-room',boathouse:'boathouse',
    irish:'irish-room',international:'international-wing','map-room':'map-room','map-hall':'map-room',english:'learners-room',evening:'evening-room',
    office:'librarian-office',staff:'afterdark-sorting',departures:'afterdark-departures'};
  // Colours of the leaves on the hall side, read by library-doors.js's readingRoom().
  window.LIBRARY_DOOR_COLOURS=Object.assign(window.LIBRARY_DOOR_COLOURS||{},{
    'THE AUSTEN ROOM':0x2b4350,'THE PERIODICALS ROOM':0x3d1814,'THE BOATHOUSE':0x122c40,'IRELAND & SCOTLAND':0x123821,
    'THE INTERNATIONAL WING':0x172a4b,'THE MAP ROOM':0x113034,'THE ENGLISH\nREADING ROOM':0x38141d,'THE EVENING ROOM':0x211a32,
    'THE LONG\nCORRIDOR':0x17302b
  });

  // The signs, drawn in gold on the room's colour.
  const SIGNS={
    quill(c,s){c.save();c.translate(s*.5,s*.52);c.rotate(-.6);c.beginPath();c.moveTo(0,-s*.34);c.quadraticCurveTo(s*.16,-s*.1,s*.03,s*.24);c.lineTo(0,s*.3);c.lineTo(-s*.03,s*.24);c.quadraticCurveTo(-s*.14,-s*.08,0,-s*.34);c.fill();c.restore();
      c.fillRect(s*.3,s*.7,s*.22,s*.07);c.beginPath();c.ellipse(s*.41,s*.7,s*.11,s*.05,0,Math.PI,0);c.fill()},
    paper(c,s){c.fillRect(s*.25,s*.28,s*.5,s*.46);c.save();c.fillStyle=c.back;c.fillRect(s*.29,s*.33,s*.42,s*.07);for(let i=0;i<3;i++)for(let r=0;r<6;r++)c.fillRect(s*(.29+i*.145),s*(.44+r*.045),s*.12,s*.02);c.restore()},
    boat(c,s){c.beginPath();c.moveTo(s*.24,s*.62);c.lineTo(s*.76,s*.62);c.lineTo(s*.66,s*.74);c.lineTo(s*.34,s*.74);c.closePath();c.fill();c.fillRect(s*.49,s*.22,s*.025,s*.4);
      c.beginPath();c.moveTo(s*.47,s*.24);c.lineTo(s*.47,s*.58);c.lineTo(s*.27,s*.58);c.closePath();c.fill();c.beginPath();c.moveTo(s*.53,s*.28);c.lineTo(s*.53,s*.58);c.lineTo(s*.68,s*.58);c.closePath();c.fill();
      c.lineWidth=s*.02;c.strokeStyle=c.fillStyle;for(let i=0;i<2;i++){c.beginPath();for(let x=.2;x<=.8;x+=.05)c.lineTo(s*x,s*(.79+i*.05)+Math.sin(x*40)*s*.012);c.stroke()}},
    harp(c,s){c.lineWidth=s*.04;c.strokeStyle=c.fillStyle;c.beginPath();c.moveTo(s*.34,s*.76);c.lineTo(s*.34,s*.26);c.quadraticCurveTo(s*.5,s*.18,s*.7,s*.34);c.lineTo(s*.38,s*.74);c.stroke();
      c.lineWidth=s*.012;for(let i=1;i<7;i++){const x=s*(.34+i*.045);c.beginPath();c.moveTo(x,s*(.27+i*.012));c.lineTo(x,s*(.74-i*.06));c.stroke()}c.fillRect(s*.28,s*.75,s*.18,s*.04)},
    compass(c,s){const r=s*.3;c.save();c.translate(s/2,s/2);for(let i=0;i<8;i++){c.rotate(Math.PI/4);const long=i%2;c.beginPath();c.moveTo(0,-(long?r:r*.62));c.lineTo(r*.09,0);c.lineTo(-r*.09,0);c.closePath();c.fill()}
      c.lineWidth=s*.015;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(0,0,r*.72,0,7);c.stroke();c.font=`bold ${s*.1}px Georgia`;c.textAlign='center';c.textBaseline='middle';c.fillText('N',0,-r*1.18);c.restore()},
    book(c,s){c.beginPath();c.moveTo(s*.5,s*.36);c.quadraticCurveTo(s*.36,s*.28,s*.2,s*.32);c.lineTo(s*.2,s*.7);c.quadraticCurveTo(s*.36,s*.66,s*.5,s*.74);c.quadraticCurveTo(s*.64,s*.66,s*.8,s*.7);c.lineTo(s*.8,s*.32);c.quadraticCurveTo(s*.64,s*.28,s*.5,s*.36);c.fill();
      c.save();c.strokeStyle=c.back;c.lineWidth=s*.012;c.beginPath();c.moveTo(s*.5,s*.37);c.lineTo(s*.5,s*.72);c.stroke();for(const side of [-1,1])for(let r=0;r<5;r++){c.beginPath();c.moveTo(s*(.5+side*.06),s*(.42+r*.055));c.lineTo(s*(.5+side*.25),s*(.4+r*.055));c.stroke()}c.restore()},
    map(c,s){const f=s*.14;for(let i=0;i<4;i++){const x=s*.22+i*f,d=i%2?s*.05:0,e=i%2?0:s*.05;c.globalAlpha=i%2?.78:1;c.beginPath();c.moveTo(x,s*.3+d);c.lineTo(x+f-s*.008,s*.3+e);c.lineTo(x+f-s*.008,s*.68+e);c.lineTo(x,s*.68+d);c.closePath();c.fill()}c.globalAlpha=1;
      c.save();c.strokeStyle=c.back;c.lineWidth=s*.018;c.setLineDash?.([s*.035,s*.025]);c.beginPath();c.moveTo(s*.28,s*.6);c.quadraticCurveTo(s*.4,s*.38,s*.52,s*.52);c.quadraticCurveTo(s*.6,s*.6,s*.68,s*.44);c.stroke();c.restore()},
    moon(c,s){c.beginPath();c.arc(s*.46,s*.5,s*.24,0,7);c.fill();c.save();c.fillStyle=c.back;c.beginPath();c.arc(s*.56,s*.44,s*.21,0,7);c.fill();c.restore();
      const star=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-H,d=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.fill()};star(s*.68,s*.6,s*.07);star(s*.74,s*.36,s*.045)}
  };

  window.createDoorLamps=function({THREE,MAT,scene,canvasTexture}){
    const signed=DOORS.filter(d=>d[4]),cells=8,cell=256;
    // One atlas of medallions (a row of eight) and one of names, so each is a single material.
    const medallions=canvasTexture((c,w,h)=>{signed.forEach((d,i)=>{const s=cell,x0=i*s;c.save();c.translate(x0,0);const g=c.createRadialGradient(s/2,s*.45,s*.05,s/2,s/2,s*.5);g.addColorStop(0,shade(d[6],1.35));g.addColorStop(1,shade(d[6],.8));
      c.fillStyle=g;c.beginPath();c.arc(s/2,s/2,s*.47,0,7);c.fill();c.lineWidth=s*.04;c.strokeStyle='#c9a24f';c.beginPath();c.arc(s/2,s/2,s*.45,0,7);c.stroke();c.lineWidth=s*.012;c.strokeStyle='#e6c879';c.beginPath();c.arc(s/2,s/2,s*.4,0,7);c.stroke();
      const gold=c.createLinearGradient(0,s*.2,0,s*.8);gold.addColorStop(0,'#f7df9a');gold.addColorStop(.5,'#d3a547');gold.addColorStop(1,'#f0cf7a');c.fillStyle=gold;c.back=shade(d[6],1.1);SIGNS[d[4]](c,s);c.restore()})},cells*cell,cell);
    const names=canvasTexture((c,w,h)=>{const rh=h/cells;signed.forEach((d,i)=>{const y0=i*rh;c.fillStyle=shade(d[6],.7);c.fillRect(0,y0,w,rh);c.strokeStyle='#c9a24f';c.lineWidth=2;c.strokeRect(2,y0+2,w-4,rh-4);
      let size=rh*.64;c.font=`bold ${size}px Georgia`;while(c.measureText(d[5]).width>w*.88&&size>10){size-=1;c.font=`bold ${size}px Georgia`}c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f0d48a';c.fillText(d[5],w/2,y0+rh/2+rh*.012)})},768,cells*128);/* Ribbons of 768 by 128 (they were 1536 by 256): a quarter of the memory, still sharp at the door. */
    const glowTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.25,'rgba(255,190,110,.45)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
    const fanTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,0,0,w/2,0,h);g.addColorStop(0,'rgba(255,200,130,.9)');g.addColorStop(.5,'rgba(255,180,100,.25)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
    const add=(o,parent)=>{parent.add(o);return o};
    const glow=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55,fog:false});
    const fan=new THREE.MeshBasicMaterial({map:fanTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2});
    const line=new THREE.MeshBasicMaterial({color:0xffc983,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.95,polygonOffset:true,polygonOffsetFactor:-3});
    // The unvisited door's light: the same planes in warmer, stronger materials whose opacity breathes (shared, so one
    // number a frame moves them all).
    const lineNew=line.clone();lineNew.color.set(0xffa64d);lineNew.opacity=1;
    const fanNew=fan.clone();fanNew.opacity=.9;fanNew.color=new THREE.Color(0xffc07a);
    const glowNew=glow.clone();glowNew.opacity=.85;glow.opacity=.38;fan.opacity=.38;line.opacity=.75;
    const shadeMat=new THREE.MeshStandardMaterial({color:0xfff0d0,emissive:0xffc27a,emissiveIntensity:1.6,roughness:.4});
    const brass=MAT.brass||new THREE.MeshStandardMaterial({color:0xb08a44,metalness:.6,roughness:.4});
    const medalMat=new THREE.MeshStandardMaterial({map:medallions,emissive:0xffffff,emissiveMap:medallions,emissiveIntensity:.42,roughness:.6});
    const nameMat=new THREE.MeshStandardMaterial({map:names,emissive:0xffffff,emissiveMap:names,emissiveIntensity:.42,roughness:.6});
    const backing=new THREE.MeshStandardMaterial({color:0x2a1a0e,roughness:.6,map:MAT.darkWood?.map||null});
    const G={plate:new THREE.CylinderGeometry(.07,.07,.03,12).rotateX(H),arm:new THREE.BoxGeometry(.035,.035,.3),cup:new THREE.CylinderGeometry(.05,.07,.06,12),
      shade:new THREE.CylinderGeometry(.09,.13,.24,14,1,true),bulb:new THREE.SphereGeometry(.07,10,8),halo:new THREE.PlaneGeometry(1.5,1.5),small:new THREE.PlaneGeometry(.75,.75),
      line:new THREE.PlaneGeometry(1.62,.07).rotateX(-H),fan:new THREE.PlaneGeometry(2.1,1.5).rotateX(-H)};
    const uvRange=(geo,u0,u1,v0,v1)=>{const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0));uv.needsUpdate=true;return geo};
    const built=[];
    function lamp(g,x,y){const plate=new THREE.Mesh(G.plate,brass);plate.position.set(x,y,.03);const arm=new THREE.Mesh(G.arm,brass);arm.position.set(x,y-.02,.17);const cup=new THREE.Mesh(G.cup,brass);cup.position.set(x,y+.02,.3);
      const sh=new THREE.Mesh(G.shade,shadeMat);sh.position.set(x,y+.17,.3);const bulb=new THREE.Mesh(G.bulb,shadeMat);bulb.position.set(x,y+.12,.3);
      const halo=new THREE.Mesh(G.halo,glow);halo.position.set(x,y+.18,.04);halo.renderOrder=2;const spot=new THREE.Mesh(G.small,glow);spot.position.set(x,y+.16,.32);spot.renderOrder=3;spot.userData.billboardless=true;
      for(const m of [plate,arm,cup,sh,bulb,halo,spot])g.add(m);return [halo,spot]}
    signed.forEach((d,i)=>d.atlas=i);
    // Each door is built in a group of its own, but none of these groups is in the scene: their pieces are merged below
    // into one mesh a material, about a dozen draw calls for every door together (a door's own group would have kept
    // the static batcher from merging across doors, and it merges nothing transparent).
    for(const d of DOORS){const [key,x,z,yaw,sign,,,o]=d;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;g.name='door-lamps:'+key;
      const lampsAt=o.lamps??1.38,lampY=o.lampY??2.95,halos=[];let under=null,spill=null;
      if(lampsAt)for(const s of [-1,1])halos.push(...lamp(g,s*lampsAt,lampY));
      if(o.under!==false){under=new THREE.Mesh(G.line,line);under.position.set(0,.012,.16);under.renderOrder=2;g.add(under);spill=new THREE.Mesh(G.fan,fan);spill.position.set(0,.011,.2+.75);spill.renderOrder=2;g.add(spill)}
      if(sign){const r=o.r??.58,y=o.y??4.4,i=d.atlas;
        const disc=new THREE.Mesh(uvRange(new THREE.CircleGeometry(r,40),i/cells,(i+1)/cells,0,1),medalMat);disc.position.set(0,y,.1);g.add(disc);
        const back=new THREE.Mesh(new THREE.CylinderGeometry(r+.05,r+.05,.06,40).rotateX(H),backing);back.position.set(0,y,.06);g.add(back);
        const bw=r*3.3,bh=bw/6,ribbon=new THREE.Mesh(uvRange(new THREE.PlaneGeometry(bw,bh),0,1,1-(i+1)/cells,1-i/cells),nameMat);ribbon.position.set(0,y-r-bh/2-.06,.1);g.add(ribbon);
        const rb=new THREE.Mesh(new THREE.BoxGeometry(bw+.08,bh+.08,.05),backing);rb.position.set(0,ribbon.position.y,.065);g.add(rb)}
      built.push({key,place:PLACES[key],group:g,sign,alley:!!o.alley,halos,under,spill,fresh:null})}
    const root=new THREE.Group();root.name='door-lamps';scene.add(root);
    function merged(meshes,material){let verts=0,count=0;for(const m of meshes){verts+=m.geometry.attributes.position.count;count+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count}
      const pos=new Float32Array(verts*3),nor=new Float32Array(verts*3),uv=new Float32Array(verts*2),index=new (verts>65535?Uint32Array:Uint16Array)(count),v=new THREE.Vector3(),nm=new THREE.Matrix3();let vo=0,io=0;
      for(const m of meshes){m.updateWorldMatrix(true,false);nm.getNormalMatrix(m.matrixWorld);const a=m.geometry.attributes,n=a.position.count;
        for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld);pos.set([v.x,v.y,v.z],(vo+i)*3);if(a.normal){v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();nor.set([v.x,v.y,v.z],(vo+i)*3)}if(a.uv)uv.set([a.uv.getX(i),a.uv.getY(i)],(vo+i)*2)}
        const idx=m.geometry.index;if(idx)for(let i=0;i<idx.count;i++)index[io+i]=idx.getX(i)+vo;else for(let i=0;i<n;i++)index[io+i]=vo+i;io+=idx?idx.count:n;vo+=n}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(index,1));geo.computeBoundingSphere();
      const mesh=new THREE.Mesh(geo,material);mesh.renderOrder=Math.max(...meshes.map(m=>m.renderOrder));mesh.userData.doorLamps=true;return mesh}
    function byMaterial(test){const sets=new Map();for(const d of built)d.group.traverse(o=>{if(o.isMesh&&test(o.material)){if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(o)}});return sets}
    for(const [material,meshes] of byMaterial(m=>!m.transparent))root.add(merged(meshes,material));
    // The light under the doors and the halos change with what the reader has found, so they are merged again then.
    let lit=[];
    function relight(){for(const m of lit){root.remove(m);m.geometry.dispose()}lit=[];for(const [material,meshes] of byMaterial(m=>m.transparent)){const m=merged(meshes,material);lit.push(m);root.add(m)}}
    relight();
    function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`}
    // Doors the reader has not yet been through (`known` is game.js's placeKnown), checked every two seconds; the fresh
    // light breathes a little every frame.
    let checked=-1;
    function mark(d,fresh){if(d.fresh===fresh)return;d.fresh=fresh;if(d.under){d.under.material=fresh?lineNew:line;d.spill.material=fresh?fanNew:fan;const k=fresh?1.4:1;d.spill.scale.set(k,1,k);d.spill.position.z=.2+.75*k}
      for(const h of d.halos)h.material=fresh?glowNew:glow}
    function update(t,known){
      if(known&&(checked<0||t-checked>2)){checked=t;let changed=false;for(const d of built){const fresh=!!d.place&&!known(d.place);if(d.fresh!==fresh){mark(d,fresh);changed=true}}if(changed)relight()}
      const b=.5+.5*Math.sin(t*1.6);lineNew.opacity=.85+.15*b;fanNew.opacity=.75+.25*b;glowNew.opacity=.7+.3*b}
    return {doors:built,DOORS,PLACES,update,root,fresh:()=>built.filter(d=>d.fresh).map(d=>d.key)};
  };
  window.DOOR_LAMPS=DOORS;
})();
