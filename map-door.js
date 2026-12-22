// The unfolding map: the Map Room's way in from the Grand Hall (22 December 2026, the owner's wish, in place of the
// Waldseemüller that hung over the card catalogue). On the hall's west wall, between the west wing's great books and the
// Room of the Day, a folded map hangs in worn cloth covers. As the reader comes near it unfolds, first downwards and up,
// then out to both sides, into Mercator's world map of 1569, more than six metres wide, creased where its eighteen sheets
// meet (six across, three down: the real joins of the copy at Basel). Nearer still, the four sheets below the middle of
// it, the Atlantic to the west and Africa to the east, open like a pair of doors on a view of the Map Room, and the
// reader goes in. It folds itself up again once they have gone. Built at startup and kept; no lights. The map and the
// view are fetched only when a reader comes within FETCH metres.
(function(){
  'use strict';
  // The sheets' edges on the picture (2048 by 1300), read off it: the folds.
  const PX={w:2048,h:1300,cols:[0,383,703,1023,1340,1662,2048],rows:[0,430,862,1300]};
  const AT={x:-18.7,z:-8.2,yaw:Math.PI/2},W=6.2,H=W*PX.h/PX.w,FOOT=.08;
  const X=PX.cols.map(p=>(p/PX.w-.5)*W),Y=PX.rows.map(p=>FOOT+H*(1-p/PX.h));
  // The doorway: the two middle columns, the two lower rows.
  const DOORWAY={x0:X[2],x1:X[4],y0:Y[3],y1:Y[1]};
  const LAYER=.008,PACK=LAYER*6,FETCH=26,NEAR=9,DOORS_NEAR=4.6,AWAY=15,UNFOLD_S=3.4;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),ease=t=>t*t*(3-2*t),part=(p,a,b)=>1-ease(clamp((p-a)/(b-a)));
  // How far each fold is still closed (1 shut, 0 flat) when the map is `p` of the way open: the bottom row drops, the top
  // rises, then the sides go out.
  const foldsAt=p=>({bottom:part(p,0,.24),top:part(p,.14,.38),right:part(p,.36,.66),left:part(p,.46,.76),far:part(p,.66,1)});
  // Where a point of the flat map (x, y, in column c and row r) is, at those folds, with the doors open by `door` radians.
  // The third column is the one that stays on the wall; the rest are folded over it, face to face and back to back.
  function place(x,y,c,r,f,door=0){
    let z=0,px=x;
    if(c>=3){const a=Math.PI*f.right,w=X[4]-X[3];
      if(c===3){px=X[3]+(x-X[3])*Math.cos(a);z=(x-X[3])*Math.sin(a)+LAYER*f.right}
      else{const ex=X[3]+w*Math.cos(a),ez=w*Math.sin(a);
        if(c===4){px=ex+(x-X[4]);z=ez+LAYER*2*f.right}
        else{const b=Math.PI*f.far,fx=ex+(X[5]-X[4]);px=fx+(x-X[5])*Math.cos(b);z=ez+(x-X[5])*Math.sin(b)+LAYER*(2*f.right+f.far)}}}
    else if(c<=1){const a=Math.PI*f.left,w=X[2]-X[1];
      if(c===1){px=X[2]+(x-X[2])*Math.cos(a);z=(X[2]-x)*Math.sin(a)+LAYER*4*f.left}
      else{px=X[2]-w*Math.cos(a)+(x-X[1]);z=w*Math.sin(a)+LAYER*5*f.left}}
    let py=y;
    if(r===2&&f.bottom>0){const b=Math.PI*f.bottom,h=PACK*1.6,d=y-Y[2],n=z-h;py=Y[2]+d*Math.cos(b)+n*Math.sin(b);z=h+n*Math.cos(b)-d*Math.sin(b)}
    if(r===0&&f.top>0){const b=Math.PI*f.top,h=PACK*1.05,d=y-Y[1],n=z-h;py=Y[1]+d*Math.cos(b)-n*Math.sin(b);z=h+n*Math.cos(b)+d*Math.sin(b)}
    // The doors: the lower sheets of the two middle columns, hung at the doorway's sides.
    if(door&&r>0&&c===2){const d=x-X[2];px=X[2]+d*Math.cos(door);z=d*Math.sin(door)}
    if(door&&r>0&&c===3){const d=X[4]-x;px=X[4]-d*Math.cos(door);z=d*Math.sin(door)}
    return [px,py,z];
  }

  window.createMapDoor=function({THREE,MAT={},scene,interactables,player,canvasTexture,playSample,base='assets/maps/',loadTexture=null,reducedMotion=()=>false,enter,look}){
    const g=new THREE.Group();g.name='map-door-hall';g.position.set(AT.x,0,AT.z);g.rotation.y=AT.yaw;scene.add(g);
    const paper=new THREE.Group();g.add(paper);
    // Two skins on the same eighteen sheets, the engraving and its cloth backing, one mesh each.
    const count=18*4;
    function skin(uvAt,flip,material){
      const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(new Float32Array(count*3),3),nor=new THREE.BufferAttribute(new Float32Array(count*3),3),uv=new Float32Array(count*2),index=[];
      for(let r=0;r<3;r++)for(let c=0;c<6;c++){const o=(r*6+c)*4;for(let k=0;k<4;k++)uv.set(uvAt(c,r,k%2,k>>1),(o+k)*2);index.push(...(flip?[o,o+1,o+2,o+2,o+1,o+3]:[o,o+2,o+1,o+2,o+3,o+1]))}
      geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(index);
      const mesh=new THREE.Mesh(geo,material);mesh.userData={mapDoor:true,noDetailCull:true};mesh.frustumCulled=false;paper.add(mesh);return mesh;
    }
    const sheet=new THREE.MeshStandardMaterial({color:0xcdb88c,roughness:.95});
    // The cloth: on its left half the front cover (worn green buckram, a paper label, a compass rose), on its right the linen.
    const cloth=canvasTexture((c,w,h)=>{const half=w/2;c.fillStyle='#b9a47c';c.fillRect(half,0,half,h);c.strokeStyle='rgba(70,50,25,.16)';c.lineWidth=1;for(let i=0;i<h;i+=4){c.beginPath();c.moveTo(half,i);c.lineTo(w,i);c.stroke()}for(let i=half;i<w;i+=4){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke()}
      c.fillStyle='#1f4640';c.fillRect(0,0,half,h);let k=1569;const rnd=()=>(k=(k*9301+49297)%233280)/233280;for(let i=0;i<2600;i++){c.fillStyle=rnd()<.5?'rgba(0,0,0,.13)':'rgba(190,220,190,.05)';c.fillRect(rnd()*half,rnd()*h,3,1.5)}
      c.strokeStyle='rgba(200,180,130,.5)';c.lineWidth=7;c.strokeRect(2,2,half-4,h-4);c.strokeStyle='#c9a24a';c.lineWidth=4;c.strokeRect(24,24,half-48,h-48);c.lineWidth=1.5;c.strokeRect(34,34,half-68,h-68);
      c.fillStyle='#ead9ae';c.fillRect(half*.14,h*.1,half*.72,h*.36);c.strokeStyle='#7b5a2c';c.lineWidth=2;c.strokeRect(half*.14+8,h*.1+8,half*.72-16,h*.36-16);
      c.fillStyle='#2f1e10';c.textAlign='center';c.textBaseline='middle';const line=(t,y,size,style='bold')=>{c.font=`${style} ${size}px Georgia`;c.fillText(t,half/2,y,half*.64)};
      line('THE WORLD',h*.19,52);line('on eighteen sheets',h*.265,28,'italic');line('G. MERCATOR',h*.335,30);line('1569',h*.405,30);
      c.save();c.translate(half/2,h*.71);c.fillStyle='#d3ad58';c.strokeStyle='#d3ad58';const R=half*.24;for(let i=0;i<8;i++){c.rotate(Math.PI/4);const l=i%2?R:R*.62;c.beginPath();c.moveTo(0,-l);c.lineTo(R*.1,0);c.lineTo(-R*.1,0);c.closePath();c.fill()}c.lineWidth=2.5;c.beginPath();c.arc(0,0,R*.7,0,7);c.stroke();c.font='bold 24px Georgia';c.fillText('N',0,-R*1.18);c.restore()},1024,680);
    const linen=new THREE.MeshStandardMaterial({map:cloth,roughness:.95,emissive:0xffffff,emissiveMap:cloth,emissiveIntensity:.1});
    const front=skin((c,r,u,v)=>[PX.cols[c+u]/PX.w,1-PX.rows[r+v]/PX.h],false,sheet);
    // The bottom sheet of the third column is the outside of the folded map: its back is the cover, and is upside down
    // on the flat map, so it stands the right way up when folded.
    const back=skin((c,r,u,v)=>c===2&&r===2?[u*.5,v]:[.52+.46*u,.02+.96*v],true,linen);
    const e1=new THREE.Vector3(),e2=new THREE.Vector3();
    let p=0,door=0,shown=null;
    function lay(){
      const key=p+'|'+door;if(key===shown)return;shown=key;const f=foldsAt(p),a=front.geometry.attributes,b=back.geometry.attributes;
      for(let r=0;r<3;r++)for(let c=0;c<6;c++){const o=(r*6+c)*4,q=[];
        for(let k=0;k<4;k++){const at=place(X[c+k%2],Y[r+(k>>1)],c,r,f,door);q.push(at);a.position.setXYZ(o+k,...at)}
        e1.set(q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]);e2.set(q[0][0]-q[2][0],q[0][1]-q[2][1],q[0][2]-q[2][2]);e1.cross(e2).normalize();
        for(let k=0;k<4;k++){const at=q[k];a.normal.setXYZ(o+k,e1.x,e1.y,e1.z);
          b.position.setXYZ(o+k,at[0]-e1.x*.003,at[1]-e1.y*.003,at[2]-e1.z*.003);b.normal.setXYZ(o+k,-e1.x,-e1.y,-e1.z)}}
      for(const s of [a,b]){s.position.needsUpdate=true;s.normal.needsUpdate=true}
      // Folded, the packet hangs in the middle of its wall; it settles into place as the sides go out.
      paper.position.x=-(X[2]+X[3])/2*(f.right+f.left)/2;
      back.visible=p<1||door>0;view.visible=door>.01;
      mapPick.visible=p>=1;
    }
    // The view through: a picture of the Map Room itself, taken from inside its door, set just behind the paper.
    const dw=DOORWAY.x1-DOORWAY.x0,dh=DOORWAY.y1-DOORWAY.y0,dx=(DOORWAY.x0+DOORWAY.x1)/2,dy=(DOORWAY.y0+DOORWAY.y1)/2;
    const viewMat=new THREE.MeshBasicMaterial({color:0x5a3c20}),view=new THREE.Mesh(new THREE.PlaneGeometry(dw,dh),viewMat);view.position.set(dx,dy,-.02);view.userData={mapDoor:true,noDetailCull:true};g.add(view);
    // The rod it hangs from.
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,W+.3,10),MAT.darkWood||new THREE.MeshStandardMaterial({color:0x2a1a0e}));rod.rotation.z=Math.PI/2;rod.position.set(0,Y[0]+.03,.02);g.add(rod);
    for(const s of [-1,1]){const knob=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8),MAT.brass||rod.material);knob.position.set(s*(W/2+.17),Y[0]+.03,.02);g.add(knob)}
    // Two clear panes answer for it: the doorway (and the folded map, which hangs within it), and the map when open.
    const clear=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
    const doorData={type:'map-hall-door',title:'The Map Room',author:'A great hall of old maps at their real size, through Mercator’s Atlantic.',action:'ENTER',reach:5};
    const mapData={type:'map-hall-look',key:'mercator',title:'Mercator’s world map, 1569',author:'On eighteen sheets, drawn for sailors. It hangs here about three times its real size; go in between America and Africa.',action:'LOOK CLOSELY',reach:6};
    const doorPick=new THREE.Mesh(new THREE.PlaneGeometry(dw,dh),clear);doorPick.position.set(dx,dy,.14);doorPick.userData=doorData;g.add(doorPick);
    const mapPick=new THREE.Mesh(new THREE.PlaneGeometry(W,H),clear);mapPick.position.set(0,FOOT+H/2,.06);mapPick.userData=mapData;g.add(mapPick);
    interactables.push(doorPick,mapPick);

    let asked=false,loaded=false,want=false,pending=false,lastFold=-1,farFor=0,walkedIn=false;
    function fetchPictures(){if(asked)return;asked=true;
      const load=loadTexture||((url,ok,fail)=>new THREE.TextureLoader().load(url,ok,undefined,fail));
      load(`${base}mercator-hall.jpg`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;Object.assign(sheet,{map:t,emissiveMap:t,emissiveIntensity:.05});sheet.color.set(0xe2dccf);sheet.emissive.set(0xffffff);sheet.needsUpdate=true;loaded=true},()=>{loaded=true});
      load(`${base}hall-glimpse.jpg`,t=>{t.colorSpace=THREE.SRGBColorSpace;viewMat.map=t;viewMat.color.set(0xa89c88);viewMat.needsUpdate=true},()=>{});
    }
    const go=()=>{pending=false;enter()};
    function interact(object){const d=object?.userData;
      if(d===doorData){if(door>1)go();else{fetchPictures();pending=true}return true}
      if(d===mapData){look(d.key);return true}return false}
    // Back from the Map Room: the map still open behind, looking down the aisle (straight ahead is the back of a bookcase).
    const SPOT={x:AT.x+2.3,z:AT.z-dx,yaw:-2.75};
    function leave(){fetchPictures();p=1;want=true;door=1.75;pending=false;walkedIn=true;farFor=0;lay();return SPOT}
    function update(dt){
      const x=player.pos.x,z=player.pos.z,ground=(player.pos.y||0)<3,far=Math.hypot(x-AT.x,z-AT.z);
      if(far<FETCH&&ground)fetchPictures();
      const here=ground&&x>AT.x-.2,inAisle=here&&x<-11.5&&far<NEAR;
      if(inAisle||pending)want=true;
      farFor=want&&(far>AWAY||!here)?farFor+dt:0;if(farFor>2){want=false;pending=false}
      const still=reducedMotion();
      if(want&&loaded&&p<1)p=still?1:Math.min(1,p+dt/UNFOLD_S);else if(!want&&p>0&&door<=0)p=still?0:Math.max(0,p-dt/UNFOLD_S);
      // A rustle as each fold goes.
      const fold=p<=0?-1:[0,.14,.36,.46,.66].filter(n=>p>=n).length;if(fold!==lastFold){if(p<1&&fold>lastFold)playSample?.('pageTurn',.6,.62+.05*fold);lastFold=fold}
      const wide=p>=1&&want&&(pending||here&&Math.hypot(x-AT.x,z-SPOT.z)<DOORS_NEAR),target=wide?1.75:0;
      if(door!==target){if(!door)playSample?.('pageTurn',.8,.55);door=still?target:target>door?Math.min(target,door+dt*2.4):Math.max(target,door-dt*2.4)}
      if(pending&&door>=1.75){lay();go();return}
      // Walking into the open doorway goes in too (not until a reader just back from the room has stepped away from it).
      const at=here&&x<AT.x+.95&&Math.abs(z-SPOT.z)<dw/2-.15;
      if(!at)walkedIn=false;
      else if(!walkedIn&&door>=1.75&&Math.sin(player.yaw||0)>.6){walkedIn=true;lay();go();return}
      lay();
    }
    lay();
    return {group:g,front,back,view,doorPick,mapPick,doorData,mapData,interact,update,leave,spot:SPOT,get open(){return p},get door(){return door},get wanted(){return want}};
  };
  Object.assign(window.createMapDoor,{AT,W,H,X,Y,PX,DOORWAY,place,foldsAt});
})();
