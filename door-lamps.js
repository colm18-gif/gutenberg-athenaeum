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
    ['corridor',18.7,-24.25,-H,null,'',null,{}],
    ['periodicals',0,30.43,Math.PI,'paper','PERIODICALS','#6a2a22',{}],
    ['boathouse',-4.5,30.43,Math.PI,'boat','THE BOATHOUSE','#1f4a63',{}],
    ['irish',-8.3,30.43,Math.PI,'harp','IRELAND & SCOTLAND','#1f5a37',{}],
    ['international',8.6,30.43,Math.PI,null,'',null,{lamps:1.78,lampY:3.35}],
    ['map-room',-21.4,-13.43,0,'compass','THE MAP ROOM','#1f4f55',{y:4.3,r:.48,alley:true}],
    ['english',-23,9.43,Math.PI,'book','THE ENGLISH ROOM','#5a1f2e',{y:4.3,r:.48,alley:true}],
    ['evening',21.8,9.43,Math.PI,'moon','THE EVENING ROOM','#35294f',{y:4.3,r:.48,lamps:0,alley:true}],
    ['office',35,-13.65,0,null,'',null,{lampY:2.6}],
    ['staff',-36.72,8.5,H,null,'',null,{lampY:2.6}],
    ['departures',36.72,8.5,-H,null,'',null,{lampY:2.6}]
  ];
  // Colours of the leaves on the hall side, read by library-doors.js's readingRoom().
  window.LIBRARY_DOOR_COLOURS=Object.assign(window.LIBRARY_DOOR_COLOURS||{},{
    'THE AUSTEN ROOM':0x3f5d6b,'THE PERIODICALS ROOM':0x4f201b,'THE BOATHOUSE':0x183a52,'IRELAND & SCOTLAND':0x18472c,
    'THE INTERNATIONAL WING':0x1f3760,'THE MAP ROOM':0x183f44,'THE ENGLISH\nREADING ROOM':0x481b26,'THE EVENING ROOM':0x2b2240,
    'THE LONG\nCORRIDOR':0x343d20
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
    moon(c,s){c.beginPath();c.arc(s*.46,s*.5,s*.24,0,7);c.fill();c.save();c.fillStyle=c.back;c.beginPath();c.arc(s*.56,s*.44,s*.21,0,7);c.fill();c.restore();
      const star=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-H,d=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.fill()};star(s*.68,s*.6,s*.07);star(s*.74,s*.36,s*.045)}
  };

  window.createDoorLamps=function({THREE,MAT,scene,canvasTexture}){
    const signed=DOORS.filter(d=>d[4]),cells=8,cell=256;
    // One atlas of medallions (a row of eight) and one of names, so each is a single material.
    const medallions=canvasTexture((c,w,h)=>{signed.forEach((d,i)=>{const s=cell,x0=i*s;c.save();c.translate(x0,0);const g=c.createRadialGradient(s/2,s*.45,s*.05,s/2,s/2,s*.5);g.addColorStop(0,shade(d[6],1.35));g.addColorStop(1,shade(d[6],.8));
      c.fillStyle=g;c.beginPath();c.arc(s/2,s/2,s*.47,0,7);c.fill();c.lineWidth=s*.04;c.strokeStyle='#c9a24f';c.beginPath();c.arc(s/2,s/2,s*.45,0,7);c.stroke();c.lineWidth=s*.012;c.strokeStyle='#e6c879';c.beginPath();c.arc(s/2,s/2,s*.4,0,7);c.stroke();
      const gold=c.createLinearGradient(0,s*.2,0,s*.8);gold.addColorStop(0,'#f7df9a');gold.addColorStop(.5,'#d3a547');gold.addColorStop(1,'#f0cf7a');c.fillStyle=gold;c.back=shade(d[6],1.1);SIGNS[d[4]](c,s);c.restore()})},cells*cell,cell);
    const names=canvasTexture((c,w,h)=>{const rh=h/cells;signed.forEach((d,i)=>{const y0=i*rh;c.fillStyle=shade(d[6],.7);c.fillRect(0,y0,w,rh);c.strokeStyle='#c9a24f';c.lineWidth=4;c.strokeRect(4,y0+4,w-8,rh-8);
      let size=rh*.56;c.font=`bold ${size}px Georgia`;while(c.measureText(d[5]).width>w*.88&&size>10){size-=1;c.font=`bold ${size}px Georgia`}c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f0d48a';c.fillText(d[5],w/2,y0+rh/2+2)})},1024,cells*128);
    const glowTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.25,'rgba(255,190,110,.45)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
    const fanTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,0,0,w/2,0,h);g.addColorStop(0,'rgba(255,200,130,.9)');g.addColorStop(.5,'rgba(255,180,100,.25)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
    const add=(o,parent)=>{parent.add(o);return o};
    const glow=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55,fog:false});
    const fan=new THREE.MeshBasicMaterial({map:fanTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2});
    const line=new THREE.MeshBasicMaterial({color:0xffc983,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.95,polygonOffset:true,polygonOffsetFactor:-3});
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
      for(const m of [plate,arm,cup,sh,bulb,halo,spot])g.add(m)}
    signed.forEach((d,i)=>d.atlas=i);
    for(const d of DOORS){const [key,x,z,yaw,sign,,,o]=d;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;g.name='door-lamps:'+key;scene.add(g);
      const lampsAt=o.lamps??1.38,lampY=o.lampY??2.95;
      if(lampsAt)for(const s of [-1,1])lamp(g,s*lampsAt,lampY);
      if(o.under!==false){const l=new THREE.Mesh(G.line,line);l.position.set(0,.012,.16);l.renderOrder=2;g.add(l);const f=new THREE.Mesh(G.fan,fan);f.position.set(0,.011,.2+.75);f.renderOrder=2;g.add(f)}
      if(sign){const r=o.r??.58,y=o.y??4.4,i=d.atlas;
        const disc=new THREE.Mesh(uvRange(new THREE.CircleGeometry(r,40),i/cells,(i+1)/cells,0,1),medalMat);disc.position.set(0,y,.1);g.add(disc);
        const back=new THREE.Mesh(new THREE.CylinderGeometry(r+.05,r+.05,.06,40).rotateX(H),backing);back.position.set(0,y,.06);g.add(back);
        const bw=r*3.3,bh=bw/8,ribbon=new THREE.Mesh(uvRange(new THREE.PlaneGeometry(bw,bh),0,1,1-(i+1)/cells,1-i/cells),nameMat);ribbon.position.set(0,y-r-bh/2-.06,.1);g.add(ribbon);
        const rb=new THREE.Mesh(new THREE.BoxGeometry(bw+.08,bh+.08,.05),backing);rb.position.set(0,ribbon.position.y,.065);g.add(rb)}
      built.push({key,group:g,sign,alley:!!o.alley})}
    function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return `rgb(${f(n>>16&255)},${f(n>>8&255)},${f(n&255)})`}
    return {doors:built,DOORS};
  };
  window.DOOR_LAMPS=DOORS;
})();
