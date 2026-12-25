(function(){
  'use strict';

  window.createAfterDarkExpansion=function(options){
    const {refit=null,doorKit,THREE,scene,MAT,publicStone,publicParquet,player,camera,interactables,books,bookMaterial,canvasTexture,showNotice,playSample,sound,move,modelTemplate,isLowBandwidth,analytics}=options;
    const KEEP_WARM_SECONDS=20,PRELOAD_DISTANCE=8;
    const rooms={
      sorting:{key:'sorting',cx:-180,cz:-24,w:28,d:23,entrance:{x:-36.72,z:8.5,yaw:Math.PI/2},title:'The Sorting Room'},
      departures:{key:'departures',cx:-180,cz:28,w:32,d:26,entrance:{x:36.72,z:7.3,yaw:-Math.PI/2},title:'Cabinet of Travel & Expeditions'}
    };
    const roomStates=new Map(),blockers=[],animated=[],sharedGeometries={book:new THREE.BoxGeometry(.82,1.08,.14)};let currentTime=0;
    const emissiveAmber=new THREE.MeshStandardMaterial({color:0xe2b46b,emissive:0xb76d27,emissiveIntensity:2.1,roughness:.8});
    const twine=new THREE.MeshStandardMaterial({color:0x8d7550,roughness:1});
    const iron=new THREE.MeshStandardMaterial({color:0x17191a,metalness:.56,roughness:.55});

    const add=(geometry,material,x,y,z,parent)=>{const object=new THREE.Mesh(geometry,material);object.position.set(x,y,z);object.castShadow=false;object.receiveShadow=false;parent.add(object);return object};
    const box=(w,h,d,material,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
    const cylinder=(rt,rb,h,segments,material,x,y,z,parent)=>add(new THREE.CylinderGeometry(rt,rb,h,segments),material,x,y,z,parent);
    const mark=(object,data)=>{object.userData=data;interactables.push(object);return object};
    const block=(key,x,z,w,d)=>blockers.push({key,minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    const oldStone=publicStone,bluePlaster=publicStone;

    function paperTexture(title,subtitle='',width=760,height=170){
      return canvasTexture((ctx,w,h)=>{ctx.fillStyle='#d6c7a2';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#775c34';ctx.lineWidth=7;ctx.strokeRect(8,8,w-16,h-16);ctx.fillStyle='#34271b';ctx.textAlign='center';ctx.font='bold 38px Georgia';ctx.fillText(title,w/2,h*.44);if(subtitle){ctx.font='italic 24px Georgia';ctx.fillText(subtitle,w/2,h*.72)}},width,height);
    }

    function sign(parent,x,y,z,title,subtitle='',rotation=0,scale=1){
      const texture=paperTexture(title,subtitle),panel=add(new THREE.PlaneGeometry(3.2*scale,.72*scale),new THREE.MeshStandardMaterial({map:texture,roughness:.88}),x,y,z,parent);panel.rotation.y=rotation;return panel;
    }

    function addModel(parent,url,x,y,z,{height=2,rotation=0,fallback=[]}={}){
      if(isLowBandwidth())return;
      modelTemplate(url).then(template=>{
        const model=template.clone(true),initial=new THREE.Box3().setFromObject(model),size=initial.getSize(new THREE.Vector3()),scale=height/Math.max(size.y,.001);
        model.scale.setScalar(scale);model.rotation.y=rotation;model.updateMatrixWorld(true);
        const fitted=new THREE.Box3().setFromObject(model),center=fitted.getCenter(new THREE.Vector3());
        model.position.set(x-center.x,y-fitted.min.y,z-center.z);model.traverse(node=>{if(node.isMesh){node.castShadow=false;node.receiveShadow=false}});
        fallback.forEach(part=>part.visible=false);parent.add(model);
      }).catch(()=>{});
    }

    function roomShell(room,material){
      const root=room.root;
      box(room.w,.36,room.d,MAT.wood,room.cx,-.18,room.cz,root);const geometry=new THREE.PlaneGeometry(room.w-.35,room.d-.35),uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(room.w-.35)/37.8,uv.getY(i)*(room.d-.35)/61.8);const floorOverlay=add(geometry,publicParquet,room.cx,.006,room.cz,root);floorOverlay.rotation.x=-Math.PI/2;box(room.w-.7,2.1,.12,MAT.wood2,room.cx,1.05,room.cz-room.d/2+.34,root);box(room.w-.7,.13,.19,MAT.darkWood,room.cx,2.07,room.cz-room.d/2+.41,root);
      box(room.w,6,.42,material,room.cx,3,room.cz-room.d/2,root);
      box(.42,6,room.d,material,room.cx-room.w/2,3,room.cz,root);
      box(.42,6,room.d,material,room.cx+room.w/2,3,room.cz,root);
      box((room.w-3)/2,6,.42,material,room.cx-(room.w+3)/4,3,room.cz+room.d/2,root);
      box((room.w-3)/2,6,.42,material,room.cx+(room.w+3)/4,3,room.cz+room.d/2,root);
      box(3,1.98,.42,material,room.cx,5.01,room.cz+room.d/2,root);
      box(room.w,.28,room.d,new THREE.MeshStandardMaterial({color:0x25231f,roughness:.96}),room.cx,6.05,room.cz,root);
      const exitData={type:'after-dark-exit',room:room.key,title:'Return to the Grand Hall',author:'The warm light beneath the door remembers the way back.',action:'RETURN'};
      const exit=mark(box(2.55,4.25,.22,MAT.darkWood,room.cx,2.13,room.cz+room.d/2-.22,root),exitData);
      const lintel=mark(box(3,.18,.3,MAT.brass,room.cx,4.27,room.cz+room.d/2-.3,root),exitData);
      for(const x of [-1.43,1.43])box(.18,4.55,.3,MAT.brass,room.cx+x,2.28,room.cz+room.d/2-.3,root);
      return {exit,lintel};
    }

    function entrance(room,label,description){
      const group=new THREE.Group();group.position.set(room.entrance.x,0,room.entrance.z);group.rotation.y=room.entrance.yaw;scene.add(group);
      const data={type:'after-dark-entrance',room:room.key,title:label,author:description,action:'ENTER'};
      mark(box(2.45,4.15,.2,MAT.darkWood,0,2.08,0,group),data);
      for(const x of [-1.35,1.35])box(.17,4.5,.28,MAT.brass,x,2.25,.01,group);
      box(2.85,.18,.28,MAT.brass,0,4.42,.01,group);
      const plaque=mark(sign(group,0,3.2,.13,label,'',0,.72),data);plaque.material.emissive=new THREE.Color(0x3a210d);plaque.material.emissiveIntensity=.35;
      // Dress the entrance with a modelled door from the shared kit; the old slab becomes its hit target.
      if(doorKit){const hit=new THREE.MeshBasicMaterial({visible:false});for(const child of [...group.children]){if(!child.isMesh)continue;if(interactables.includes(child))child.material=hit;else child.visible=false}const chart=room.key==='departures';const kd=doorKit.build(group,{style:room.key==='sorting'?'painted':'walnut',width:2.3,height:3.5,label:chart?'':label,plain:chart});kd.group.position.z=.02;data.kit=kd;if(chart)chartLeaf(kd,data)}
      room.entranceGroup=group;
    }

    // The Departures door (20 December 2026, the owner's wish: it stood plain among the Verne engraving and the
    // descent). Its leaf is painted as an old chart of the world in two hemispheres, western over eastern, with dotted
    // tracks across the oceans, a compass rose, a ship under sail and a cartouche, DEPARTURES, with luggage labels pasted
    // at its corners. The coasts are the library's own (antipodes.js's ATHENAEUM_LAND); the tracks lead nowhere in
    // particular and are named for nothing. Drawn once, no light.
    function chartTexture(){
      return canvasTexture((c,W,H)=>{
        const paper=c.createLinearGradient(0,0,W,H);paper.addColorStop(0,'#e3d0a2');paper.addColorStop(1,'#cdb37c');c.fillStyle=paper;c.fillRect(0,0,W,H);
        for(let i=0;i<900;i++){c.fillStyle=`rgba(${110+(i*37)%60},${80+(i*13)%40},40,${.03+(i%7)*.006})`;c.fillRect((i*197)%W,(i*311)%H,2+(i%3),2+(i%4))}
        const edge=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.72);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,'rgba(70,40,10,.42)');c.fillStyle=edge;c.fillRect(0,0,W,H);
        c.strokeStyle='#5a3a1c';c.lineWidth=10;c.strokeRect(14,14,W-28,H-28);c.lineWidth=2;c.strokeRect(30,30,W-60,H-60);
        const LAND=window.ATHENAEUM_LAND||[],R=W*.255,rad=Math.PI/180;
        const hemisphere=(cx,cy,lon0)=>{
          const sea=c.createRadialGradient(cx-R*.3,cy-R*.3,R*.1,cx,cy,R);sea.addColorStop(0,'#d9d6b8');sea.addColorStop(1,'#a9b39a');
          c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fillStyle=sea;c.fill();c.clip();
          const at=(lon,lat)=>{const l=(lon-lon0)*rad,p=lat*rad;let x=Math.cos(p)*Math.sin(l),y=Math.sin(p);const z=Math.cos(p)*Math.cos(l);if(z<0){const n=Math.hypot(x,y)||1;x/=n;y/=n}return [cx+x*R,cy-y*R]};
          c.strokeStyle='rgba(90,60,30,.35)';c.lineWidth=1;
          for(let lon=lon0-90;lon<=lon0+90;lon+=30){c.beginPath();for(let lat=-90;lat<=90;lat+=5){const [x,y]=at(lon,lat);lat===-90?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
          for(let lat=-60;lat<=60;lat+=30){c.beginPath();for(let lon=lon0-90;lon<=lon0+90;lon+=5){const [x,y]=at(lon,lat);lon===lon0-90?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
          c.fillStyle='#d8bd84';c.strokeStyle='#6b4a26';c.lineWidth=1.6;
          for(const poly of LAND){if(!poly.some(([lon])=>Math.abs(((lon-lon0+540)%360)-180)<95))continue;c.beginPath();poly.forEach(([lon,lat],i)=>{const [x,y]=at(lon,lat);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();c.stroke()}
          c.restore();c.strokeStyle='#4a2e14';c.lineWidth=4;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R+7,0,Math.PI*2);c.stroke();
          return at;
        };
        const top=H*.215,bottom=H*.545,west=hemisphere(W/2,top,-90),east=hemisphere(W/2,bottom,90);
        // Tracks across the oceans, dotted, as voyages are on old charts.
        c.strokeStyle='#8e2a1c';c.lineWidth=2.6;c.setLineDash([7,6]);
        const track=(proj,pts)=>{c.beginPath();pts.forEach(([lon,lat],i)=>{const [x,y]=proj(lon,lat);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()};
        track(west,[[-8,50],[-30,44],[-50,38],[-68,30],[-75,22]]);track(west,[[-30,10],[-34,-10],[-48,-35],[-66,-56],[-90,-50],[-110,-30],[-140,-15]]);track(west,[[-150,-17],[-165,0],[-175,20]]);
        track(east,[[0,45],[-10,25],[-15,5],[5,-20],[20,-38],[45,-30],[70,-10],[90,5],[103,2]]);track(east,[[110,-10],[115,-40],[150,-45],[170,-40]]);track(east,[[60,15],[70,20]]);
        c.setLineDash([]);
        // A ship under sail between the hemispheres, and a compass rose.
        const ship=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#3a2414';c.beginPath();c.moveTo(-26,0);c.lineTo(26,0);c.lineTo(18,10);c.lineTo(-20,10);c.closePath();c.fill();c.fillRect(-1,-38,2,38);c.fillStyle='#efe2c0';c.strokeStyle='#3a2414';c.lineWidth=1.5;for(const [x0,y0,w,h] of [[-20,-32,17,26],[3,-36,17,30]]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+w*1.3,y0+h/2,x0,y0+h);c.lineTo(x0+w,y0+h);c.lineTo(x0+w,y0);c.closePath();c.fill();c.stroke()}c.restore()};
        ship(W*.8,(top+bottom)/2+4,1.15);
        const rose=(x,y,r)=>{c.save();c.translate(x,y);for(let i=0;i<16;i++){const big=i%4===0,mid=i%2===0,l=big?r:mid?r*.66:r*.42;c.rotate(Math.PI/8);c.fillStyle=i%2?'#7a1f14':'#3a2414';c.beginPath();c.moveTo(0,-l);c.lineTo(r*.09,0);c.lineTo(-r*.09,0);c.closePath();c.fill()}c.fillStyle='#c9a25a';c.beginPath();c.arc(0,0,r*.11,0,Math.PI*2);c.fill();c.fillStyle='#3a2414';c.font=`bold ${r*.28}px Georgia`;c.textAlign='center';c.fillText('N',0,-r-6);c.restore()};
        rose(W*.17,(top+bottom)/2+6,40);
        // The cartouche.
        const cy=H*.80;c.fillStyle='rgba(240,226,190,.95)';c.strokeStyle='#5a3a1c';c.lineWidth=4;c.beginPath();c.moveTo(W*.14,cy-62);c.quadraticCurveTo(W*.5,cy-86,W*.86,cy-62);c.lineTo(W*.9,cy);c.lineTo(W*.86,cy+62);c.quadraticCurveTo(W*.5,cy+86,W*.14,cy+62);c.lineTo(W*.1,cy);c.closePath();c.fill();c.stroke();
        c.lineWidth=1.5;c.strokeRect(W*.2,cy-48,W*.6,96);
        c.fillStyle='#3a2414';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('DEPARTURES',W/2,cy+6);
        c.font='italic 21px Georgia';c.fillText('voyages · expeditions · uncertain returns',W/2,cy+36);c.font='15px Georgia';c.fillText('FOR ALL PARTS',W/2,cy-28);
        // Luggage labels pasted at the corners, as on a trunk.
        const label=(x,y,rot,fill,text,sub)=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=fill;c.beginPath();c.ellipse(0,0,58,36,0,0,Math.PI*2);c.fill();c.strokeStyle='#f1e4c4';c.lineWidth=3;c.beginPath();c.ellipse(0,0,50,29,0,0,Math.PI*2);c.stroke();c.fillStyle='#f1e4c4';c.textAlign='center';c.font='bold 13px Georgia';c.fillText(text,0,-2);c.font='italic 11px Georgia';c.fillText(sub,0,14);c.restore()};
        label(W*.17,H*.93,-.18,'#7a1f14','NOT WANTED','on voyage');label(W*.83,H*.935,.14,'#1f3a5a','PASSENGER’S','luggage');
        label(W*.82,H*.06+30,.12,'#2f4a2a','CABIN','first class');
      },512,784);
    }
    function chartLeaf(kd,data){
      const tex=chartTexture(),face=new THREE.MeshStandardMaterial({map:tex,roughness:.7,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.14});
      const w=2.3-.16,h=3.5-.3,front=add(new THREE.PlaneGeometry(w,h),face,0,3.5/2,.058,kd.leaf);front.userData=data;kd.hits.push(front);interactables.push(front);
      for(const [x,y,bw,bh] of [[0,3.5-.13,w+.06,.05],[0,.17,w+.06,.05],[-w/2-.02,3.5/2,.05,h+.06],[w/2+.02,3.5/2,.05,h+.06]])box(bw,bh,.03,MAT.brass,x,y,.06,kd.leaf);
      doorKit.drawAfterPortal?.(kd.leaf);
    }

    function utilityShelf(room,x,z,rotation=0){
      const root=room.root,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;root.add(g);const parts=[];
      for(const y of [.3,1.35,2.4,3.45])parts.push(box(4.2,.14,.72,MAT.darkWood,0,y,0,g));
      for(const px of [-1.95,1.95])parts.push(box(.18,3.8,.72,MAT.wood2,px,1.9,0,g));
      // Stock the existing service shelves without adding individual draw calls per volume.
      const spines=new THREE.InstancedMesh(new THREE.BoxGeometry(.23,.78,.38),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.84}),44);
      const dummy=new THREE.Object3D(),colors=[0x493022,0x203c38,0x552b30,0x38405a,0x71512d];let spineCount=0;
      for(let row=0;row<4;row++)for(let slot=0;slot<11;slot++){
        if((row*3+slot)%7===0)continue;
        dummy.position.set(-1.55+slot*.31,[.3,1.35,2.4,3.45][row]+.46,.05);
        dummy.rotation.set(0,0,((slot+row)%3-1)*.025);dummy.updateMatrix();
        spines.setMatrixAt(spineCount,dummy.matrix);spines.setColorAt(spineCount,new THREE.Color(colors[(row*5+slot*3)%colors.length]));spineCount++;
      }
      spines.count=spineCount;spines.instanceMatrix.needsUpdate=true;g.add(spines);
      const width=Math.abs(Math.cos(rotation))*4.5+Math.abs(Math.sin(rotation))*.95,depth=Math.abs(Math.sin(rotation))*4.5+Math.abs(Math.cos(rotation))*.95;block(room.key,x,z,width,depth);
    }

    function crate(room,x,z,label,asset,rotation=0){
      const root=room.root,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;root.add(g);
      const fallback=[box(2.2,1.25,1.45,MAT.wood,0,.63,0,g)];for(const px of [-.9,.9])fallback.push(box(.12,1.3,1.5,MAT.darkWood,px,.65,0,g));
      const data={type:'after-dark-detail',title:label,author:'The handwriting changes halfway through the label.',action:'READ'};fallback.forEach(part=>mark(part,data));
      const tag=sign(g,0,.72,.735,label,'',0,.45);tag.userData=data;interactables.push(tag);
      addModel(g,`assets/polyhaven/models/${asset}/${asset}_1k.gltf`,0,0,0,{height:1.3,rotation:Math.PI,fallback});block(room.key,x,z,2.5,1.75);return g;
    }

    function placeBook(room,book,x,y,z,rotation=0,tilt=-.35){
      if(!book)return null;const mesh=add(sharedGeometries.book,bookMaterial(book),x,y,z,room.root);mesh.rotation.order='YXZ';mesh.rotation.y=rotation;mesh.rotation.x=tilt;mesh.rotation.z=Math.sin(book.id)*.07;mesh.userData={type:'book',book,loaded:false,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:room.root}};interactables.push(mesh);return mesh;
    }

    function slip(room,x,z,text,rotation=0){
      const texture=paperTexture(text,'',500,110),paper=add(new THREE.PlaneGeometry(1.45,.42),new THREE.MeshStandardMaterial({map:texture,roughness:1,side:THREE.DoubleSide}),x,1.38,z,room.root);paper.rotation.set(-Math.PI/2,0,rotation);mark(paper,{type:'after-dark-detail',title:text,author:'A sorting hand added no date and no initials.',action:'READ'});
    }

    function buildSorting(room){
      roomShell(room,oldStone);sign(room.root,room.cx,4.65,room.cz-room.d/2+.23,'THE SORTING ROOM','Staff may disagree with the catalogue',0,1.05);
      utilityShelf(room,room.cx-9.5,room.cz-7,0);utilityShelf(room,room.cx-4.7,room.cz-7,0);utilityShelf(room,room.cx+9.6,room.cz-4.8,-Math.PI/2);
      crate(room,room.cx-8.8,room.cz+5.8,'RETURNED WITHOUT EXPLANATION','CheeseBox_01',.08);
      crate(room,room.cx+7.6,room.cz+5.6,'SHELF UNKNOWN','wooden_crate_01',-.11);
      crate(room,room.cx+8.8,room.cz-.8,'DO NOT RE-SHELVE','wooden_crate_02',.06);
      const deskX=room.cx+4.2,deskZ=room.cz-6.3;box(4.4,.22,2.1,MAT.darkWood,deskX,1.35,deskZ,room.root);for(const dx of [-1.8,1.8])for(const dz of [-.75,.75])box(.2,1.3,.2,MAT.wood2,deskX+dx,.65,deskZ+dz,room.root);block(room.key,deskX,deskZ,4.7,2.4);
      cylinder(.3,.52,.48,12,MAT.brass,deskX-1.45,1.63,deskZ,room.root);cylinder(.24,.5,.55,12,emissiveAmber,deskX-1.45,2.08,deskZ,room.root);const lamp=new THREE.PointLight(0xffbd72,7,8,2);lamp.position.set(deskX-1.45,2.6,deskZ);lamp.castShadow=false;room.root.add(lamp);
      const trolleyX=room.cx-1.8,trolleyZ=room.cz+1.3;box(3.6,.18,1.1,MAT.darkWood,trolleyX,1.2,trolleyZ,room.root);box(3.6,.18,1.1,MAT.darkWood,trolleyX,.35,trolleyZ,room.root);for(const dx of [-1.65,1.65])box(.15,1.2,.9,iron,trolleyX+dx,.72,trolleyZ,room.root);for(const dx of [-1.65,1.65])for(const dz of [-.35,.35]){const wheel=cylinder(.18,.18,.1,12,iron,trolleyX+dx,.13,trolleyZ+dz,room.root);wheel.rotation.x=Math.PI/2}block(room.key,trolleyX,trolleyZ,4,1.45);
      const ladderFallback=[box(.22,4.6,.18,MAT.wood,room.cx+11.2,2.3,room.cz-7.4,room.root),box(.22,4.6,.18,MAT.wood,room.cx+9.9,2.3,room.cz-7.4,room.root)];for(let i=0;i<8;i++)ladderFallback.push(box(1.35,.11,.18,MAT.wood,room.cx+10.55,.45+i*.52,room.cz-7.4,room.root));addModel(room.root,'assets/polyhaven/models/wooden_ladder_02/wooden_ladder_02_1k.gltf',room.cx+10.55,0,room.cz-7.4,{height:4.6,rotation:.04,fallback:ladderFallback});
      const truckFallback=[box(.12,2.4,1.1,iron,room.cx-10.8,1.2,room.cz+1.5,room.root),box(1.15,.12,1.1,iron,room.cx-10.25,.18,room.cz+1.5,room.root)];addModel(room.root,'assets/polyhaven/models/hand_truck/hand_truck_1k.gltf',room.cx-10.5,0,room.cz+1.5,{height:2.5,rotation:Math.PI/2,fallback:truckFallback});block(room.key,room.cx-10.4,room.cz+1.5,1.7,1.8);
      // A half-finished shift leaves labelled trays and incoming volumes on the trolley and desk.
      const trayX=room.cx-1.8,trayZ=room.cz+1.3;
      for(const [i,label] of ['TO BE RETURNED','UNCATALOGUED','KEEP FOR THE LIBRARIAN'].entries()){
        const z=trayZ-.35+i*.32;
        box(2.7,.08,.27,MAT.wood2,trayX,1.33,z,room.root);
        const ticket=sign(room.root,trayX,1.43,z+.12,label,'',0,.33);
        mark(ticket,{type:'after-dark-detail',trailEvent:label==='KEEP FOR THE LIBRARIAN'?'sorting-slip':null,title:label,author:'The sorting hand has not finished this pile.',action:'READ'});
      }
      for(let i=0;i<6;i++){const volume=box(.42,.55,.11,[MAT.green,MAT.fabric,MAT.wood2][i%3],deskX-1.2+i*.38,1.73,deskZ+.25,room.root);volume.rotation.y=(i%2?-.12:.09)}
      const stringLine=add(new THREE.TorusGeometry(.65,.025,6,28),twine,room.cx+1.3,.04,room.cz+6.8,room.root);stringLine.rotation.x=Math.PI/2;
      const roomBooks=books.filter(book=>book.room==='sorting');const spots=[[-7,1.52,-6.2,.15],[-4.8,1.32,1.1,-.8],[-1.4,1.42,1.3,.15],[1.7,.72,5.9,-.35],[4.1,1.58,-6.1,.4],[7.4,1.48,5.5,-.25],[9.2,.82,-.6,.8],[-8.5,.74,5.6,-.4],[3.2,.67,3.5,.22],[-9,2.96,-7,.12],[-4.2,2.96,-7,-.08],[5.7,1.95,-6.7,.1]];roomBooks.forEach((book,index)=>{const p=spots[index%spots.length];placeBook(room,book,room.cx+p[0],p[1],room.cz+p[2],p[3],index%3===0?-.48:-.28)});
      slip(room,room.cx-3.5,room.cz+4.2,'Found in the rain',.12);slip(room,room.cx+4.3,room.cz-5.8,'Reader never returned',-.08);slip(room,room.cx+7.4,room.cz+5.2,'Catalogue disagrees',.04);
      for(let i=0;i<55;i++){const mote=add(new THREE.SphereGeometry(.014,4,3),new THREE.MeshBasicMaterial({color:0xc9b78d,transparent:true,opacity:.3}),room.cx-room.w/2+1+Math.random()*(room.w-2),.4+Math.random()*4.8,room.cz-room.d/2+1+Math.random()*(room.d-2),room.root);animated.push({kind:'dust',mesh:mote,room,phase:Math.random()*9})}
    }

    function mapTable(room,x,z){
      box(5.4,.22,2.8,MAT.darkWood,x,1.28,z,room.root);for(const dx of [-2.25,2.25])for(const dz of [-1.05,1.05])box(.2,1.22,.2,MAT.wood2,x+dx,.61,z+dz,room.root);block(room.key,x,z,5.7,3.1);
      const map=add(new THREE.PlaneGeometry(3.8,1.75),new THREE.MeshStandardMaterial({map:paperTexture('SOUNDINGS & ROUTES','notations continue beyond the paper',900,420),roughness:1,side:THREE.DoubleSide}),x,1.41,z,room.root);map.rotation.x=-Math.PI/2;
      for(const dx of [-1.65,1.65]){const roll=cylinder(.09,.09,1.9,10,MAT.paper,x+dx,1.49,z,room.root);roll.rotation.x=Math.PI/2}
    }

    function travelShelf(room,x,z,rotation=0){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;room.root.add(g);for(const y of [.25,1.42,2.58,3.74])box(5.5,.15,.64,MAT.darkWood,0,y,0,g);for(const px of [-2.6,2.6])box(.2,4.1,.65,MAT.wood2,px,2,0,g);const width=Math.abs(Math.cos(rotation))*5.8+Math.abs(Math.sin(rotation))*.9,depth=Math.abs(Math.sin(rotation))*5.8+Math.abs(Math.cos(rotation))*.9;block(room.key,x,z,width,depth);
    }

    // The Departures hall (20 December 2026, the owner's wish: it held twelve books on two tables and added little): the
    // departure hall of a steamship line of about 1900, after hours. Five cases by part of the world (the shelves
    // `departures-*` in data/new-books.js), a booking counter under a board of sailings taken from the books, a clock,
    // benches (seats), posters, trunks, and an unclaimed trunk that holds the one book whose author never left. The
    // twelve books stay on the map tables. No light added (the lantern was here already).
    const DEPARTURE_CASES=[
      {key:'departures-europe',title:'EUROPE',sub:'by rail and steamer',own:[534]},
      {key:'departures-east',title:'THE EAST',sub:'by way of Suez'},
      {key:'departures-africa',title:'AFRICA',sub:'the coast and the interior'},
      {key:'departures-americas',title:'THE AMERICAS',sub:'by the Atlantic packet'},
      {key:'departures-world',title:'ROUND THE WORLD',sub:'and home again',own:[103]}
    ];
    // Every sailing on the board is in a book in this hall, except the Jane Guy's, which is in Poe.
    const SAILINGS=[
      ['PILGRIM','Boston','California, round the Horn','1834','Mr Dana before the mast'],
      ['BEAGLE','Plymouth','Round the world','1831','Mr Darwin aboard'],
      ['QUAKER CITY','New York','Europe & the Holy Land','1867','Pilgrims; Mr Twain'],
      ['FRAM','Christiania','Into the ice','1893','Drifting north'],
      ['SPRAY','Boston','Round the world','1895','Captain alone'],
      ['TERRA NOVA','Cardiff','Antarctica','1910','Wintering, Cape Evans'],
      ['ENDURANCE','Plymouth','Antarctica','1914','All hands saved'],
      ['JANE GUY','Liverpool','The South Seas','—','NOT EXPECTED']
    ];
    const TRUNK_KEY='athenaeum-departures-trunk',arrivals=options.arrivals||(()=>[]),findBook=options.findBook||(()=>null),registerSeat=options.registerSeat||null;
    const trunkFound=()=>{try{return localStorage.getItem(TRUNK_KEY)==='1'||/[?&]trunk\b/.test(location.search)}catch(error){return false}};
    function caseBooks(def){const list=[];for(const id of def.own||[]){const book=findBook(id);if(book)list.push(book)}for(const book of arrivals(def.key))if(!list.includes(book))list.push(book);return list.slice(0,15)}
    function shelveBook(group,book,x,y,z){
      const mesh=add(sharedGeometries.book,bookMaterial(book),x,y,z,group);mesh.rotation.order='YXZ';mesh.rotation.x=-.1;mesh.rotation.z=Math.sin(book.id)*.015;
      mesh.userData={type:'book',book,loaded:false,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:group}};interactables.push(mesh);return mesh;
    }
    function departureCase(room,x,z,rotation,def){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;room.root.add(g);
      const TIERS=[.25,1.5,2.75,4];for(const y of TIERS)box(5.5,.12,.78,MAT.darkWood,0,y,0,g);for(const px of [-2.68,2.68])box(.16,4.2,.82,MAT.wood2,px,2.06,0,g);
      box(5.36,4,.04,new THREE.MeshStandardMaterial({color:0x2a1d14,roughness:.95}),0,2.1,-.37,g);box(5.8,.16,.9,MAT.wood2,0,4.14,.02,g);
      const label=sign(g,0,4.5,.12,def.title,def.sub,0,.62);label.userData.caseLabel=def.key;
      const list=caseBooks(def),rows=[[],[],[]];list.forEach((book,i)=>rows[Math.min(2,Math.floor(i/5))].push(book));
      // Covers face out, five a tier: the middle tier first, then the one below, then the top.
      [[1,TIERS[1]],[0,TIERS[0]],[2,TIERS[2]]].forEach(([row,y],index)=>{const books=rows[index];books.forEach((book,i)=>shelveBook(g,book,(i-(books.length-1)/2)*1,y+.06+.54,.06))});
      // The rest of each tier is filled with plain spines, one InstancedMesh a case.
      const spots=[];[0,1,2].forEach(tier=>{const used=rows[[1,0,2].indexOf(tier)]?.length||0,y=TIERS[tier]+.06;let px=-2.5;const clear=used?(used-1)/2+.5:-1;while(px<2.5){const w=.1+Math.abs(Math.sin(px*7.1+tier))*.08,h=.72+Math.abs(Math.sin(px*3.3+tier*2))*.3;if(Math.abs(px+w/2)>clear)spots.push([px+w/2,y+h/2,w,h]);px+=w+.012}});
      const fill=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,.55),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),spots.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();
      const tones=[0x5b2a22,0x2f4234,0x6a4a2a,0x23324a,0x4a3b30,0x7a5a36,0x3c2a3e];spots.forEach(([sx,sy,w,h],i)=>{m.compose(new THREE.Vector3(sx,sy,-.08),q,new THREE.Vector3(w,h,1));fill.setMatrixAt(i,m);fill.setColorAt(i,c.setHex(tones[i%tones.length]))});g.add(fill);
      const width=Math.abs(Math.cos(rotation))*5.9+Math.abs(Math.sin(rotation))*1.05,depth=Math.abs(Math.sin(rotation))*5.9+Math.abs(Math.cos(rotation))*1.05;block(room.key,x,z,width,depth);
      return list;
    }
    function boardTexture(){
      return canvasTexture((ctx,w,h)=>{
        ctx.fillStyle='#14161a';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#b48a45';ctx.lineWidth=10;ctx.strokeRect(6,6,w-12,h-12);
        ctx.fillStyle='#e8dcb8';ctx.textAlign='center';ctx.font='bold 52px Georgia';ctx.fillText('SAILINGS',w/2,70);ctx.font='italic 24px Georgia';ctx.fillStyle='#c7b78f';ctx.fillText('from the books on these shelves',w/2,104);
        const cols=[36,236,410,800,900];ctx.textAlign='left';ctx.font='bold 22px Georgia';ctx.fillStyle='#b48a45';['VESSEL','FROM','FOR','SAILED','REMARKS'].forEach((t,i)=>ctx.fillText(t,cols[i],146));
        ctx.font='22px "Courier New", monospace';SAILINGS.forEach((row,r)=>{const y=190+r*42;ctx.fillStyle='rgba(255,255,255,.04)';if(r%2)ctx.fillRect(24,y-30,w-48,42);row.forEach((t,i)=>{ctx.fillStyle=i===4&&t==='NOT EXPECTED'?'#d8644a':'#efe6c8';ctx.fillText(t,cols[i],y)})});
      },1280,540);
    }
    function posterTexture(kind){
      return canvasTexture((ctx,w,h)=>{
        const sky=ctx.createLinearGradient(0,0,0,h*.62);sky.addColorStop(0,kind?'#e7b86a':'#20374c');sky.addColorStop(1,kind?'#f3dca2':'#6a8aa0');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
        ctx.fillStyle=kind?'#c99b52':'#1c3550';ctx.fillRect(0,h*.62,w,h*.38);
        if(kind){ctx.fillStyle='#a7743a';ctx.beginPath();ctx.moveTo(w*.18,h*.62);ctx.lineTo(w*.38,h*.36);ctx.lineTo(w*.58,h*.62);ctx.fill();ctx.fillStyle='#8f6230';ctx.beginPath();ctx.moveTo(w*.5,h*.62);ctx.lineTo(w*.64,h*.44);ctx.lineTo(w*.78,h*.62);ctx.fill();ctx.fillStyle='#3c5a3a';ctx.fillRect(w*.83,h*.4,10,h*.22);for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(w*.835+Math.cos(i*1.3)*38,h*.4+Math.sin(i*1.3)*10,40,10,i*1.3,0,Math.PI*2);ctx.fill()}
          ctx.fillStyle='#f6ecd0';ctx.fillRect(0,h*.66,w,6)}
        else{ctx.fillStyle='#e9e2cf';ctx.beginPath();ctx.moveTo(w*.12,h*.56);ctx.lineTo(w*.88,h*.56);ctx.lineTo(w*.8,h*.64);ctx.lineTo(w*.18,h*.64);ctx.fill();ctx.fillStyle='#1b1b1b';ctx.fillRect(w*.14,h*.535,w*.72,h*.03);ctx.fillStyle='#e9e2cf';ctx.fillRect(w*.3,h*.47,w*.34,h*.07);
          ctx.fillStyle='#b9472f';for(const fx of [.38,.5])ctx.fillRect(w*fx,h*.36,w*.06,h*.12);ctx.fillStyle='rgba(60,60,60,.5)';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(w*(.47-i*.06),h*(.32-i*.035),18+i*7,0,Math.PI*2);ctx.fill()}
          ctx.fillStyle='#f3e9c4';ctx.beginPath();ctx.arc(w*.78,h*.18,26,0,Math.PI*2);ctx.fill()}
        ctx.fillStyle='rgba(20,14,8,.82)';ctx.fillRect(0,h*.72,w,h*.28);ctx.fillStyle='#f3e6c2';ctx.textAlign='center';
        ctx.font='bold 44px Georgia';ctx.fillText(kind?'TO EGYPT & THE NILE':'THE LIBRARY LINE',w/2,h*.79);ctx.font='italic 26px Georgia';ctx.fillText(kind?'Alexandria · Cairo · the Cataracts':'to all parts of the page',w/2,h*.85);
        ctx.font='20px Georgia';ctx.fillText(kind?'Dahabeahs by arrangement at Cairo':'Sailings nightly · passengers’ books carried free',w/2,h*.92);
        ctx.strokeStyle='#d7b46a';ctx.lineWidth=8;ctx.strokeRect(4,4,w-8,h-8);
      },512,740);
    }
    function labelTexture(top,bottom,colour){
      return canvasTexture((ctx,w,h)=>{ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(w/2,h/2,w/2-4,h/2-4,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f1e3be';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#f6ebcc';ctx.textAlign='center';ctx.font='bold 30px Georgia';ctx.fillText(top,w/2,h*.48);ctx.font='italic 20px Georgia';ctx.fillText(bottom,w/2,h*.72)},256,160);
    }
    function luggageLabel(parent,x,y,z,top,bottom,colour,rotation=0,scale=.5){const plane=add(new THREE.PlaneGeometry(.64*scale*2,.4*scale*2),new THREE.MeshStandardMaterial({map:labelTexture(top,bottom,colour),roughness:.9,transparent:true,alphaTest:.5}),x,y,z,parent);plane.rotation.y=rotation;return plane}
    function trunkBody(parent,x,y,z,w,h,d,colour,rotation=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);const leather=new THREE.MeshStandardMaterial({color:colour,roughness:.8});box(w,h,d,leather,0,h/2,0,g);for(const dx of [-w*.32,w*.32])box(.07,h+.02,d+.02,MAT.wood2,dx,h/2,0,g);for(const dy of [.06,h-.06])box(w+.02,.05,d+.02,MAT.brass,0,dy,0,g);return g}
    function buildCounter(room){
      const x=room.cx+room.w/2-3.1,z0=room.cz-3,wood=MAT.darkWood;
      box(1,1.1,8.2,wood,x,.55,z0,room.root);box(1.25,.08,8.4,MAT.wood2,x,1.14,z0,room.root);
      for(const dz of [-4.05,-1.35,1.35,4.05])box(.18,1.3,.18,MAT.wood2,x-.1,1.83,z0+dz,room.root);box(.3,.16,8.4,MAT.wood2,x-.1,2.56,z0,room.root);
      const grille=new THREE.MeshStandardMaterial({map:canvasTexture((ctx,w,h)=>{ctx.clearRect(0,0,w,h);ctx.strokeStyle='#c59a4b';ctx.lineWidth=6;for(let i=0;i<=16;i++){ctx.beginPath();ctx.moveTo(8+i*(w-16)/16,0);ctx.lineTo(8+i*(w-16)/16,h);ctx.stroke()}ctx.lineWidth=10;ctx.strokeRect(5,5,w-10,h-10);ctx.beginPath();ctx.moveTo(0,h*.4);ctx.lineTo(w,h*.4);ctx.stroke();ctx.clearRect(w*.32,h*.8,w*.36,h*.2)},256,192),transparent:true,alphaTest:.4,metalness:.5,roughness:.4,side:THREE.DoubleSide});
      [['TICKETS',-2.7],['BAGGAGE',0],['ENQUIRIES',2.7]].forEach(([t,dz])=>{const g=add(new THREE.PlaneGeometry(2.4,1.25),grille,x-.12,1.84,z0+dz,room.root);g.rotation.y=-Math.PI/2;sign(room.root,x-.27,2.82,z0+dz,t,'',-Math.PI/2,.5)});
      box(.04,2,8.2,new THREE.MeshStandardMaterial({color:0x2c2117,roughness:.9}),room.cx+room.w/2-.25,2.1,z0,room.root);
      const rack=add(new THREE.PlaneGeometry(3.2,1.4),new THREE.MeshStandardMaterial({map:canvasTexture((ctx,w,h)=>{ctx.fillStyle='#3a2a1c';ctx.fillRect(0,0,w,h);const tc=['#d9c9a0','#b7cfa8','#e0b4a0','#a8bfd6'];for(let r=0;r<5;r++)for(let c=0;c<16;c++){const x=10+c*31,y=10+r*50;ctx.fillStyle='#1d140c';ctx.fillRect(x,y,27,44);ctx.fillStyle=tc[(r*3+c)%4];ctx.fillRect(x+3,y+10,21,34)}},512,260),roughness:.9}),room.cx+room.w/2-.28,1.9,z0,room.root);rack.rotation.y=-Math.PI/2;
      const bellBase=cylinder(.13,.15,.04,18,iron,x-.25,1.2,z0,room.root),bell=add(new THREE.SphereGeometry(.12,16,8,0,Math.PI*2,0,Math.PI/2),MAT.brass,x-.25,1.22,z0,room.root);cylinder(.015,.015,.06,6,MAT.brass,x-.25,1.37,z0,room.root);
      const bellData={type:'departures-bell',title:'The bell on the counter',author:'Ring for the clerk',action:'RING'};mark(bell,bellData);mark(bellBase,bellData);
      const boardMap=boardTexture(),board=add(new THREE.PlaneGeometry(5.7,2.4),new THREE.MeshStandardMaterial({map:boardMap,emissiveMap:boardMap,emissive:0xffffff,emissiveIntensity:.5,roughness:.7}),room.cx+room.w/2-.28,4.5,z0,room.root);board.rotation.y=-Math.PI/2;box(.04,2.6,5.95,MAT.wood2,room.cx+room.w/2-.25,4.5,z0,room.root);
      mark(board,{type:'after-dark-detail',title:'The board of sailings',author:'Every sailing on the board is in a book in this hall: Dana’s Pilgrim, Darwin’s Beagle, Twain’s Quaker City, Nansen’s Fram, Slocum’s Spray, Scott’s Terra Nova, Shackleton’s Endurance. Except the Jane Guy, which is in Poe, and is not expected.',action:'READ'});
      block(room.key,x+.9,z0,2.9,8.6);
    }
    function buildClock(room){
      const x=room.cx,z=room.cz-5.6,y=4.75,g=new THREE.Group();g.position.set(x,y,z);room.root.add(g);
      cylinder(.025,.025,1.1,6,iron,0,.6,0,g);const rim=add(new THREE.CylinderGeometry(.62,.62,.2,32),MAT.brass,0,0,0,g);rim.rotation.x=Math.PI/2;
      const face=canvasTexture((ctx,w,h)=>{ctx.fillStyle='#f1e8cf';ctx.beginPath();ctx.arc(w/2,h/2,w/2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1e1a14';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 34px Georgia';for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;ctx.fillText(['I','II','III','IIII','V','VI','VII','VIII','IX','X','XI','XII'][i-1],w/2+Math.sin(a)*w*.38,h/2-Math.cos(a)*h*.38)}ctx.font='italic 18px Georgia';ctx.fillText('THE LIBRARY LINE',w/2,h*.68)},256,256);
      const hands=[];for(const side of [1,-1]){const f=add(new THREE.CircleGeometry(.56,32),new THREE.MeshStandardMaterial({map:face,roughness:.6}),0,0,side*.105,g);if(side<0)f.rotation.y=Math.PI;
        for(const [len,wid] of [[.3,.04],[.46,.025]]){const pivot=new THREE.Group();pivot.position.z=side*.115;if(side<0)pivot.rotation.y=Math.PI;g.add(pivot);const hand=new THREE.Group();pivot.add(hand);box(wid,len,.01,iron,0,len/2-.04,0,hand);hands.push({hand,len})}}
      room.clockHands=hands;mark(rim,{type:'after-dark-detail',title:'The clock',author:'It keeps the reader’s own time, which is the only time a departure hall after hours has.',action:'READ'});
    }
    function setClock(room){const hands=room.clockHands;if(!hands)return;const now=new Date(),mins=now.getMinutes()+now.getSeconds()/60,hrs=(now.getHours()%12)+mins/60;hands.forEach(({hand,len})=>{hand.rotation.z=-(len<.4?hrs/12:mins/60)*Math.PI*2})}
    function bench(room,x,z,yaw){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;room.root.add(g);const parts=[];
      for(let i=0;i<4;i++)parts.push(box(3,.05,.12,MAT.wood,0,.5,-.2+i*.14,g));for(let i=0;i<3;i++){const slat=box(3,.1,.04,MAT.wood,0,.72+i*.17,.33,g);slat.rotation.x=-.12;parts.push(slat)}
      for(const dx of [-1.35,1.35]){parts.push(box(.06,.5,.6,iron,dx,.25,.05,g));parts.push(box(.06,.62,.06,iron,dx,.86,.34,g));parts.push(box(.06,.05,.5,iron,dx,.7,.05,g))}
      const ids=books.filter(book=>book.room==='departures').map(book=>book.id).concat(...DEPARTURE_CASES.map(def=>arrivals(def.key).map(book=>book.id)));
      registerSeat?.(parts,g,new THREE.Vector3(0,1.1,0),yaw,{title:'A bench in the departure hall',author:'Sit and wait for a sailing with one of the travellers’ books.',bookIds:ids});
      block(room.key,x,z,Math.abs(Math.cos(yaw))*3.1+Math.abs(Math.sin(yaw))*.8,Math.abs(Math.sin(yaw))*3.1+Math.abs(Math.cos(yaw))*.8);
    }
    function buildTrunk(room){
      const x=room.cx+6.4,z=room.cz+9.4,g=trunkBody(room.root,x,0,z,1.7,.82,.95,0x3b2a1d);
      const inside=add(new THREE.PlaneGeometry(1.6,.85),new THREE.MeshStandardMaterial({color:0x6b2f2a,roughness:1}),0,.83,0,g);inside.rotation.x=-Math.PI/2;
      const hinge=new THREE.Group();hinge.position.set(0,.82,.475);g.add(hinge);const lid=new THREE.Group();hinge.add(lid);
      box(1.72,.16,.97,new THREE.MeshStandardMaterial({color:0x3b2a1d,roughness:.8}),0,.08,-.485,lid);for(const dx of [-.55,.55])box(.07,.18,.99,MAT.wood2,dx,.08,-.485,lid);
      const paper=add(new THREE.PlaneGeometry(1.56,.86),new THREE.MeshStandardMaterial({map:canvasTexture((ctx,w,h)=>{
        ctx.fillStyle='#d9c7a0';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(140,90,60,.25)';for(let i=0;i<w;i+=18){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke()}
        ctx.fillStyle='#5a3a26';ctx.fillRect(0,h*.78,w,h*.22);ctx.fillStyle='#7a2e2a';ctx.fillRect(w*.08,h*.45,w*.18,h*.33);ctx.fillRect(w*.06,h*.36,w*.04,h*.3);ctx.fillRect(w*.24,h*.36,w*.04,h*.3);
        ctx.fillStyle='#e8e0cc';ctx.fillRect(w*.62,h*.5,w*.3,h*.22);ctx.fillStyle='#4a3020';ctx.fillRect(w*.6,h*.32,w*.03,h*.46);ctx.fillRect(w*.91,h*.42,w*.03,h*.36);
        ctx.strokeStyle='#8a6a3a';ctx.lineWidth=6;ctx.strokeRect(w*.38,h*.14,w*.16,h*.2);ctx.fillStyle='#8aa0a8';ctx.fillRect(w*.39,h*.155,w*.14,h*.17);
        ctx.fillStyle='#e9dfcc';ctx.beginPath();ctx.ellipse(w*.42,h*.82,w*.06,h*.05,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(w*.47,h*.79,h*.04,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#3a2a1c';ctx.font='italic 22px Georgia';ctx.textAlign='center';ctx.fillText('my room, which is not large',w/2,h*.08+14)},512,280),roughness:.95}),0,-.006,-.485,lid);paper.rotation.set(Math.PI/2,0,Math.PI);
      box(.16,.1,.05,MAT.brass,0,.72,-.49,g);
      const tag=luggageLabel(g,-.45,.45,-.48,'UNCLAIMED','passenger did not sail','#6d2e24',Math.PI,.42);
      const data={type:'departures-trunk',title:'An unclaimed trunk',author:'Held since the spring of 1790. The passenger never left his room.',action:'OPEN',hinge};
      g.traverse(part=>{if(part.isMesh)mark(part,data)});mark(tag,data);room.trunk=data;
      block(room.key,x,z,1.9,1.15);
      if(trunkFound()){hinge.rotation.x=1.95;data.open=true;trunkBook(room)}
    }
    function trunkBook(room){
      if(room.trunkBook)return;const book=arrivals('departures-trunk')[0];if(!book)return;const x=room.cx+6.4,z=room.cz+9.4;
      const rug=box(1.2,.05,.7,new THREE.MeshStandardMaterial({color:0x5a6a4a,roughness:1}),x,.86,z,room.root);
      const mesh=placeBook(room,book,x+.1,.96,z,.2,-Math.PI/2);room.trunkBook=mesh;
    }
    function openTrunk(room){
      const data=room.trunk;if(!data)return;
      if(data.open){showNotice('A travelling rug, a room papered inside the lid, and A Journey Round My Room. The passenger never needed to sail.',6);return}
      data.open=true;animated.push({kind:'lid',mesh:data.hinge,room,phase:0});playSample?.('doorOpen',.5,1.3);
      const first=!trunkFound();try{localStorage.setItem(TRUNK_KEY,'1')}catch(error){}
      setTimeout(()=>{trunkBook(room);showNotice('Inside the lid someone has papered a small room: an armchair, a bed, a picture, a dog. Wrapped in a travelling rug, A Journey Round My Room: Xavier de Maistre’s forty-two days in his room in Turin, in 1790.',9)},900);
      if(first)analytics?.track('Secret Found',{secret:'departures-trunk'});
    }
    function buildDepartures(room){
      roomShell(room,bluePlaster);sign(room.root,room.cx,4.72,room.cz-room.d/2+.23,'DEPARTURES','Voyages, expeditions & disputed horizons',0,1.2);
      const north=room.cz-room.d/2+.72;[room.cx-10,room.cx-3.4,room.cx+3.4,room.cx+10].forEach((x,i)=>departureCase(room,x,north,0,DEPARTURE_CASES[i]));
      departureCase(room,room.cx-room.w/2+.72,room.cz-3.2,Math.PI/2,DEPARTURE_CASES[4]);
      buildCounter(room);buildClock(room);setClock(room);
      bench(room,room.cx-5,room.cz-6,0);bench(room,room.cx+5,room.cz-6,0);
      for(const [z,kind] of [[room.cz-9,0],[room.cz+3.6,1]]){const poster=add(new THREE.PlaneGeometry(1.7,2.46),new THREE.MeshStandardMaterial({map:posterTexture(kind),roughness:.85}),room.cx-room.w/2+.26,2.7,z,room.root);poster.rotation.y=Math.PI/2;box(.04,2.62,1.86,MAT.wood2,room.cx-room.w/2+.23,2.7,z,room.root);
        mark(poster,{type:'after-dark-detail',title:'A shipping poster',author:kind?'A poster for the Nile, drawn by the library. Amelia Edwards went up by dahabeah in 1873; her book is in the case for the East.':'The Library Line, drawn by the library: there is no such company, and it sails every night.',action:'LOOK'})}
      mapTable(room,room.cx-4.2,room.cz+2.2);mapTable(room,room.cx+4.2,room.cz+2.2);
      const windowMat=new THREE.MeshStandardMaterial({color:0x172934,emissive:0x142f3e,emissiveIntensity:.5,roughness:.2});for(const x of [room.cx-7,room.cx+7]){box(4.2,4.2,.08,windowMat,x,3.15,room.cz+room.d/2-.25,room.root);for(const dx of [-2.05,0,2.05])box(.08,4.35,.1,MAT.brass,x+dx,3.15,room.cz+room.d/2-.31,room.root);box(4.25,.08,.1,MAT.brass,x,3.15,room.cz+room.d/2-.31,room.root)}
      const lantern=cylinder(.38,.48,.72,12,MAT.brass,room.cx,2.05,room.cz-1.8,room.root);cylinder(.28,.34,.65,12,emissiveAmber,room.cx,2.08,room.cz-1.8,room.root);cylinder(.02,.02,3.4,6,iron,room.cx,4.1,room.cz-1.8,room.root);const lanternLight=new THREE.PointLight(0xffba69,8,11,2);lanternLight.position.set(room.cx,2.65,room.cz-1.8);lanternLight.castShadow=false;room.root.add(lanternLight);
      const compassFallback=[cylinder(.85,.85,.12,28,MAT.brass,room.cx-4.2,1.52,room.cz+2.2,room.root)];addModel(room.root,'assets/polyhaven/models/seadogs_compass/seadogs_compass_1k.gltf',room.cx-4.2,1.43,room.cz+2.2,{height:.55,rotation:.16,fallback:compassFallback});
      const suitcaseA=[box(1.7,.75,1.1,MAT.wood,room.cx-10.8,.38,room.cz+8.4,room.root)],suitcaseB=[box(1.55,.68,1,MAT.wood2,room.cx-9.2,.34,room.cz+8.7,room.root)];addModel(room.root,'assets/polyhaven/models/vintage_suitcase/vintage_suitcase_1k.gltf',room.cx-10.8,0,room.cz+8.4,{height:.78,rotation:.2,fallback:suitcaseA});addModel(room.root,'assets/polyhaven/models/vintage_suitcase/vintage_suitcase_1k.gltf',room.cx-9.2,0,room.cz+8.7,{height:.68,rotation:-.22,fallback:suitcaseB});block(room.key,room.cx-10,room.cz+8.5,3.2,1.6);
      const label=sign(room.root,room.cx-10.8,.92,room.cz+8.85,'THE LONG WAY HOME','a label tied to the handle',0,.48);mark(label,{type:'after-dark-detail',trailEvent:'departures-label',title:'A label on the luggage',author:'An old luggage label: “The long way home.” A salt mark has spread through the ink.',action:'READ'});
      // A pile of trunks and a hat box in the south-west corner, with hotel labels of no hotel in particular.
      const pile=trunkBody(room.root,room.cx-13.8,0,room.cz+9.2,1.6,.8,.9,0x4a3424,.08);const top=trunkBody(room.root,room.cx-13.7,.8,room.cz+9.25,1.2,.6,.75,0x2f3b2c,-.12);
      cylinder(.34,.34,.42,18,new THREE.MeshStandardMaterial({color:0x7a5236,roughness:.85}),room.cx-13.9,1.61,room.cz+9.2,room.root);
      luggageLabel(pile,-.3,.42,-.47,'GRAND HOTEL','Yokohama','#2e4a6a',Math.PI);luggageLabel(pile,.2,.55,-.47,'HÔTEL DU NIL','Cairo','#7a4a1e',Math.PI);luggageLabel(top,.1,.32,-.38,'P. & S. LINE','cabin · wanted','#5a2a2a',Math.PI,.42);
      block(room.key,room.cx-13.8,room.cz+9.2,1.9,1.2);
      buildTrunk(room);
      const roomBooks=books.filter(book=>book.room==='departures');roomBooks.forEach((book,index)=>{const side=index<6?-1:1,i=index%6,x=room.cx+side*(4.2+(i%3-1)*1.05),z=room.cz+2.2+(Math.floor(i/3)-.5)*.72;placeBook(room,book,x,1.52+.04*(i%2),z,(i%3-1)*.22,-.48)});
      for(let i=0;i<90;i++){const drop=box(.014,.34,.014,new THREE.MeshBasicMaterial({color:0x8bb0c2,transparent:true,opacity:.36}),[room.cx-7,room.cx+7][i%2]-2+Math.random()*4,.5+Math.random()*4.8,room.cz+room.d/2-.45-Math.random()*.25,room.root);animated.push({kind:'rain',mesh:drop,room,phase:Math.random()*5})}
      for(const p of [[room.cx+10.5,room.cz+7.7,.1],[room.cx+8.9,room.cz+8.8,-.15],[room.cx+11.2,room.cz+9,.08]]){const chart=cylinder(.1,.1,2.1,10,MAT.paper,p[0],.48,p[1],room.root);chart.rotation.z=Math.PI/2+p[2]}
    }
    function build(room){
      if(room.built)return;room.built=true;room.root=new THREE.Group();room.root.name=`deferred-after-dark-${room.key}`;
      if(room.key==='sorting')buildSorting(room);else buildDepartures(room);scene.add(room.root);refit?.(room.root,room.key,{size:[room.w,room.d],walls:[publicStone]});room.active=true;room.lastNeeded=currentTime;
    }

    function activate(room){build(room);if(!room.active){scene.add(room.root);room.active=true}room.lastNeeded=currentTime}
    function unload(room){if(!room.active)return;room.root.removeFromParent();room.active=false}
    function zoneAt(x,z){return Object.values(rooms).find(room=>x>room.cx-room.w/2&&x<room.cx+room.w/2&&z>room.cz-room.d/2&&z<room.cz+room.d/2)||null}
    function contains(x,z){return !!zoneAt(x,z)}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){const room=zoneAt(x,z);if(!room)return false;const radius=player.radius||.42;if(x-radius<=room.cx-room.w/2+.45||x+radius>=room.cx+room.w/2-.45||z-radius<=room.cz-room.d/2+.45||z+radius>=room.cz+room.d/2-.45)return false;return !blockers.some(item=>item.key===room.key&&x+radius>item.minX&&x-radius<item.maxX&&z+radius>item.minZ&&z-radius<item.maxZ)}

    function interact(object){
      const data=object?.userData;if(data?.type==='after-dark-entrance'&&data.kit&&doorKit&&!data.passing){if(data.opening)return true;data.opening=true;playSample?.('doorOpen',.8,.97);doorKit.open(data.kit,()=>{data.opening=false;data.passing=true;interact(object);data.passing=false});return true}
      if(data?.type==='after-dark-entrance'){
        const room=rooms[data.room];activate(room);move(room.cx,room.cz+room.d/2-3,data.room==='sorting'?Math.PI:0);showNotice(data.room==='sorting'?'The staff door closes on a room of rain-marked returns, string, dust, and unresolved shelving.':'A departure hall after hours: the board still lists its sailings, and every case is labelled for somewhere else.',7);if(!data.passing)playSample?.('doorOpen',.86,.96);analytics?.track('Room Explored',{room:data.room});return true
      }
      if(data?.type==='after-dark-exit'){
        const room=rooms[data.room];room.lastNeeded=currentTime;move(room.entrance.x+(data.room==='sorting'?1.8:-1.8),room.entrance.z,room.entrance.yaw+Math.PI);showNotice('The Grand Hall receives you with familiar lamplight.',5);playSample?.('doorOpen',.82,1);return true
      }
      if(data?.type==='departures-trunk'){openTrunk(rooms.departures);return true}
      if(data?.type==='departures-bell'){sound?.(1568,.9,'sine',.05);setTimeout(()=>sound?.(1568,.7,'sine',.035),220);const shelf=DEPARTURE_CASES.flatMap(def=>caseBooks(def)),book=shelf[Math.floor(Math.random()*shelf.length)];showNotice(book?`Nobody comes. A ticket is pushed under the grille: SINGLE · ${book.title} · ${book.author} · not transferable.`:'Nobody comes. The clerk has gone home.',7);return true}
      if(data?.type==='after-dark-detail'){showNotice(data.author,7);sound?.(280,.12,'triangle',.035);return true}
      return false;
    }

    function update(time,dt,reducedMotion=false){
      currentTime=time;
      for(const room of Object.values(rooms)){
        const threshold=Math.hypot(player.pos.x-room.entrance.x,player.pos.z-room.entrance.z)<PRELOAD_DISTANCE;
        const occupied=zoneAt(player.pos.x,player.pos.z)===room;
        if(threshold||occupied){activate(room);room.lastNeeded=time}else if(room.active&&time-room.lastNeeded>KEEP_WARM_SECONDS)unload(room);
      }
      const active=zoneAt(player.pos.x,player.pos.z);if(!active||!active.active)return;
      for(const item of animated){if(item.room!==active||!item.mesh.parent)continue;if(item.kind==='rain'&&!reducedMotion){item.mesh.position.y-=dt*(2.8+item.phase*.25);if(item.mesh.position.y<.25)item.mesh.position.y=5.4}else if(item.kind==='lid'){item.phase=Math.min(1,item.phase+dt*(reducedMotion?4:1.1));item.mesh.rotation.x=1.95*(1-Math.pow(1-item.phase,3))}else if(item.kind==='dust'&&!reducedMotion){item.mesh.position.y+=Math.sin(time*.45+item.phase)*dt*.035;item.mesh.position.x+=Math.cos(time*.28+item.phase)*dt*.018}}
      if(active.key==='departures'&&Math.floor(time)!==Math.floor(time-dt))setClock(active);
      if(active.key==='departures'&&Math.floor(time)%19===0&&Math.floor((time-dt)*10)!==Math.floor(time*10))sound?.(72,1.6,'sine',.012);else if(active.key==='sorting'&&Math.floor(time)%23===0&&Math.floor((time-dt)*10)!==Math.floor(time*10))sound?.(118,.28,'triangle',.02);
    }

    entrance(rooms.sorting,'STAFF · SORTING','A plain service door. Packing string is caught beneath it.');
    entrance(rooms.departures,'DEPARTURES','Travel, voyages, expeditions, natural history, and uncertain returns.');

    return {contains,floorAt,allowed,interact,update,zoneAt,rooms,activate};
  };
})();
