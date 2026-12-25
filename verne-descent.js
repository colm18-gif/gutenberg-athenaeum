/* An additive, uncatalogued discovery. No existing rooms or book records are replaced. */
(()=>{
  'use strict';
  window.createVerneDescent=function({THREE,scene,MAT,collider,colliders,interactables,canvasTexture,wrapText,player,camera,book,companionBooks=[],performanceZones,rememberLights,onReturn=()=>{},onFade=()=>{},onBell=()=>{},notice=()=>{},click=()=>{},shore=null}){
    const regions=[],segments=[],drops=[],lamps=[],solidMeshes=[];
    const group=new THREE.Group();group.name='uncatalogued-verne-descent';
    let built=false,opened=false,doorAngle=0,nextDrip=0,returnTime=null,returned=false,returnBell=null;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const rock=new THREE.MeshStandardMaterial({color:0x363832,roughness:1,flatShading:true});
    const damp=new THREE.MeshStandardMaterial({color:0x33383a,roughness:.23,metalness:.08});
    const glow=new THREE.MeshStandardMaterial({color:0xe9eef2,emissive:0xe4ecf4,emissiveIntensity:1.25});
    const grain=canvasTexture((c,w,h)=>{c.fillStyle='#b4b0aa';c.fillRect(0,0,w,h);for(let k=0;k<5200;k++){c.fillStyle=['rgba(40,36,34,.2)','rgba(240,236,228,.25)','rgba(90,82,76,.3)'][k%3];const q=.6+Math.random()*1.6;c.fillRect(Math.random()*w,Math.random()*h,q*1.5,q)}c.strokeStyle='rgba(30,26,24,.28)';for(let k=0;k<5;k++){let x=Math.random()*w,y=Math.random()*h;c.lineWidth=.8+Math.random()*1.6;c.beginPath();c.moveTo(x,y);for(let j=0;j<6;j++){x+=(Math.random()-.5)*60;y+=(Math.random()-.3)*40;c.lineTo(x,y)}c.stroke()}},256,256);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    // The rock of each flight, as Axel names it: ash and cinders, the lava gallery (“passing from reddish brown to bright
    // yellow”), the Silurian beds, the coal, then schist, gneiss and the granite the Hansbach runs in.
    const ROCKS=[0x6a6a68,0x686462,0x665e58,0x5e5650,0x7a7262,0x74787a,0x454341,0x6e766c,0x8c8882,0x82797a,0x7c7674,0x787674].map(color=>new THREE.MeshStandardMaterial({color,map:grain,roughness:.95,flatShading:true}));
    let sea=null;
    // Rock is laid out in metres, whatever the block's size.
    function box(parent,w,h,d,mat,x,y,z,solid=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);const uv=m.geometry.attributes?.uv,q=m.geometry.attributes?.position;if(uv&&q&&ROCKS.includes(mat))for(let i=0;i<uv.count;i++){const side=Math.floor(i/4)<2;uv.setXY(i,(side?q.getZ(i)+z:q.getX(i)+x)/2.2,(Math.floor(i/4)===2||Math.floor(i/4)===3?q.getZ(i)+z:q.getY(i)+y)/2.2)}parent.add(m);if(solid)solidMeshes.push(m);return m}
    function region(a,b,c,d,y,end=y){regions.push({a,b,c,d,y,end})}
    function floorAt(x,z){const r=regions.find(r=>x>=r.a&&x<=r.b&&z>=r.c&&z<=r.d);return r?r.y+(r.end-r.y)*clamp((z-r.c)/(r.d-r.c),0,1):null}
    function contains(x,z){return floorAt(x,z)!==null}
    // A four-metre recess at the unoccupied edge of the east wing's south wall.
    const wing=performanceZones.eastWing.group;
    const wall=wing.children.find(m=>m.isMesh&&m.position.x===28&&m.position.z===10&&m.geometry.parameters.width===18&&m.geometry.parameters.height===8);
    const wallCollider=colliders.find(c=>c.minX===19&&c.maxX===37&&c.minZ===9.75&&c.maxZ===10.25);
    if(!wall||!wallCollider)throw new Error('Verne entrance: expected east-wing wall not found');
    wall.visible=false;wallCollider.inactive=true;
    box(wing,13,8,.5,MAT.stone,25.5,4,10);collider(25.5,10,13,.5);
    box(wing,1,8,.5,MAT.stone,36.5,4,10);collider(36.5,10,1,.5);
    box(wing,4,4.8,.5,MAT.stone,34,5.6,10);collider(34,10,4,.5,'descent lintel',3.2,9);
    const pivot=new THREE.Group();pivot.position.set(36,0,9.72);wing.add(pivot);
    const panel=box(pivot,3.95,3.1,.16,MAT.wood2,-2,1.55,0);
    for(const x of [-3.85,-.15])box(pivot,.065,2.85,.06,MAT.darkWood,x,1.55,-.11);
    box(pivot,3.7,.07,.06,MAT.darkWood,-2,2.9,-.11);for(const y of [.45,2.62])box(pivot,3.55,.16,.08,MAT.brass,-2,y,-.15);for(const x of [-3.62,-.38])for(const y of [.38,1.55,2.72]){const rivet=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),MAT.brass);rivet.position.set(x,y,-.21);pivot.add(rivet)}const porthole=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.08,22),MAT.brass);porthole.position.set(-2,1.75,-.18);porthole.rotation.x=Math.PI/2;pivot.add(porthole);const glass=new THREE.Mesh(new THREE.CircleGeometry(.37,20),new THREE.MeshStandardMaterial({color:0x142f38,emissive:0x102831,emissiveIntensity:.5,roughness:.2}));glass.position.set(-2,1.75,-.225);pivot.add(glass);
    const handle=box(pivot,.09,.25,.08,MAT.brass,-3.7,1.35,-.13,false);
    const doorCollider=collider(34,9.72,4,.2,'uncatalogued panel',-1,3.3);
    panel.userData={type:'verne-descent-panel',title:'A riveted panel, warm to the touch',author:'Sneffels painted on it, a way down dotted to a glowing porthole. A draught breathes up from beneath.',action:'OPEN'};
    interactables.push(panel);
    // ---------- The entrance dressed (20 December 2026, the owner's wish: it was easy to miss) ----------
    // A cut-away of the earth painted on the panel, from Sneffels's crater down to the porthole, which glows as the
    // centre; Saknussemm's words in gilt, his runes over the door, two Ruhmkorff lamps, a glow under the panel and
    // dust rising in it. All drawn: no light was added. Moving parts tick only within 24 m.
    const SAKNUSSEMM_LATIN='DESCENDE, AUDAX VIATOR, ET TERRESTRE CENTRUM ATTINGES';
    const SAKNUSSEMM_ENGLISH='Descend, bold traveller, into the crater of the jokul of Sneffels, which the shadow of Scartaris touches before the kalends of July, and you will attain the centre of the earth; which I have done, Arne Saknussemm.';
    const rune=(c,kind,x,y,s,lw)=>{c.lineWidth=lw;c.lineCap='round';c.beginPath();if(kind==='A'){c.moveTo(x,y-s);c.lineTo(x,y+s);c.moveTo(x,y-s*.75);c.lineTo(x+s*.55,y-s*.3);c.moveTo(x,y-s*.25);c.lineTo(x+s*.55,y+s*.2)}else{c.moveTo(x+s*.3,y-s);c.lineTo(x-s*.3,y-s*.2);c.lineTo(x+s*.3,y+s*.2);c.lineTo(x-s*.3,y+s)}c.stroke()};
    const faceTex=canvasTexture((c,w,h)=>{
      const m=w/3.7,Y=y=>(2.54-y)*m,cx=w/2,py=Y(1.25),pr=.46*m;
      const sky=c.createLinearGradient(0,0,0,Y(1.95));sky.addColorStop(0,'#0d1626');sky.addColorStop(1,'#243650');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='rgba(255,246,214,.9)';for(let k=0;k<70;k++)c.fillRect(Math.random()*w,Math.random()*Y(2.15),1.4,1.4);
      // The ground in section, the layers bending down towards the centre.
      const layers=['#4a3524','#6b4a2f','#465046','#bdb298','#566069','#2f2b27','#4f4550','#574b49','#2b2b2e','#3a2440'];
      const top=Y(1.92);
      for(let i=0;i<layers.length;i++){const d=top+(py-top)*(i/layers.length);c.fillStyle=layers[i];c.beginPath();c.moveTo(0,h);c.lineTo(0,d);for(let x=0;x<=w;x+=16){const sag=Math.cos((x-cx)/w*Math.PI)*(i*6);c.lineTo(x,d+sag+Math.sin(x*.05+i)*3)}c.lineTo(w,h);c.closePath();c.fill()}
      // Sneffels with its two peaks and the crater, Scartaris beside it, snow on the tops.
      c.fillStyle='#2a2f36';c.beginPath();c.moveTo(cx-w*.42,top+4);c.lineTo(cx-w*.12,Y(2.42));c.lineTo(cx-w*.05,Y(2.3));c.lineTo(cx+w*.04,Y(2.3));c.lineTo(cx+w*.12,Y(2.45));c.lineTo(cx+w*.44,top+4);c.closePath();c.fill();
      c.fillStyle='#e8eef2';c.beginPath();c.moveTo(cx-w*.17,Y(2.3));c.lineTo(cx-w*.12,Y(2.42));c.lineTo(cx-w*.05,Y(2.3));c.lineTo(cx+w*.04,Y(2.3));c.lineTo(cx+w*.12,Y(2.45));c.lineTo(cx+w*.18,Y(2.3));c.lineTo(cx+w*.1,Y(2.26));c.lineTo(cx,Y(2.24));c.lineTo(cx-w*.1,Y(2.26));c.closePath();c.fill();
      c.fillStyle='#14171c';c.beginPath();c.ellipse(cx,Y(2.3),w*.045,m*.025,0,0,7);c.fill();
      c.fillStyle='rgba(10,12,18,.55)';c.beginPath();c.moveTo(cx+w*.12,Y(2.45));c.lineTo(cx+w*.03,Y(2.3));c.lineTo(cx-w*.02,Y(2.33));c.closePath();c.fill();
      // The way down, a dotted line from the crater to the centre.
      c.strokeStyle='#f2c26a';c.lineWidth=3;c.setLineDash([7,6]);c.beginPath();c.moveTo(cx,Y(2.3));let x=cx,y=Y(2.3);const steps=9;for(let k=1;k<=steps;k++){x=cx+(k%2?1:-1)*w*.07*(1-k/steps);y=Y(2.3)+(py-pr-Y(2.3))*k/steps;c.lineTo(x,y)}c.stroke();c.setLineDash([]);
      // The centre's fire round the porthole.
      const fire=c.createRadialGradient(cx,py,pr*.9,cx,py,pr*1.7);fire.addColorStop(0,'rgba(255,170,70,.9)');fire.addColorStop(.4,'rgba(200,70,20,.4)');fire.addColorStop(1,'rgba(120,30,10,0)');c.fillStyle=fire;c.beginPath();c.arc(cx,py,pr*1.7,0,7);c.fill();
      // Saknussemm's words in gilt along the foot, his runes either side of the mountain.
      c.fillStyle='#1a120c';c.fillRect(0,Y(.78),w,h-Y(.78));c.fillStyle='#e2bd6a';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(m*.085)}px Georgia,serif`;c.fillText(SAKNUSSEMM_LATIN,cx,Y(.655));
      c.strokeStyle='#e2bd6a';rune(c,'A',w*.1,Y(2.18),m*.13,5);rune(c,'S',w*.9,Y(2.18),m*.13,5);
    },1024,Math.round(1024*2.01/3.7));
    const face=new THREE.Mesh(new THREE.PlaneGeometry(3.7,2.01),new THREE.MeshStandardMaterial({map:faceTex,roughness:.75,emissive:0xffffff,emissiveMap:faceTex,emissiveIntensity:.12}));face.position.set(-2,1.535,-.0805);face.rotation.y=Math.PI;pivot.add(face);
    porthole.position.y=1.25;glass.position.y=1.25;glass.material=new THREE.MeshStandardMaterial({color:0x5a1c08,emissive:0xff7a2a,emissiveIntensity:.9,roughness:.2});
    const ember=new THREE.Mesh(new THREE.CircleGeometry(.2,16),new THREE.MeshBasicMaterial({color:0xffd08a,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));ember.position.set(-2,1.25,-.23);ember.rotation.y=Math.PI;pivot.add(ember);
    // The surround: a stone arch and jambs, the lunette with Sneffels under the midnight sun and the runes A. S.
    const surround=new THREE.Group();surround.name='verne-descent-surround';wing.add(surround);
    const dark=new THREE.MeshStandardMaterial({color:0x4a4741,roughness:.95});
    for(const x of [31.83,36.17])box(surround,.3,3.3,.13,dark,x,1.65,9.685,false);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(2.17,.15,6,28,Math.PI),dark);arch.position.set(34,3.3,9.69);arch.scale.z=.45;surround.add(arch);
    for(let k=0;k<=8;k++){const a=Math.PI*k/8,v=new THREE.Mesh(new THREE.BoxGeometry(.05,.34,.06),MAT.darkWood);v.position.set(34+Math.cos(a)*2.17,3.3+Math.sin(a)*2.17,9.6);v.rotation.z=a-Math.PI/2;surround.add(v)}
    const lunetteTex=canvasTexture((c,w,h)=>{
      c.beginPath();c.moveTo(0,h);c.arc(w/2,h,w/2,Math.PI,0);c.closePath();c.clip();
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3c2a52');g.addColorStop(.6,'#c2724a');g.addColorStop(1,'#f3c27a');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='#ffe7b0';c.beginPath();c.arc(w*.78,h*.82,h*.08,0,7);c.fill();
      c.fillStyle='#1f2028';c.beginPath();c.moveTo(w*.08,h);c.lineTo(w*.4,h*.38);c.lineTo(w*.46,h*.46);c.lineTo(w*.54,h*.46);c.lineTo(w*.62,h*.32);c.lineTo(w*.92,h);c.closePath();c.fill();
      c.fillStyle='#eef2f4';c.beginPath();c.moveTo(w*.35,h*.46);c.lineTo(w*.4,h*.38);c.lineTo(w*.46,h*.46);c.lineTo(w*.54,h*.46);c.lineTo(w*.62,h*.32);c.lineTo(w*.67,h*.45);c.lineTo(w*.5,h*.52);c.closePath();c.fill();
      c.fillStyle='rgba(15,10,30,.6)';c.beginPath();c.moveTo(w*.62,h*.32);c.lineTo(w*.48,h*.47);c.lineTo(w*.44,h*.5);c.lineTo(w*.5,h*.53);c.closePath();c.fill();
      c.strokeStyle='#f0cf7e';rune(c,'A',w*.2,h*.55,h*.14,7);rune(c,'S',w*.84,h*.55,h*.14,7);
      c.fillStyle='#f0cf7e';c.textAlign='center';c.font=`bold ${Math.round(h*.06)}px Georgia,serif`;c.fillText('SNEFFELS · SCARTARIS',w/2,h*.8);c.fillText('BEFORE THE KALENDS OF JULY',w/2,h*.92);
    },1024,512);
    const lunette=new THREE.Mesh(new THREE.PlaneGeometry(4.04,2.02),new THREE.MeshStandardMaterial({map:lunetteTex,transparent:true,alphaTest:.5,roughness:.85,emissive:0xffffff,emissiveMap:lunetteTex,emissiveIntensity:.22}));lunette.position.set(34,4.31,9.72);lunette.rotation.y=Math.PI;surround.add(lunette);
    // Two Ruhmkorff lamps, as the Professor carried, hung on the jambs.
    const lampGlow=new THREE.MeshStandardMaterial({color:0xe8f1ff,emissive:0xd8e8ff,emissiveIntensity:1.3});
    for(const x of [31.45,36.55]){box(surround,.06,.06,.3,MAT.brass,x,2.62,9.6,false);const body=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.32,12),MAT.brass);body.position.set(x,2.36,9.45);surround.add(body);const tube=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.26,10),lampGlow);tube.position.set(x,2.08,9.45);surround.add(tube);
      const halo=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({color:0xb8d0ff,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.set(x,2.12,9.72);halo.rotation.y=Math.PI;surround.add(halo)}
    // Saknussemm's message, read, on a brass plate on a post before the panel's west jamb (the bookcase hides the wall west of it,
    // the Departures door the end wall), clear of the panel's swing.
    const plateTex=canvasTexture((c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#b8924a');g.addColorStop(1,'#7c5a26');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#3a2810';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);
      c.fillStyle='#2a1c0c';c.textAlign='center';c.font=`bold ${Math.round(h*.085)}px Georgia,serif`;c.fillText('ARNE SAKNUSSEMM’S MESSAGE',w/2,h*.17);c.font=`italic ${Math.round(h*.06)}px Georgia,serif`;
      const lines=[];let row='';for(const word of ('“'+SAKNUSSEMM_ENGLISH+'”').split(' ')){const n=row?row+' '+word:word;if(c.measureText(n).width>w*.84&&row){lines.push(row);row=word}else row=n}lines.push(row);lines.forEach((l,i)=>c.fillText(l,w/2,h*(.32+i*.085)));
      c.font=`${Math.round(h*.05)}px Georgia,serif`;c.fillText('Journey to the Centre of the Earth · Jules Verne',w/2,h*.91)},768,512);
    const plate=new THREE.Mesh(new THREE.BoxGeometry(1.05,.7,.03),[MAT.brass,MAT.brass,MAT.brass,MAT.brass,MAT.brass,new THREE.MeshStandardMaterial({map:plateTex,metalness:.35,roughness:.5,emissive:0xffffff,emissiveMap:plateTex,emissiveIntensity:.12})]);
    plate.position.set(31.6,1.08,9.12);plate.rotation.x=.55;plate.scale.x=plate.scale.y=plate.scale.z=.8;surround.add(plate);const post=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,.95,10),MAT.brass);post.position.set(31.6,.5,9.2);surround.add(post);const foot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.05,14),MAT.brass);foot.position.set(31.6,.025,9.2);surround.add(foot);collider(31.6,9.2,.4,.4,'Saknussemm plate');
    plate.userData={type:'verne-descent-plate',title:'Arne Saknussemm’s message',author:'“Descend, bold traveller, into the crater of the jokul of Sneffels…” · Journey to the Centre of the Earth',action:'READ'};interactables.push(plate);
    // Warmth from below: a glow along the foot of the panel and on the boards, and dust rising in it.
    const seamGlow=new THREE.Mesh(new THREE.BoxGeometry(3.8,.022,.03),new THREE.MeshBasicMaterial({color:0xff9a3c}));seamGlow.position.set(34,.011,9.6);surround.add(seamGlow);
    const poolTex=canvasTexture((c,w,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(255,150,60,.9)');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.fillRect(0,0,w,h);const e=c.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.12,'rgba(0,0,0,0)');e.addColorStop(.88,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='destination-out';c.fillStyle=e;c.fillRect(0,0,w,h)},128,64);
    const pool=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.4),new THREE.MeshBasicMaterial({map:poolTex,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(34,.008,8.85);surround.add(pool);
    const MOTES=36,moteGeo=new THREE.BufferGeometry(),moteSeed=[];const mp=new Float32Array(MOTES*3);for(let k=0;k<MOTES;k++){moteSeed.push([32.3+Math.random()*3.4,Math.random()*2.6,.15+Math.random()*.35,Math.random()*6]);mp[k*3]=moteSeed[k][0];mp[k*3+2]=9.4}
    moteGeo.setAttribute('position',new THREE.BufferAttribute(mp,3));const motes=new THREE.Points(moteGeo,new THREE.PointsMaterial({color:0xffc07a,size:.016,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));motes.frustumCulled=false;surround.add(motes);
    surround.traverse(o=>{if(o.isMesh||o.isPoints)o.userData.noDetailCull=true});
    function tickEntrance(t,dt){
      const dx=player.pos.x-34,dz=player.pos.z-9.7;if(dx*dx+dz*dz>24*24||player.pos.y<-1){motes.visible=false;return}motes.visible=!opened;
      const breath=.75+.25*Math.sin(t*1.3)+.06*Math.sin(t*7.1);glass.material.emissiveIntensity=.9*breath;ember.material.opacity=.3*breath;pool.material.opacity=.45*breath;seamGlow.material.color.setRGB(1,.6*breath,.23*breath);
      const p=moteGeo.attributes.position;for(let k=0;k<MOTES;k++){const [x0,y0,v,ph]=moteSeed[k];const y=(y0+t*v)%2.8;p.setXYZ(k,x0+Math.sin(t*.6+ph)*.12,y,9.45-Math.min(.6,y*.18)-Math.sin(t*.4+ph)*.05)}p.needsUpdate=true}
    region(32,36,9.4,14,0);
    for(let i=0;i<12;i++){const x=i%2?40:34,z=14+i*18,y=-i*4.8;region(x-2,x+2,z,z+14,y,y-4.8);region(32,42,z+14,z+18,y-4.8)}
    region(32,42,230,238,-57.6);
    function lamp(parent,x,y,z,stage,final=false){
      // Ruhmkorff's lamps, not lanterns: a glass tube in brass, and a white electric light.
      const tube=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.3,10),glow);tube.position.set(x,y,z);parent.add(tube);box(parent,.16,.05,.16,MAT.brass,x,y-.18,z,false);box(parent,.13,.12,.13,MAT.brass,x,y+.21,z,false);
      const light=new THREE.PointLight(0xf4ead8,final?9:Math.max(6,10-stage*.35),final?10:8,1.7);light.position.set(x,y,z);parent.add(light);lamps.push(light);
    }
    // ---------- The layers of the earth ----------
    // One tall painting of the ground from the cellars to the bottom (1 px = 3 cm, the same across and down),
    // laid on the walls in world space so each layer sits at its true depth and the stair cuts down through
    // them. Flights and landings keep their stone; these are thin facings just in front of it.
    // The layers are the book's (26 December 2026, the owner's wish: it had London clay and a Roman layer).
    const DEPTH=62,STRATA=[
      [0,6,'The crater','#3a3836','#4a4744','ash'],[6,11,'Ash and cinders','#2f2c2b','#3f3a37','ash'],
      [11,17,'The chimney','#262322','#37312f','lava'],[17,22,'The lava gallery','#2f2927','#463c36','lava'],
      [22,27,'Yellow lava','#4b4336','#726850','lava'],[27,32,'Silurian shales','#474f55','#626b6e','trilobites'],
      [32,37,'The coal','#1c1b1a','#2c2a27','seams'],[37,41,'Schists','#3d4a42','#54624f','metals'],
      [41,46,'Gneiss and mica','#66625e','#8a857e','mica'],[46,51,'Granite','#5b4d4b','#74625d','granite'],
      [51,56,'The Hansbach’s granite','#4d4746','#645b58','wet'],[56,62,'The grotto','#4a4a48','#66655f','granite']];
    function strataTexture(){
      return canvasTexture((c,W,H)=>{
        // Drawn at twice the size it was, in the same units.
        const w=W/2,h=H/2;c.save?.();c.scale?.(2,2);
        const m=h/DEPTH,rand=(a,b)=>a+Math.random()*(b-a),wave=(depth,seed)=>x=>depth*m+Math.sin(x/w*Math.PI*2*2+seed)*5+Math.sin(x/w*Math.PI*2*5+seed*3)*2.5;
        const edges=STRATA.map(([top],i)=>i?wave(top,i*1.7):()=>0);edges.push(()=>h+10);
        STRATA.forEach(([top,bottom,,base,light,kind],i)=>{
          const upper=edges[i],lower=edges[i+1],y0=top*m,y1=bottom*m;
          c.save();c.beginPath();c.moveTo(0,upper(0));for(let x=8;x<=w;x+=8)c.lineTo(x,upper(x));for(let x=w;x>=0;x-=8)c.lineTo(x,lower(x));c.closePath();c.clip();
          const g=c.createLinearGradient(0,y0-8,0,y1+8);g.addColorStop(0,light);g.addColorStop(1,base);c.fillStyle=g;c.fillRect(0,y0-12,w,y1-y0+24);
          // Fine bedding lines and grit in every layer.
          c.globalAlpha=.18;for(let k=0;k<(y1-y0)/5;k++){const y=rand(y0,y1);c.strokeStyle=Math.random()<.5?'#000':'#fff';c.lineWidth=rand(.5,1.4);c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=32)c.lineTo(x,y+Math.sin(x*.03+k)*1.5);c.stroke()}
          c.globalAlpha=.2;for(let k=0;k<(y1-y0)*5;k++){c.fillStyle=Math.random()<.5?'#0c0a08':'#d8cdb8';c.fillRect(rand(0,w),rand(y0,y1),1,1)}c.globalAlpha=1;
          const blob=(x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill()};
          if(kind==='ash'){for(let k=0;k<260;k++)blob(rand(0,w),rand(y0,y1),rand(.8,4.5),rand(.7,3),['#24211f','#5b5550','#55473f','#191716'][k%4],rand(0,3))}
          if(kind==='lava'){// a thick, glistening coat: runs of it, blistered, with the light caught on the edges
            for(let k=0;k<34;k++){let x=rand(-20,w),y=rand(y0-10,y1);const g=c.createLinearGradient(x,y,x+26,y+30);g.addColorStop(0,'rgba(20,10,8,.55)');g.addColorStop(1,'rgba(255,200,140,.12)');c.strokeStyle=g;c.lineWidth=rand(4,13);c.lineCap='round';c.beginPath();c.moveTo(x,y);for(let j=0;j<7;j++){const X=x,Y=y;x+=rand(-7,9);y+=rand(9,24);c.quadraticCurveTo(X+rand(-4,4),(Y+y)/2,x,y)}c.stroke();c.strokeStyle='rgba(226,214,194,.16)';c.lineWidth=.8;c.stroke()}
            for(let k=0;k<150;k++){const x=rand(0,w),y=rand(y0,y1),q=rand(1.2,3.6);blob(x,y,q,q*.8,'rgba(16,9,7,.45)');blob(x-q*.3,y-q*.3,q*.35,q*.25,'rgba(255,232,196,.6)')}}
          if(kind==='trilobites'){for(let k=0;k<11;k++){const y=y0+(k+.5)*(y1-y0)/11;c.fillStyle=k%3?'rgba(200,196,176,.14)':'rgba(20,24,28,.35)';c.fillRect(0,y,w,rand(3,9))}
            c.lineWidth=1;for(let k=0;k<13;k++){c.save();c.translate(rand(10,w-10),rand(y0+10,y1-10));c.rotate(rand(-.9,.9));const q=rand(5,9);c.fillStyle='rgba(24,26,28,.55)';c.strokeStyle='#b9b6a4';c.beginPath();c.ellipse(0,0,q*.62,q,0,0,7);c.fill();c.stroke();c.beginPath();c.arc(0,-q*.35,q*.55,Math.PI,0);c.stroke();for(let j=-1;j<5;j++){c.beginPath();c.moveTo(-q*.5,j*q*.17);c.lineTo(q*.5,j*q*.17);c.stroke()}c.beginPath();c.moveTo(-q*.17,-q*.3);c.lineTo(-q*.1,q*.8);c.moveTo(q*.17,-q*.3);c.lineTo(q*.1,q*.8);c.stroke();c.restore()}}
          if(kind==='seams'){for(let k=0;k<6;k++){const y=rand(y0,y1),t=rand(4,12);c.fillStyle='#6b6456';c.fillRect(0,y,w,t);c.fillStyle='rgba(20,18,16,.4)';c.fillRect(0,y+t-1,w,1)}
            c.fillStyle='rgba(200,205,220,.45)';for(let j=0;j<420;j++)c.fillRect(rand(0,w),rand(y0,y1),rand(.6,2.2),.8);
            // fern fronds pressed in it: “immense vegetable forms”
            c.strokeStyle='rgba(168,160,140,.75)';c.lineWidth=.8;for(let k=0;k<12;k++){c.save();c.translate(rand(0,w),rand(y0+14,y1-6));c.rotate(rand(-.9,.9));const q=rand(12,22);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-q*.5,0,-q);for(let j=1;j<11;j++){const yy=-q*j/11,l=q*.34*(1-j/12);c.moveTo(0,yy);c.lineTo(-l,yy-l*.45);c.moveTo(0,yy);c.lineTo(l,yy-l*.45)}c.stroke();c.restore()}}
          if(kind==='metals'){// “traces of copper and manganese, with veins of platinum and gold”
            c.strokeStyle='rgba(20,26,22,.6)';for(let k=0;k<60;k++){const y=rand(y0,y1);c.lineWidth=rand(.6,1.6);c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=20)c.lineTo(x,y+Math.sin(x*.05+k)*4);c.stroke()}
            for(let k=0;k<13;k++){let x=rand(0,w),y=rand(y0,y1);c.strokeStyle=['#587a68','#8f7c4a','#8f918c','#56494f'][k%4];c.lineWidth=rand(.6,1.7);c.globalAlpha=.8;c.beginPath();c.moveTo(x,y);for(let j=0;j<9;j++){const X=x,Y=y;x+=rand(4,18);y+=rand(-6,7);c.quadraticCurveTo((X+x)/2,Y,x,y)}c.stroke();c.globalAlpha=1}}
          if(kind==='mica'){c.lineWidth=1;for(let k=0;k<90;k++){const y=y0+k*(y1-y0)/90;c.strokeStyle=k%2?'rgba(30,28,30,.4)':'rgba(235,230,220,.3)';c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=16)c.lineTo(x,y+Math.sin(x*.045+k*.13)*5);c.stroke()}
            c.globalAlpha=.7;for(let k=0;k<620;k++){c.fillStyle=['#fff','#e8eef8','#f8edd2'][k%3];c.save();c.translate(rand(0,w),rand(y0,y1));c.rotate(rand(0,3));c.fillRect(0,0,rand(.5,1.9),rand(.4,.9));c.restore()}c.globalAlpha=1}
          if(kind==='granite'||kind==='wet'){c.globalAlpha=.34;for(let k=0;k<(y1-y0)*70;k++){c.fillStyle=['#1a1615','#b3a69f','#8a625c','#141111','#d0c8c0'][k%5];c.fillRect(rand(0,w),rand(y0,y1),rand(.4,1.3),rand(.4,1.1))}c.globalAlpha=1;
            c.strokeStyle='rgba(12,10,10,.6)';for(let k=0;k<9;k++){let x=rand(0,w),y=rand(y0,y1);c.lineWidth=rand(.8,1.8);c.beginPath();c.moveTo(x,y);for(let j=0;j<6;j++){x+=rand(-14,20);y+=rand(4,16);c.lineTo(x,y)}c.stroke()}
            if(kind==='wet')for(let k=0;k<46;k++){const x=rand(0,w),y=rand(y0-6,y1);c.strokeStyle=k%2?'rgba(14,20,22,.35)':'rgba(206,226,230,.22)';c.lineWidth=rand(1,5);c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-3,3),y+rand(20,60));c.stroke()}}
          c.restore();
        });
        // Dark hairline between layers.
        c.strokeStyle='rgba(8,6,4,.55)';c.lineWidth=1.5;for(let i=1;i<STRATA.length;i++){c.beginPath();for(let x=0;x<=w;x+=8)c.lineTo(x,edges[i](x));c.stroke()}c.restore?.();
      },1024,Math.round(1024*DEPTH/15.5));
    }
    let strata=null;
    // A flat facing between four world-space corners, textured by depth. corners: bottom-a, bottom-b, top-b, top-a.
    function facing(parent,corners,normal,rough=.2){
      if(!strata){const map=strataTexture();map.wrapS=THREE.RepeatWrapping;map.wrapT=THREE.ClampToEdgeWrapping;strata=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.03,roughness:.8,flatShading:true})}
      // Hewn, not flat: a grid between the corners, pushed out into the stair by up to a hand's breadth, and level at the
      // edges so that one face meets the next.
      const positions=[],uvs=[],index=[],[a,b,c3,d]=corners,size=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nu=Math.max(1,Math.min(28,Math.round(size(a,b)/.55))),nv=Math.max(1,Math.min(6,Math.round(size(a,d)/.55)));
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,at=k=>(a[k]*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c3[k]*u)*v,x=at(0),y=at(1),z=at(2),edge=i&&j&&i<nu&&j<nv?1:0,push=edge*rough*(.5+.3*Math.sin(x*2.3+z*1.9+y*3.1)+.2*Math.sin(z*5.3-y*4.7+x));positions.push(x+normal[0]*push,y+normal[1]*push,z+normal[2]*push);uvs.push((x+z)/15.5,1+y/DEPTH)}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
      const cross=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new THREE.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2])),out=cross.dot(new THREE.Vector3(...normal))>0;
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i,l=k+nu+1;index.push(...(out?[k,k+1,l+1,k,l+1,l]:[k,l+1,k+1,k,l,l+1]))}
      geometry.setIndex(index);geometry.computeVertexNormals();
      const mesh=new THREE.Mesh(geometry,strata);parent.add(mesh);return mesh;
    }
    // ---------- Depth markers ----------
    // Each says where the reader is in the book, in Axel's words.
    const MARKERS=[['The crater of Sneffels','“At the bottom of the crater were three chimneys”'],['Into the chimney','“Now, march!” cried my uncle.'],
      ['The foot of the chimney','“a bright sparkling point of light at the extremity of the gigantic tube” · look up'],['The lava gallery','“as if the genii of the depths were lighting up their palace”'],
      ['Two roads','“both dark and narrow. Which were we to take?”'],['The Silurian beds','“these shales, limestones, and sandstones”'],['The coal','“A mine without miners,” my uncle replied.'],
      ['The schists','“what riches are here buried at an unapproachable depth in the earth”'],['Gneiss and mica','“I seemed to be moving through a diamond”'],
      ['The granite','“And Hansbach it was from that moment.”'],['The whispering gallery','“It is a great thing that we can hear each other.”'],['The grotto','“The sea!” I cried.']];
    function marker(parent,index,x,y,z){
      const metres=Math.round((index+1)*4.8),[layer,line]=MARKERS[index];
      const map=canvasTexture((c,w,h)=>{c.fillStyle='#2b2318';c.fillRect(0,0,w,h);c.strokeStyle='#b8925a';c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);c.lineWidth=1.5;c.strokeRect(22,22,w-44,h-44);
        c.fillStyle='#d9b878';c.textAlign='center';c.font='600 20px Georgia';c.fillText('JOURNEY TO THE CENTRE OF THE EARTH',w/2,62);c.font='bold 58px Georgia';c.fillText(`${metres} m down`,w/2,132);
        c.font='italic 30px Georgia';c.fillText(layer,w/2,180);c.fillStyle='#b69f78';c.font='20px Georgia';wrapText(c,line,w/2,216,w-80,25)},512,288);
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.65),new THREE.MeshStandardMaterial({map,roughness:.5,metalness:.25}));plate.position.set(x,y,z);plate.rotation.y=Math.PI;parent.add(plate);return plate;
    }
    // ---------- The shaft ----------
    // At the foot of the chimney a landing's ceiling opens on Verne's gigantic tube, drawn in towards the top so that it
    // seems the height he gives it, with one star at the end. Now and then a pebble comes down it.
    const SHAFT_LANDING=2,shaft={x:37,z:14+SHAFT_LANDING*18+16,floor:-(SHAFT_LANDING+1)*4.8,top:-3,pebble:null,nextPebble:0,fall:-1,told:false};
    function buildShaft(parent){
      const {x,z,floor,top}=shaft,h=.8,bottom=floor+3.1;
      for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){const px=x-nx*h,pz=z-nz*h,ax=nz*h,az=nx*h;const q=.14;facing(parent,[[px-ax,bottom,pz-az],[px+ax,bottom,pz+az],[x-nx*q+nz*q,top,z-nz*q+nx*q],[x-nx*q-nz*q,top,z-nz*q-nx*q]],[nx,0,nz])}
      const sky=new THREE.Mesh(new THREE.CircleGeometry(.03,12),new THREE.MeshBasicMaterial({color:0xf6faff}));sky.position.set(x,top-.02,z);sky.rotation.x=Math.PI/2;parent.add(sky);
      const cap=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({color:0x0c1524}));cap.position.set(x,top-.01,z);cap.rotation.x=Math.PI/2;parent.add(cap);
      const pool=new THREE.Mesh(new THREE.CircleGeometry(.85,24),new THREE.MeshBasicMaterial({color:0x9fb6d8,transparent:true,opacity:.07,depthWrite:false}));pool.position.set(x,floor+.02,z);pool.rotation.x=-Math.PI/2;parent.add(pool);
      shaft.pebble=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),damp);shaft.pebble.visible=false;parent.add(shaft.pebble);
    }
    // ---------- Falling grit ----------
    const GRAINS=90,grit={points:null,life:0,speeds:new Float32Array(GRAINS)};
    function tremor(){
      if(!built||!contains(player.pos.x,player.pos.z))return;
      if(!grit.points){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(GRAINS*3),3));grit.points=new THREE.Points(geometry,new THREE.PointsMaterial({color:0x9d8a70,size:.035,transparent:true,opacity:.85,depthWrite:false}));grit.points.frustumCulled=false;group.add(grit.points)}
      const p=grit.points.geometry.attributes.position;for(let k=0;k<GRAINS;k++){p.setXYZ(k,player.pos.x+(Math.random()-.5)*3.6,player.pos.y+2.6+Math.random()*.5,player.pos.z+(Math.random()-.2)*5);grit.speeds[k]=.8+Math.random()*2.2}
      p.needsUpdate=true;grit.life=2.6;grit.delay=.6;grit.points.visible=true;
    }
    function updateGrit(dt){if(!grit.points||grit.life<=0)return;if(grit.delay>0){grit.delay-=dt;return}grit.life-=dt;const p=grit.points.geometry.attributes.position;for(let k=0;k<GRAINS;k++){const y=p.getY(k)-grit.speeds[k]*dt;p.setY(k,Math.max(y,player.pos.y-.02))}p.needsUpdate=true;grit.points.material.opacity=.85*Math.min(1,grit.life);if(grit.life<=0)grit.points.visible=false}
    function updateShaft(t,dt,reduced){
      if(!shaft.pebble)return;const near=Math.hypot(player.pos.x-shaft.x,player.pos.z-shaft.z)<9&&Math.abs(player.pos.y-shaft.floor)<3;
      if(near&&!shaft.told){shaft.told=true;notice('You are at the foot of the chimney. Look up: a star.')}
      if(shaft.fall<0){if(near&&!reduced&&t>shaft.nextPebble){shaft.fall=0;shaft.pebble.visible=true}return}
      shaft.fall+=dt;const y=shaft.top-.1-4.9*shaft.fall*shaft.fall;shaft.pebble.position.set(shaft.x+.18,Math.max(y,shaft.floor+.035),shaft.z-.1);
      if(y<=shaft.floor+.035){click();shaft.fall=-1;shaft.nextPebble=t+22+Math.random()*30;setTimeout(()=>{if(shaft.fall<0)shaft.pebble.visible=false},1600)}
    }
    // ---------- The crack ----------
    // Near the bottom a split in the granite looks out and down on Verne's underground sea: a painted cavern,
    // lit by its own pale light, with the forest of giant mushrooms on the shore.
    const CRACK_LANDING=10,crack={x:42,y:-(CRACK_LANDING+1)*4.8,z:14+CRACK_LANDING*18+16,told:false,level:0};
    function seaPainting(){
      // Laid out for the view through the split: cavern roof and its pale light, far cliffs on the horizon at
      // eye level, the sea below them and the near shore with its mushrooms at the bottom of the view.
      return canvasTexture((c,w,h)=>{
        const sky=c.createLinearGradient(0,0,0,h*.37);sky.addColorStop(0,'#081110');sky.addColorStop(1,'#1d4541');c.fillStyle=sky;c.fillRect(0,0,w,h);
        const haze=c.createRadialGradient(w*.5,h*.12,10,w*.5,h*.12,w*.5);haze.addColorStop(0,'rgba(220,245,230,.6)');haze.addColorStop(1,'rgba(220,245,230,0)');c.fillStyle=haze;c.fillRect(0,0,w,h*.4);
        c.fillStyle='#0a1414';c.beginPath();c.moveTo(0,h*.38);for(let x=0;x<=w;x+=12)c.lineTo(x,h*(.33+Math.sin(x*.012)*.025+Math.sin(x*.047)*.012+Math.random()*.006));c.lineTo(w,h*.38);c.fill();
        const sea=c.createLinearGradient(0,h*.37,0,h*.64);sea.addColorStop(0,'#5aa89c');sea.addColorStop(.2,'#2a6e67');sea.addColorStop(1,'#11312f');c.fillStyle=sea;c.fillRect(0,h*.37,w,h*.27);
        c.strokeStyle='rgba(200,248,232,.4)';for(let k=0;k<260;k++){const y=h*.375+Math.pow(Math.random(),1.8)*h*.25,len=6+(y-h*.37)*.35;c.lineWidth=y>h*.5?1.5:1;c.beginPath();const x=Math.random()*w;c.moveTo(x,y);c.lineTo(x+len,y);c.stroke()}
        c.fillStyle='rgba(215,245,230,.5)';c.beginPath();c.moveTo(0,h*.64);for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.62+Math.sin(x*.008+1)*.02));c.lineTo(w,h*.66);c.lineTo(0,h*.66);c.fill();
        const shore=c.createLinearGradient(0,h*.62,0,h);shore.addColorStop(0,'#2a2a22');shore.addColorStop(1,'#0c0d0b');c.fillStyle=shore;c.beginPath();c.moveTo(0,h*.65);for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.635+Math.sin(x*.008+1)*.02));c.lineTo(w,h);c.lineTo(0,h);c.fill();
        // Verne's forest of giant mushrooms, pale and faintly glowing, on the near shore.
        c.shadowColor='rgba(225,248,205,.9)';c.shadowBlur=22;
        for(const [mx,size] of [[.1,1.1],[.19,.75],[.27,1.35],[.36,.6],[.45,.9],[.58,.7],[.67,1.2],[.77,.85],[.86,1.4],[.95,.9]]){const x=mx*w,base=h*(.74+size*.1),stalk=h*.2*size,cap=h*.13*size;
          c.fillStyle='#bdb8a0';c.fillRect(x-h*.012*size,base-stalk,h*.024*size,stalk);c.fillStyle='#ece6cc';c.beginPath();c.ellipse(x,base-stalk,cap,cap*.42,0,Math.PI,0);c.fill();c.fillStyle='#cfc8ac';c.fillRect(x-cap,base-stalk-1,cap*2,3)}
        c.shadowBlur=0;
      },1024,640);
    }
    function buildCrack(parent,mat){
      const {x,y,z}=crack;
      for(const [dz,dy,r] of [[-.62,1.0,.32],[-.58,2.1,.3],[.6,.8,.34],[.63,1.8,.28],[.6,2.45,.3],[-.2,.58,.26],[.25,2.56,.27],[-.6,2.5,.26]]){const tooth=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),mat);tooth.position.set(x+.1,y+dy,z+dz);tooth.scale.set(.7,1.2,1);parent.add(tooth)}
      box(parent,1,.2,1.2,mat,43,y+.5,z,false);box(parent,1,.3,1.2,mat,43,y+2.65,z,false);for(const dz of [-.7,.7])box(parent,1,2.2,.2,mat,43,y+1.55,z+dz,false);
      const view=new THREE.Mesh(new THREE.PlaneGeometry(46,20),new THREE.MeshBasicMaterial({map:seaPainting()}));view.position.set(58,y-.1,z);view.rotation.y=-Math.PI/2;parent.add(view);
    }
    function updateCrack(){
      const d=Math.hypot(player.pos.x-crack.x,player.pos.z-crack.z),level=Math.abs(player.pos.y-crack.y)<8?Math.max(0,1-d/14):0;crack.level=level;
      if(!crack.told&&d<4.5&&Math.abs(player.pos.y-crack.y)<2){crack.told=true;notice('Through a split in the granite: a sea beneath the earth, and a light that is not a lamp.')}
    }
    function build(){
      if(built)return;built=true;
      const start=new THREE.Group();group.add(start);segments.push({group:start,z:11.5});
      box(start,4,.5,4.6,MAT.stone,34,-.25,11.7);box(start,5,.6,4.6,MAT.stone,34,3.4,11.7);
      for(const x of [31.75,36.25])box(start,.5,3.8,4.6,MAT.wood2,x,1.5,11.7);
      const inscription=canvasTexture((c,w,h)=>{c.fillStyle='#3d3931';c.fillRect(0,0,w,h);c.fillStyle='#a2947a';c.textAlign='center';c.font='italic 26px Georgia';c.fillText('Some books are found only',w/2,59);c.fillText('by going deeper.',w/2,104)},640,150);
      const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.68),new THREE.MeshStandardMaterial({map:inscription}));plaque.position.set(32.015,1.55,12);plaque.rotation.y=Math.PI/2;start.add(plaque);
      lamp(start,35.6,2,12,0);
      for(let i=0;i<12;i++){
        const parent=new THREE.Group();group.add(parent);
        const x=i%2?40:34,z=14+i*18,y=-i*4.8,mat=i<1?MAT.stone:ROCKS[i];
        // The last six flights close in: a little narrower and lower each time (the walking width is unchanged).
        const press=Math.max(0,i-5),inset=1.99-press*.04,roof=3.15-press*.07;
        segments.push({group:parent,z:z+9});
        // Visual treads and a continuous walking envelope share exactly the same endpoints.
        for(let s=0;s<28;s++){
          const sy=y-(s+1)*4.8/28,sz=z+(s+.5)*.5;
          box(parent,4,.55,.51,mat,x,sy-.275,sz);
          box(parent,5,.6,.51,mat,x,sy+3.4,sz);
          for(const side of [-1,1]){
            box(parent,.5,3.8,.51,mat,x+side*2.25,sy+1.5,sz);
            if(i<1&&s%4===0)box(parent,.12,.14,2,MAT.darkWood,x+side*2.03,sy+2.6,sz,false);
          }
        }
        // The walls of the flight, faced with the layers it cuts through (the first flight is still the building's own masonry).
        const slope=zz=>y-(zz-z)/14*4.8;
        if(i>0)for(const side of [-1,1]){const wx=x+side*inset;facing(parent,[[wx,slope(z)-.3,z],[wx,slope(z+14)-.3,z+14],[wx,slope(z+14)+roof,z+14],[wx,slope(z)+roof,z]],[-side,0,0])}
        if(i>0){const top=Math.min(roof,2.9);facing(parent,[[x-inset,slope(z)+top,z],[x+inset,slope(z)+top,z],[x+inset,slope(z+14)+top,z+14],[x-inset,slope(z+14)+top,z+14]],[0,-1,0],.3)}
        const ly=y-4.8,lz=z+16;
        box(parent,10,.5,4,mat,37,ly-.25,lz);
        if(i===SHAFT_LANDING){box(parent,4.2,.6,4,mat,34.1,ly+3.4,lz);box(parent,4.2,.6,4,mat,39.9,ly+3.4,lz);box(parent,1.6,.6,1.2,mat,37,ly+3.4,lz-1.4);box(parent,1.6,.6,1.2,mat,37,ly+3.4,lz+1.4);buildShaft(parent)}
        else box(parent,10,.6,4,mat,37,ly+3.4,lz);
        if(i>0){facing(parent,[[32.01,ly-.1,z+14],[32.01,ly-.1,z+18],[32.01,ly+3.15,z+18],[32.01,ly+3.15,z+14]],[1,0,0]);if(i===CRACK_LANDING)for(const [a,b,lo,hi] of [[z+14,lz-.55,-.1,3.15],[lz+.55,z+18,-.1,3.15],[lz-.55,lz+.55,-.1,.6],[lz-.55,lz+.55,2.5,3.15]])facing(parent,[[41.99,ly+lo,a],[41.99,ly+lo,b],[41.99,ly+hi,b],[41.99,ly+hi,a]],[-1,0,0]);
          else facing(parent,[[41.99,ly-.1,z+14],[41.99,ly-.1,z+18],[41.99,ly+3.15,z+18],[41.99,ly+3.15,z+14]],[-1,0,0])}
        if(i===CRACK_LANDING){box(parent,.5,3.8,4,mat,31.75,ly+1.5,lz);box(parent,.5,3.8,1.45,mat,42.25,ly+1.5,lz-1.275);box(parent,.5,3.8,1.45,mat,42.25,ly+1.5,lz+1.275);box(parent,.5,1,1.1,mat,42.25,ly+.1,lz);box(parent,.5,.9,1.1,mat,42.25,ly+2.95,lz);buildCrack(parent,mat)}
        else for(const sx of [31.75,42.25])box(parent,.5,3.8,4,mat,sx,ly+1.5,lz);
        // Every return is walled off except its two offset openings. No view into other rooms.
        for(const edge of [0,1]){const ox=edge?(i===11?37:(i%2?34:40)):x,ez=z+14+edge*4;
          for(const [a,b] of [[32,ox-2],[ox+2,42]])if(b>a){box(parent,b-a,3.8,.4,mat,(a+b)/2,ly+1.5,ez);if(i>0){const fz=edge?ez-.21:ez+.21;facing(parent,[[a,ly-.1,fz],[b,ly-.1,fz],[b,ly+3.15,fz],[a,ly+3.15,fz]],[0,0,edge?-1:1])}}
        }
        // Where the stair arrives, the wall ahead says how far down this is.
        marker(parent,i,i===11?40.5:(i%2?39:35),ly+1.85,z+17.77);
        lamp(parent,x-1.7,y+1.8,z+1,i);lamp(parent,i===SHAFT_LANDING?35.3:37,ly+2.3,lz,i+2);
        // Lower rock-cut flights need intermediate lanterns, not just lights at their ends.
        // Keep fixtures outside the walking envelope and register lights for distance culling.
        if(i>=6){
          lamp(parent,x+1.7,y+1.8-5*4.8/14,z+5,i);
          lamp(parent,x-1.7,y+1.8-10*4.8/14,z+10,i);
        }
        const px=41.4;
        if(i%3===0){const plank=box(parent,.45,.13,2,MAT.darkWood,px,ly+.2,lz,false);plank.rotation.x=.3;box(parent,.45,.8,.3,MAT.wood2,px,ly+.4,lz-.8,false);box(parent,.7,.12,.8,MAT.wood,px-.3,ly+.07,lz+.4,false)}
        if(i%3===1){box(parent,.8,.65,.9,MAT.wood2,px-.1,ly+.325,lz,false);for(let j=0;j<3;j++){const sample=new THREE.Mesh(new THREE.IcosahedronGeometry(.17+j*.025,0),j%2?MAT.brass:damp);sample.position.set(px-.2,ly+.78,lz-.3+j*.3);parent.add(sample)}}
        if(i%3===2){box(parent,.8,.4,.7,MAT.green,px-.1,ly+.2,lz,false);const pick=box(parent,.08,.08,1.4,MAT.wood,px-.2,ly+.5,lz,false);pick.rotation.y=.5;box(parent,.6,.08,.12,MAT.brass,px-.45,ly+.5,lz-.5,false)}
        collider(px-.1,lz,1,1.8,'expedition remnants',ly-.5,ly+1.5);
        if(i>1){const p=new THREE.Mesh(new THREE.CircleGeometry(.62,16),damp);p.position.set(x+1.2,ly+.015,lz);p.rotation.x=-Math.PI/2;parent.add(p);const drop=new THREE.Mesh(new THREE.SphereGeometry(.035,5,4),damp);drop.position.set(x+1.4,ly+2,lz);parent.add(drop);drops.push({mesh:drop,y:ly,phase:i*.73});
          for(let j=0;j<3;j++){const tooth=new THREE.Mesh(new THREE.ConeGeometry(.12,.65+j*.2,5),rock);tooth.position.set(x+1.6,ly+2.95,lz-.8+j*.8);tooth.rotation.z=Math.PI;parent.add(tooth)}
        }
      }
      const chamber=new THREE.Group();group.add(chamber);segments.push({group:chamber,z:234});
      const y=-57.6;box(chamber,10,.5,8,ROCKS[11],37,y-.25,234);box(chamber,10,.6,8,ROCKS[11],37,y+3.4,234);
      for(const x of [31.75,42.25])box(chamber,.5,3.8,8,ROCKS[11],x,y+1.5,234);
      // The grotto opens on the shore of the Liedenbrock Sea (verne-underworld.js).
      if(shore){for(const [a,b] of [[32,33.6],[40.4,42]])box(chamber,b-a,3.8,.5,ROCKS[11],(a+b)/2,y+1.5,238.25);box(chamber,10,.7,.5,ROCKS[11],37,y+3.05,238.25);
        const Y=y;for(const [side,nx] of [[32.01,1],[41.99,-1]])facing(chamber,[[side,Y-.1,230],[side,Y-.1,238.2],[side,Y+3.1,238.2],[side,Y+3.1,230]],[nx,0,0]);facing(chamber,[[32,Y+3.08,230],[42,Y+3.08,230],[42,Y+3.08,238.2],[32,Y+3.08,238.2]],[0,-1,0],.3);
        sea=shore({group,region,collider,y,box,flight:i=>({x:i%2?40:34,z:14+i*18,y:-i*4.8,inset:1.99-Math.max(0,i-5)*.04,roof:3.15-Math.max(0,i-5)*.07}),onSegment:(g,z)=>segments.push({group:g,z})})}
      else box(chamber,10,3.8,.5,ROCKS[11],37,y+1.5,238.25);
      box(chamber,2.4,.2,1.5,MAT.darkWood,37,y+1.05,235);box(chamber,.6,1,.6,MAT.wood2,37,y+.5,235);collider(37,235,2.4,1.5,'Verne lectern',y-.5,y+2);
      lamp(chamber,37,y+2.4,235,0,true);
      // A desk bell, not a menu exit: the expedition's quiet way back to the shelves.
      box(chamber,.5,.06,.5,MAT.darkWood,37.9,y+1.18,235,false);
      returnBell=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,.23,16),MAT.brass);returnBell.position.set(37.9,y+1.325,235);chamber.add(returnBell);
      const button=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),MAT.brass);button.position.set(0,.15,0);returnBell.add(button);
      returnBell.userData={type:'verne-return-bell',title:'A small brass bell',author:'For those who have gone far enough. Its note belongs upstairs.',action:'RING · RETURN TO LIBRARY'};interactables.push(returnBell);
      const cover=canvasTexture((c,w,h)=>{c.fillStyle='#333b2d';c.fillRect(0,0,w,h);c.strokeStyle='#c0a276';c.lineWidth=4;c.strokeRect(24,24,w-48,h-48);c.fillStyle='#c0a276';c.textAlign='center';c.font='18px Georgia';c.fillText('FIELD LIBRARY · ICELAND',w/2,68);c.font='bold 33px Georgia';wrapText(c,'Journey to the Centre of the Earth',w/2,132,w-65,42);for(let i=0;i<6;i++){c.beginPath();c.moveTo(45,310+i*20);c.lineTo(130,290+i*19);c.lineTo(215,320+i*18);c.lineTo(w-45,302+i*20);c.stroke()}c.beginPath();c.arc(w/2,402,35,0,7);c.moveTo(w/2,356);c.lineTo(w/2,448);c.stroke();c.font='italic 25px Georgia';c.fillText('Jules Verne',w/2,494);c.font='15px Georgia';c.fillText('EXPEDITION COPY · 1864',w/2,530)});
      const volume=box(chamber,1.25,1.65,.22,new THREE.MeshStandardMaterial({map:cover,roughness:.92}),37,y+1.22,235,false);volume.rotation.x=-Math.PI/2;
      // Keep the reader's single-material contract; side UVs sample plain cloth, not stretched titles.
      const uv=volume.geometry.attributes?.uv;if(uv){for(let face=0;face<6;face++)if(face!==4)for(let v=0;v<4;v++)uv.setXY(face*4+v,.005,.005);uv.needsUpdate=true}
      volume.userData={type:'book',book,loaded:true,realCover:true,expeditionCopy:true,home:{parent:chamber,position:volume.position.clone(),quaternion:volume.quaternion.clone()}};interactables.push(volume);
      // A quiet side collection: no obstruction to the arrival route or return bell.
      if(companionBooks.length){
        box(chamber,1.8,.18,5.4,MAT.darkWood,33.2,y+1.05,234.4);
        for(const z of [232.2,236.6])box(chamber,1.3,1,.2,MAT.wood2,33.2,y+.5,z);
        collider(33.2,234.4,1.8,5.4,'Subterranean field library',y-.5,y+2);
        lamp(chamber,33.2,y+2.4,234.4,0,true);
        companionBooks.slice(0,3).forEach((entry,i)=>{
          const cover=canvasTexture((c,w,h)=>{
            c.fillStyle=entry.fieldColour;c.fillRect(0,0,w,h);c.strokeStyle='#c0a276';c.lineWidth=4;c.strokeRect(24,24,w-48,h-48);
            c.fillStyle='#c0a276';c.textAlign='center';c.font='18px Georgia';c.fillText('FIELD LIBRARY · BELOW GROUND',w/2,68);
            c.font='bold 32px Georgia';wrapText(c,entry.title,w/2,130,w-70,42);
            for(let layer=0;layer<7;layer++){c.beginPath();c.moveTo(45,300+layer*22);c.lineTo(w*.35,315+layer*20);c.lineTo(w*.65,290+layer*23);c.lineTo(w-45,310+layer*21);c.stroke()}
            c.font='italic 23px Georgia';wrapText(c,entry.author,w/2,485,w-70,28);c.font='15px Georgia';c.fillText('SUBTERRANEAN COLLECTION',w/2,550);
          });
          const copy=box(chamber,1.25,1.65,.22,new THREE.MeshStandardMaterial({map:cover,roughness:.92}),33.2,y+1.25,232.6+i*1.8,false);copy.rotation.x=-Math.PI/2;
          const uv=copy.geometry.attributes?.uv;if(uv){for(let face=0;face<6;face++)if(face!==4)for(let v=0;v<4;v++)uv.setXY(face*4+v,.005,.005);uv.needsUpdate=true}
          copy.userData={type:'book',book:entry,loaded:true,realCover:true,subterraneanCopy:true,home:{parent:chamber,position:copy.position.clone(),quaternion:copy.quaternion.clone()}};interactables.push(copy);
        });
      }
      rememberLights(group);scene.add(group);
      performanceZones.verneDescent={group,isNeeded:()=>opened&&(player.pos.x>29&&player.pos.x<45&&player.pos.z>5||player.pos.y<-40&&player.pos.z>220),active:true};
    }
    function interact(object){
      if(object===returnBell&&returnBell){if(returnTime===null){returnTime=0;returned=false;onBell()}return true}
      if(object===plate){notice(`“${SAKNUSSEMM_ENGLISH}” · Jules Verne, Journey to the Centre of the Earth`);return true}
      if(sea?.interact(object))return true;
      if(object!==panel)return false;build();opened=!opened;doorCollider.inactive=opened;panel.userData.action=opened?'CLOSE':'OPEN';return true
    }
    function clearLine(ray,target,distance){const blockers=solidMeshes.filter(m=>{let p=m;while(p){if(!p.visible)return false;p=p.parent}return true});const first=ray.intersectObjects(blockers,false)[0];return !first||first.object===target||first.distance>=distance-.04}
    function update(t,dt,reduced,sound){
      if(returnTime!==null){
        returnTime+=dt;
        const out=reduced?.12:.45,hold=.1,back=reduced?.12:.5;
        onFade(returnTime<out?returnTime/out:clamp(1-(returnTime-out-hold)/back,0,1));
        if(!returned&&returnTime>=out){returned=true;onReturn()}
        if(returnTime>=out+hold+back){returnTime=null;onFade(0)}
      }
      tickEntrance(t,dt);
      doorAngle=THREE.MathUtils.damp(doorAngle,opened?-Math.PI*.49:0,6,dt);pivot.rotation.y=doorAngle;
      const below=contains(player.pos.x,player.pos.z),depth=below?clamp(-player.pos.y/14,0,1):0;
      if(built){for(const s of segments)s.group.visible=below?Math.abs(player.pos.z-s.z)<(player.pos.z>234?46:30):opened&&s.z<30;
        for(const d of drops)d.mesh.position.y=d.y+2.7-(reduced?1.1:(t*.8+d.phase)%2.7);
        if(below){updateShaft(t,dt,reduced);updateGrit(dt);updateCrack();sea?.update(t,dt,reduced)}else crack.level=0;
        if(depth>.2&&t>nextDrip){nextDrip=t+2+Math.random()*5;if(!reduced)sound(700+Math.random()*450,.13,'sine',.035*depth)}
      }
      return depth;
    }
    return {floorAt,contains,build,interact,update,clearLine,open(){build();if(!opened)interact(panel)},get sea(){return sea},get shore(){return sea?.level||0},get travelling(){return !!sea?.travelling},tremor,group,panel,regions,strata:STRATA,get seaLevel(){return crack.level},get metres(){return built&&!sea?.surfaced&&contains(player.pos.x,player.pos.z)?Math.max(0,-player.pos.y):0},get built(){return built},get returning(){return returnTime!==null}};
  };
})();
