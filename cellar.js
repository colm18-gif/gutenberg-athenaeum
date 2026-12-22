// The cellar below the catalogue, furnished (22 December 2026, the owner's wish: it was bare). game.js's `buildBasement`
// still builds the shell, the desk with the redacted catalogue, the furnace, the bookcases and the ladder; this gives it
// brick walls, a flagged floor and a vault on four piers, and things to find: years laid down in racks like wine, each
// bottle a year of books; the furnace's front, its pipes to the rooms above and a box of dead index cards to feed it; the
// bowls that catch the drips, each a different note; the library's retired signs; roots that have come down through the
// vault with small unripe books on them; and a well of ink, whose bucket is the room's secret (`athenaeum-cellar-well`;
// `?bucket`). Everything belongs to the basement's zone, so it is built on a first visit and freed with it. No lights:
// the glows are drawn, and the furnace borrows the light it already had. Fixed parts are one mesh a material.
(function(){
  const Y=-6,PIERS=[[-9,-49.5],[9,-49.5],[-9,-60],[9,-60]],WELL={x:-12.2,z:-45.6,r:1.05},RACK={x:17.15,z:-62.6,w:5.6},BOWLS=[[-7,-46,392],[-2,-47,523],[5,-45,659],[11,-48,784]];
  // A year on each label and one book that was first published in it. The years are the books' own.
  const VINTAGES=[[1719,521,'Salt, goatskin and one footprint. Improves with solitude.'],[1726,829,'Served in two sizes, neither of them yours.'],[1813,1342,'Dry, bright and very well balanced. It has already formed an opinion of you.'],
    [1818,84,'Alpine, with a flash of lightning at the finish. Do not leave unattended.'],[1847,768,'Peat, heather and weather. It will tap at the window.'],[1851,2701,'Brine, lamp oil and a long digression on casks. Allow plenty of time.'],
    [1865,11,'Tastes of cherry tart, custard, pineapple, roast turkey, toffee and hot buttered toast. The label says only DRINK ME.'],[1897,345,'Full-bodied. Your host has dined already, and does not sup.']];
  const SIGNS=['SILENCE, BUT QUIETER','NO DOGS · CLIO EXCEPTED','THIS WAY TO THAT WAY','POETS MUST BE KEPT ON A LEAD','WET INK','MIND THE PLOT','DO NOT FEED THE SEQUELS','CLOSED FOR THE 18TH CENTURY'];
  const DUCTS=[['GRAND HALL','warm','the Grand Hall'],['POETRY','warmer','Poetry'],['GHOST STORIES','off','Ghost Stories'],['THE MOON','a long way','the Moon'],['CLIO’S BASKET','always on','Clio’s basket']];
  const CARDS=['a card for a book returned in 1911 by somebody who was not born until 1920','a card that says only “see other card”','the other card','a card for a Volume Two that never had a Volume One','a card filed under Miscellaneous, Miscellaneous','a card with a pressed fern and no title'];
  window.ATHENAEUM_CELLAR={PIERS,WELL,RACK,BOWLS,VINTAGES,SIGNS,DUCTS};
  window.furnishCellar=function({THREE,scene,interactables,collider,canvasTexture,walls=[],floor=null,ceiling=null,furnaceLight=null,showNotice=()=>{},sound=()=>{},tone=()=>{},openCard=()=>{},openBook=()=>{},giveBook=()=>null,isReducedMotion=()=>false,showBucket=false}={}){
    const root=new THREE.Group();scene.add(root);
    let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
    const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
    const brick=canvasTexture((c,W,H)=>{c.fillStyle='#3b342c';c.fillRect(0,0,W,H);const rows=16,h=H/rows,w=W/6;let k=3;const r=()=>(k=(k*9301+49297)%233280)/233280;
      for(let j=0;j<rows;j++)for(let i=-1;i<7;i++){const x=(i+(j%2)*.5)*w,t=r(),a=((i+6)%6*7+j*13)%11/11;c.fillStyle=`rgb(${92+a*42|0},${66+a*26|0},${50+a*18|0})`;c.fillRect(x+2,j*h+2,w-4,h-4);c.fillStyle='rgba(255,220,170,.07)';c.fillRect(x+2,j*h+2,w-4,3);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+2,j*h+h-6,w-4,4);if(t<.18){c.fillStyle='rgba(74,92,62,.3)';c.fillRect(x+3,j*h+3,w*.8,h-7)}}},512,512);
    const flags=canvasTexture((c,W,H)=>{c.fillStyle='#211f1b';c.fillRect(0,0,W,H);let k=11;const r=()=>(k=(k*9301+49297)%233280)/233280;const cut=[0,.36,.7,1];for(let j=0;j<4;j++)for(let i=0;i<3;i++){const y=j*H/4,s=j%2?1:0,x0=(s?1-cut[i+1]:cut[i])*W,x1=(s?1-cut[i]:cut[i+1])*W,g=74+r()*24|0;c.fillStyle=`rgb(${g+8},${g+4},${g-6})`;c.fillRect(x0+3,y+3,x1-x0-6,H/4-6);for(let n=0;n<14;n++){c.fillStyle=`rgba(${r()<.5?'0,0,0':'255,240,210'},.05)`;c.beginPath();c.ellipse(x0+8+r()*(x1-x0-16),y+8+r()*(H/4-16),4+r()*22,3+r()*12,r()*3,0,7);c.fill()}}},512,512);
    const bark=canvasTexture((c,W,H)=>{c.fillStyle='#5b4a36';c.fillRect(0,0,W,H);let k=9;const r=()=>(k=(k*9301+49297)%233280)/233280;for(let i=0;i<150;i++){c.strokeStyle=r()<.6?`rgba(24,17,10,${.25+r()*.4})`:`rgba(150,128,94,${.1+r()*.2})`;c.lineWidth=1+r()*3;let y=r()*H,x=r()*W;c.beginPath();c.moveTo(x,y);c.lineTo(x+20+r()*70,y+(r()-.5)*9);c.stroke()}},256,128);bark.wrapS=bark.wrapT=THREE.RepeatWrapping;bark.repeat.set(4,1);
    const tiled=(map,u,v)=>{const t=map.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(u,v);t.needsUpdate=true;return t};
    for(const [m,w] of walls)m.material=std(0x99948c,{map:tiled(brick,w/3,2),roughness:.95});
    if(floor)floor.material=std(0x9c968a,{map:tiled(flags,9,7),roughness:.9});if(ceiling)ceiling.material=std(0x7a7064,{map:tiled(brick,12,9.3),roughness:1});
    const mats={brick:std(0x99948c,{map:tiled(brick,1/3,1/3),roughness:.95,side:THREE.DoubleSide}),stone:std(0x3b3730,{roughness:.95}),iron:std(0x2e302f,{metalness:.45,roughness:.55}),brass:std(0xa77c38,{metalness:.55,roughness:.38,emissive:0x2c1a04}),
      copper:std(0x7f5038,{metalness:.5,roughness:.45,emissive:0x1c0c04}),wood:std(0x3f2918,{emissive:0x0c0703}),root:std(0x8a7a66,{roughness:1,map:bark}),cream:std(0x75694c,{roughness:.9}),rope:std(0x8c7448,{roughness:1}),coal:std(0x15120f,{roughness:.7})};
    const buckets={},o=new THREE.Object3D();
    const bake=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(1,1,1);o.updateMatrix();return g.applyMatrix4(o.matrix)};
    const add=(mat,g,...at)=>{(buckets[mat]||=[]).push(bake(g,...at))};
    function merge(list){let n=0,m=0;for(const g of list){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),index=n>65535?new Uint32Array(m):new Uint16Array(m);let v=0,i=0;
      for(const g of list){const c=g.attributes.position.count;pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);uv.set(g.attributes.uv.array,v*2);if(g.index)for(let k=0;k<g.index.count;k++)index[i++]=g.index.getX(k)+v;else for(let k=0;k<c;k++)index[i++]=k+v;v+=c;g.dispose()}
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setIndex(new THREE.BufferAttribute(index,1));return out}
    const mesh=(g,mat,x=0,y=0,z=0,parent=root)=>{const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.userData={cellar:true};parent.add(m);return m};
    const instanced=(g,mat,n,put)=>{const m=new THREE.InstancedMesh(g,mat,n);for(let i=0;i<n;i++){o.scale.set(1,1,1);o.rotation.set(0,0,0);put(o,i,m);o.updateMatrix();m.setMatrixAt(i,o.matrix)}o.scale.set(1,1,1);m.userData={cellar:true};m.computeBoundingSphere();root.add(m);return m};
    const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(r,h,n=12,r2=r)=>new THREE.CylinderGeometry(r2,r,h,n),ball=(r,n=10)=>new THREE.SphereGeometry(r,n,Math.ceil(n*.7));
    const tube=(pts,r,n=20,s=7)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,s);
    // A root: a tube that thins towards its tip, a little knotted.
    const taper=(pts,r0,r1,n=30,s=9)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),g=new THREE.TubeGeometry(curve,n,1,s),a=g.attributes.position,c=new THREE.Vector3(),v=new THREE.Vector3();
      for(let i=0;i<=n;i++){curve.getPointAt(i/n,c);const k=i/n,w=r0+(r1-r0)*k+r0*.13*Math.sin(k*23+r0*50);for(let j=0;j<=s;j++){const q=i*(s+1)+j;v.fromBufferAttribute(a,q).sub(c).multiplyScalar(w*(1+.12*Math.sin((j%s)*2.3+k*9))).add(c);a.setXYZ(q,v.x,v.y,v.z)}}g.computeVertexNormals();return g};
    const usable=(m,title,author,action,use,reach)=>{m.userData={type:'cellar',title,author,action,use,...(reach?{reach}:{})};interactables.push(m);return m};
    const clear=()=>new THREE.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false});
    const pane=(w,h,d,x,y,z)=>mesh(box(w,h,d),clear(),x,y,z);

    // ---- the vault: four piers, and brick arches from wall to wall over them
    const SPRING=2.9,CROWN=5.5,arch=(x0,x1)=>{const s=new THREE.Shape(),cx=(x0+x1)/2,a=(x1-x0)/2;s.moveTo(x0,6);s.lineTo(x0,SPRING);for(let i=0;i<=28;i++){const t=Math.PI*(1-i/28);s.lineTo(cx+Math.cos(t)*a,SPRING+Math.sin(t)*(CROWN-SPRING))}s.lineTo(x1,6);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false})};
    for(const z of [-49.5,-60])for(const [a,b] of [[-17.75,-9],[-9,9],[9,17.75]])add('brick',arch(a,b),0,Y,z-.4);
    for(const [x,z] of PIERS){const g=box(1,SPRING+.1,1),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),uv.getY(i)*3);add('brick',g,x,Y+SPRING/2,z);add('stone',box(1.3,.24,1.3),x,Y+SPRING+.02,z);add('stone',box(1.35,.36,1.35),x,Y+.18,z);collider(x,z,1.35,1.35,'a cellar pier')}
    // A lantern on each pier: a drawn flame and its glow.
    const glowTexture=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,196,120,.95)');g.addColorStop(.3,'rgba(225,135,60,.34)');g.addColorStop(1,'rgba(110,55,20,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},128,128);
    const glowMat=(opacity,color=0xffffff)=>new THREE.MeshBasicMaterial({map:glowTexture,color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
    const lanternGlow=[],flameAt=[];for(const [x,z] of PIERS)for(const s of [-1,1]){const zz=z+s*.66;add('iron',box(.05,.05,.3),x,Y+2.45,z+s*.62);add('iron',cyl(.11,.05,8,.07),x,Y+2.36,zz+s*.08);add('iron',cyl(.1,.04,8),x,Y+2.02,zz+s*.08);flameAt.push([x,Y+2.17,zz+s*.08]);lanternGlow.push(bake(new THREE.PlaneGeometry(3,3),x,Y+2.2,z+s*.515))}
    const lampMat=new THREE.MeshBasicMaterial({color:0xffcf86});instanced(cyl(.075,.26,8),lampMat,flameAt.length,(p,i)=>p.position.set(...flameAt[i]));const lanterns=mesh(merge(lanternGlow),glowMat(.55));

    // ---- years laid down: a rack on the east wall
    {const {x,z,w}=RACK,h=2.7,d=.95;add('wood',box(d,.14,w+.3),x,Y+.1,z);add('wood',box(d,.14,w+.3),x,Y+h+.1,z);for(const s of [-1,1])add('wood',box(d,h,.14),x,Y+h/2+.1,z+s*w/2);add('wood',box(.05,h,w),x+d/2-.03,Y+h/2+.1,z);
      const cols=8,step=w/cols;for(let i=1;i<cols;i++)add('wood',box(d-.06,h,.05),x,Y+h/2+.1,z-w/2+i*step);for(let j=1;j<4;j++)add('wood',box(d-.06,.05,w),x,Y+.1+j*h/4,z);collider(x,z,1,w+.3,'the vintage rack');
      const spots=[];for(let c=0;c<cols;c++)for(let r=0;r<4;r++)for(let n=0;n<3;n++)if(!((c*5+r*3+n)%7===0))spots.push([z-w/2+(c+.5)*step+(n-1)*.2+(n===1?0:0),Y+.27+r*h/4+(n===1?.17:0)]);
      const glass=std(0x1d3a25,{roughness:.22,emissive:0x050c07}),tint=new THREE.Color(),shape=new THREE.LatheGeometry([[0,0],[.095,0],[.1,.03],[.1,.42],[.04,.56],[.035,.74],[.045,.75],[.045,.79],[0,.79]].map(p=>new THREE.Vector2(...p)),10);
      const bottles=instanced(shape,glass,spots.length,(p,i,m)=>{p.position.set(x+.36,spots[i][1],spots[i][0]);p.rotation.set(0,0,Math.PI/2);m.setColorAt(i,tint.setHex([0xffffff,0xc89a6a,0xd8d0a0][i*5%3]))});
      const labels=canvasTexture((c,W,H)=>{const s=W/8;VINTAGES.forEach(([year],i)=>{c.fillStyle='#d8c79a';c.fillRect(i*s,0,s,H);c.strokeStyle='#5a3a1c';c.lineWidth=4;c.strokeRect(i*s+6,6,s-12,H-12);c.fillStyle='#2a1a0c';c.textAlign='center';c.font=`bold ${s*.33}px Georgia,serif`;c.fillText(year,i*s+s/2,H*.66)})},1024,64);
      // The rack is seen from the west, where north (−z) is on the left: the oldest year is the first on the left.
      const strip=mesh(new THREE.PlaneGeometry(w,.34),std(0xa09478,{map:labels,roughness:.9}),x-d/2-.02,Y+h+.32,z);strip.rotation.y=-Math.PI/2;add('wood',box(.06,.42,w+.3),x-d/2+.02,Y+h+.33,z);
      VINTAGES.forEach(([year,id,note],i)=>usable(pane(.2,h,step-.04,x-d/2,Y+h/2+.1,z-w/2+(i+.5)*step),`Laid down in ${year}`,'A bin of dark bottles. Nobody has ever seen one being filled.','UNCORK A YEAR',()=>{sound(520,.05,'square',.09);setTimeout(()=>sound(170,.4,'sine',.05),90);openCard({kicker:'THE CELLAR BOOK',title:`${year}`,text:`It pours like ink and smells of paper. The cellar book says: ${note}`,note:'One book first published that year.',label:'Open the year',go:()=>openBook(id)})},4.4));
      add('wood',cyl(.3,.74,14,.3),16.2,Y+.4,-66.4);for(const y of [.18,.62])add('iron',new THREE.TorusGeometry(.305,.02,5,18),16.2,Y+y,-66.4,Math.PI/2);add('brass',cyl(.05,.2,8,.09),16.2,Y+.87,-66.4);bottles.userData={cellar:true}}

    // ---- the furnace: a front, a dome, and pipes to the rooms above
    const F={x:-14.7,z:-53};{const face=-51.79;add('iron',new THREE.SphereGeometry(1.62,20,8,0,Math.PI*2,0,Math.PI/2).scale(1,.5,.72),F.x,Y+3.7,F.z);for(const y of [.12,2.5,3.66])add('brass',box(3.42,.09,2.5),F.x,Y+y,F.z);
      add('brass',new THREE.TorusGeometry(.36,.05,8,24),F.x,Y+3.05,face+.03);const dial=canvasTexture((c,W,H)=>{c.fillStyle='#d8c79a';c.beginPath();c.arc(W/2,H/2,W/2,0,7);c.fill();c.fillStyle=c.strokeStyle='#2a1a0c';c.lineWidth=3;for(let i=0;i<=8;i++){const a=Math.PI*(1.15-i*.1625);c.beginPath();c.moveTo(W/2+Math.cos(a)*W*.43,H/2-Math.sin(a)*W*.43);c.lineTo(W/2+Math.cos(a)*W*.34,H/2-Math.sin(a)*W*.34);c.stroke()}c.textAlign='center';c.font=`bold ${W*.1}px Georgia,serif`;c.fillText('EMBERS',W/2,H*.74)},128,128);mesh(new THREE.CircleGeometry(.35,24),std(0xb0a68c,{map:dial}),F.x,Y+3.05,face+.03);
      for(let i=0;i<9;i++)add('iron',box(.055,1.34,.06),F.x-.92+i*.23,Y+1.45,face+.13);for(const s of [-1,1]){add('iron',box(.14,1.62,.12),F.x+s*1.1,Y+1.45,face+.09);add('iron',box(2.34,.14,.12),F.x,Y+1.45+s*.76,face+.09)}add('stone',box(3.7,.1,1.5),F.x,Y+.05,face+.75);
      add('iron',cyl(.34,1.6,14),F.x,Y+5.2,F.z);DUCTS.forEach(([name],i)=>{const z=-48.7+i*.6;add(i%2?'copper':'brass',tube([[F.x-.5-i*.24,Y+4.2,F.z+.4],[F.x-.9-i*.24,Y+4.72,F.z+1.5],[-17.2,Y+4.7,z-.5],[-17.45,Y+4.2,z],[-17.45,Y+2.6,z],[-17.45,Y+.4,z]],.085,34,7));add('brass',new THREE.TorusGeometry(.2,.03,6,18),-17.2,Y+1.75,z,0,Math.PI/2);add('brass',cyl(.03,.28,6),-17.3,Y+1.75,z,0,0,Math.PI/2);for(let k=0;k<2;k++)add('brass',box(.025,.38,.03),-17.2,Y+1.75,z,k*Math.PI/2)});
      const plates=canvasTexture((c,W,H)=>{const h=H/5;DUCTS.forEach(([n,t],i)=>{c.fillStyle='#b8914a';c.fillRect(0,i*h,W,h);c.strokeStyle='#4a3010';c.lineWidth=4;c.strokeRect(5,i*h+5,W-10,h-10);c.fillStyle='#231405';c.textAlign='center';c.font='bold 27px Georgia,serif';c.fillText(n,W/2,i*h+44);c.font='italic 21px Georgia,serif';c.fillText(t,W/2,i*h+74)})},256,480);
      const plateGeo=DUCTS.map((_,i)=>{const g=new THREE.PlaneGeometry(.58,.22),a=g.attributes.uv;for(let k=0;k<4;k++)a.setY(k,1-(i+1)/5+a.getY(k)/5);return bake(g,-17.32,Y+2.5-(i%2)*.3,-48.7+i*.6,0,Math.PI/2)});mesh(merge(plateGeo),std(0xa89a80,{map:plates,metalness:.3,roughness:.5}));
      let turned=0;const said=['Somewhere above, the Grand Hall gives a small contented creak.','Poetry grows a little warmer. A sonnet loosens its collar.','Ghost Stories stays exactly as cold as it was. The valve has been frosted shut since it was fitted.','The pipe to the Moon ticks. It will be warm there in about four days.','The pipe to Clio’s basket is the only one worn bright with use. You leave it as it is.'];
      DUCTS.forEach(([,,where],i)=>usable(pane(.4,1.1,.5,-17.15,Y+1.85,-48.7+i*.6),`The pipe to ${where}`,'A brass valve, warm to the hand.','TURN IT',()=>{turned++;sound(160+i*30,.35,'sawtooth',.03);setTimeout(()=>sound(95,.5,'triangle',.05),240);showNotice(said[i],5)}));
      if(furnaceLight){furnaceLight.color.setHex(0xff9550);furnaceLight.position.set(F.x+.6,Y+1.7,-50.4)}}
    const flameTexture=canvasTexture((c,W,H)=>{for(let i=0;i<9;i++){const x=W*(.1+i*.1),h=H*(.45+((i*37)%50)/100),g=c.createLinearGradient(0,H,0,H-h);g.addColorStop(0,'rgba(255,225,140,.95)');g.addColorStop(.4,'rgba(255,140,45,.75)');g.addColorStop(1,'rgba(200,50,10,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-W*.09,H);c.quadraticCurveTo(x-W*.07,H-h*.5,x,H-h);c.quadraticCurveTo(x+W*.08,H-h*.45,x+W*.09,H);c.fill()}},128,96);
    const flameMat=new THREE.MeshBasicMaterial({map:flameTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),flames=[0,1].map(i=>{const g=new THREE.PlaneGeometry(2,1.2);g.translate(0,.6,0);return mesh(g,flameMat,F.x+(i?.12:0),Y+.78,-51.67+i*.02)});
    const hearth=mesh(new THREE.PlaneGeometry(6.5,5),glowMat(.5,0xff9a5a),F.x+.3,Y+.115,-50.1);hearth.rotation.x=-Math.PI/2;
    // The box of dead index cards beside it.
    {const x=-12.1,z=-51.1;add('wood',box(.9,.5,.6),x,Y+.55,z);for(const s of [-1,1])for(const t of [-1,1])add('wood',box(.08,.32,.08),x+s*.38,Y+.16,z+t*.22);for(let i=0;i<9;i++)add('cream',box(.7,.34+(i%3)*.03,.012),x+(i%2)*.03,Y+.86,z-.22+i*.055,-.1+(i%4)*.05);collider(x,z,1,.7,'the box of dead cards');
      instanced(new THREE.PlaneGeometry(.3,.2),std(0x6b6046,{side:THREE.DoubleSide}),22,p=>{p.position.set(x-1.3+rnd()*2.8,Y+.024+rnd()*.012,z+.2+rnd()*1.9);p.rotation.set(-Math.PI/2,0,rnd()*6)});
      add('iron',box(.32,.03,.42),-12.75,Y+.1,-52.6,.2);add('wood',cyl(.022,1.25,7),-12.75,Y+.72,-52.72,-.12);}
    let fed=0,roar=0;const cardFlight=mesh(new THREE.PlaneGeometry(.3,.2),std(0x8f8262,{side:THREE.DoubleSide}));cardFlight.visible=false;let flight=-1;
    usable(pane(1.1,1.1,.8,-12.1,Y+.7,-51.1),'Dead cards','Index cards for books the library no longer has, or never had.','FEED ONE TO THE FURNACE',()=>{if(flight>=0)return;flight=0;sound(900,.06,'triangle',.03);showNotice(`In goes ${CARDS[fed++%CARDS.length]}.`,5)});

    // ---- the bowls: the drips, and the note each one gives
    const rings=[],ringGeo=new THREE.RingGeometry(.86,1,24);for(const [x,z] of BOWLS){const m=mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xcfe8dc,transparent:true,opacity:0,depthWrite:false}),x,Y+.17,z);m.rotation.x=-Math.PI/2;rings.push({m,t:9})}
    const drops=BOWLS.map(([x,z],i)=>{const m=mesh(ball(.035,8),new THREE.MeshBasicMaterial({color:0xbfe0d6}),x,Y+5,z);m.visible=false;return {m,wait:1+i*1.7,y:0,v:0}});
    const plink=(i,vol=.05)=>{tone(BOWLS[i][2],0,1.1,vol);rings[i].t=0};let tune=-1,tuneAt=0;const TUNE=[0,1,2,3,2,1,2,0];
    BOWLS.forEach(([x,z],i)=>usable(pane(1.2,.5,1.2,x,Y+.25,z),'A bowl for the rain','Each bowl has been moved, a little at a time, until its drip was in tune with the others.','TAP THE RIM',()=>{if(tune<0){tune=0;tuneAt=0}showNotice('The bowl rings, and the others answer.',4)}));

    // ---- the library's retired signs, against the north end of the west wall and leaning on one another
    {const map=canvasTexture((c,W,H)=>{const w=W/2,h=H/4;SIGNS.forEach((s,i)=>{const x=i%2*w,y=Math.floor(i/2)*h,dark=i%3!==1;c.fillStyle=['#27402f','#d2c094','#5a231d','#20344a'][i%4];c.fillRect(x,y,w,h);c.strokeStyle=c.fillStyle=i%4===1?'#3a2412':'#d9b45a';c.lineWidth=5;c.strokeRect(x+10,y+10,w-20,h-20);c.textAlign='center';let z=44;do c.font=`bold ${z}px Georgia,serif`;while(c.measureText(s).width>w-54&&(z-=2)>12);c.fillText(s,x+w/2,y+h/2+z*.33);c.fillStyle='rgba(30,22,14,.16)';for(let k=0;k<7;k++)c.fillRect(x+((k*83+i*41)%(w-60)),y+((k*47+i*29)%(h-10)),50,4)})},1024,512);
      const places=[[-17.3,1.0,-64.5,2.3,.13],[-17.42,2.55,-65,2.2,.03],[-17.1,.5,-62.9,1.7,.24],[-17.42,3.35,-63.6,2,.03],[-16.75,.48,-65.4,1.7,.3],[-17.42,2.55,-62.6,1.9,.03],[-17.2,1.55,-66.55,1.6,.1],[-16.4,.4,-64,1.5,.36]];
      const faces=places.map(([x,y,z,w,lean],i)=>{const g=new THREE.PlaneGeometry(w,w*.25),a=g.attributes.uv;for(let k=0;k<4;k++)a.setXY(k,(i%2+a.getX(k))/2,1-(Math.floor(i/2)+1-a.getY(k))/4);const tilt=lean;g.rotateX(-tilt);g.translate(0,0,.026);add('wood',box(w+.06,w*.25+.06,.04).rotateX(-tilt),x,Y+y,z,0,Math.PI/2);return bake(g,x,Y+y,z,0,Math.PI/2)});
      mesh(merge(faces),std(0x9d9484,{map,roughness:.85}));collider(-17,-64.5,1.2,4.4,'the retired signs');
      usable(pane(1.4,3.6,4.6,-16.95,Y+1.8,-64.5),'Signs nobody could bring themselves to throw away','They are not wrong, exactly. The library simply stopped agreeing with them.','READ THEM',()=>{sound(210,.12,'triangle',.05);showNotice('On the back of one, in pencil: “Taken down after a poet complained.” On the back of another: “Put back up. Different poet.”',8)},4.6)}

    // ---- the roots, and what is growing on them
    // They come through beside the sign and from behind it, so it can still be read.
    const buds=[];{const paths=[[[-3.9,6.1,-67.2],[-4.1,4.8,-67.1],[-3.5,3.5,-66.9],[-3.7,2.2,-66.6],[-4.3,1,-66.1],[-4.5,.02,-64.6]],[[3.8,6.1,-67.2],[4.2,4.9,-67.1],[3.8,3.6,-66.9],[4.3,2.4,-66.7],[3.8,1.1,-66.1],[4.5,.02,-64.4]],[[.2,4.3,-67.8],[-.1,3.7,-67.2],[.4,2.8,-66.9],[-.1,1.7,-66.7],[.4,.7,-66.1],[.1,.02,-64.9]],
        [[-3.6,3.9,-67],[-2.4,3.3,-67],[-1.9,2.3,-66.8],[-2.3,1.2,-66.5],[-1.8,.02,-65.2]],[[3.8,3.8,-67],[2.5,3.2,-67],[1.9,2.1,-66.8],[2.2,1,-66.5],[2,.02,-65.2]]];
      paths.forEach((p,i)=>{const pts=p.map(([x,y,z])=>[x,Y+y,z]),big=i<2?.3:i===2?.24:.15;add('root',taper(pts,big,.05,40));
        const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)));
        for(let b=0;b<6;b++){const q=c.getPoint(.18+b*.13),side=b%2?1:-1,l=.55+rnd()*.8;add('root',taper([[q.x,q.y,q.z],[q.x+side*l*.5,q.y-.05-rnd()*.25,q.z+.06],[q.x+side*l,Math.max(Y+.03,q.y-.45-rnd()*.5),q.z+.1+rnd()*.2]],big*.36,.012,12,6))}
        for(const f of i<3?[.3,.48,.66]:[.4,.68]){const q=c.getPoint(f);buds.push([q.x+(rnd()-.5)*.5,q.y-.42,q.z+.36,rnd()])}});
      collider(0,-66.3,9.6,1.1,'the roots');for(const [x,y,z] of buds)add('root',tube([[x,y+.5,z-.24],[x,y+.45,z-.05],[x,y+.16,z]],.012,6,4))}
    const budColour=new THREE.Color(),unripe=instanced(merge([box(.2,.28,.055)]),std(0xffffff,{roughness:.7,emissive:0x1c2412,emissiveIntensity:1}),buds.length,(p,i,m)=>{const [x,y,z,r]=buds[i];p.position.set(x,y,z);p.rotation.set(0,(r-.5)*1.4,(r-.5)*.3);p.scale.setScalar(.6+r*.8);m.setColorAt(i,budColour.setHex(r<.4?0x6f8f4a:r<.75?0x9a8a48:0x8e4334))});
    const budGlow=mesh(merge(buds.map(([x,y,z,r])=>bake(new THREE.PlaneGeometry(.8+r*.5,.8+r*.5),x,y,z-.05))),glowMat(.3,0xcfe08a));
    let looked=0;usable(pane(8.6,4,.9,0,Y+2,-66.1),'Something is growing down here','Roots have come through the vault. There are small books on them, about the size of plums.','FEEL ONE',()=>{const lines=['Not ripe. The spine gives under your thumb and the pages are still one page.','This one has a title already, but only the vowels.','This one is warm. It has got as far as “Once upon a”. You let go of it gently.','A small green one. Poems, probably. They come early.'];sound(260,.2,'sine',.04);showNotice(lines[looked++%lines.length],6)},5);

    // ---- the well of ink, and its bucket
    const inkMap=canvasTexture((c,W,H)=>{c.fillStyle='#080b10';c.fillRect(0,0,W,H);const g=c.createRadialGradient(W*.4,H*.35,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(95,120,150,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);let k=5;const r=()=>(k=(k*9301+49297)%233280)/233280;c.fillStyle='rgba(214,200,160,.75)';c.textAlign='center';for(const ch of 'abcdefghijklmnopqrstuvwxyzaeioustrnhl&?;'){const a=r()*7,d=Math.sqrt(r())*W*.43;c.save();c.translate(W/2+Math.cos(a)*d,H/2+Math.sin(a)*d);c.rotate(r()*7);c.font=`${12+r()*16}px Georgia,serif`;c.fillText(ch,0,0);c.restore()}},256,256);
    {const {x,z,r}=WELL;add('stone',new THREE.TorusGeometry(r,.2,8,28),x,Y+.86,z,Math.PI/2);{const wall=new THREE.CylinderGeometry(r+.13,r+.2,.86,28,1,true),uv=wall.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*7,uv.getY(i));add('brick',wall,x,Y+.43,z);add('brick',new THREE.CylinderGeometry(r-.12,r-.12,.4,24,1,true),x,Y+.7,z)}
      for(const s of [-1,1])add('wood',box(.16,2.6,.16),x+s*(r+.12),Y+1.3,z);add('wood',box(r*2+.6,.14,.2),x,Y+2.62,z);collider(x,z,2.6,2.5,'the well');}
    const ink=mesh(new THREE.CircleGeometry(WELL.r-.08,28),std(0xffffff,{map:inkMap,roughness:.12,emissive:0xffffff,emissiveMap:inkMap,emissiveIntensity:.35}),WELL.x,Y+.62,WELL.z);ink.rotation.x=-Math.PI/2;
    const winch=new THREE.Group();winch.position.set(WELL.x,Y+2.1,WELL.z);root.add(winch);mesh(merge([bake(cyl(.12,2.1,12),0,0,0,0,0,Math.PI/2),bake(box(.07,.5,.07),1.32,.2,0),bake(cyl(.035,.3,8),1.46,.42,0,0,0,Math.PI/2),...[-.3,-.1,.1,.3].map(a=>bake(new THREE.TorusGeometry(.14,.035,6,14),a,0,0,0,Math.PI/2))]),mats.wood,0,0,0,winch);
    const bucket=new THREE.Group();bucket.position.set(WELL.x,Y+1.25,WELL.z);root.add(bucket);mesh(merge([bake(cyl(.2,.36,14,.26),0,0,0),bake(new THREE.TorusGeometry(.25,.018,5,18,Math.PI),0,.18,0)]),mats.iron,0,0,0,bucket);const rope=mesh(cyl(.018,1,6),mats.rope,WELL.x,Y+1.7,WELL.z);
    const HANG=Y+1.25,KEY='athenaeum-cellar-well';let wind=-1,given=false;const has=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
    const give=()=>{if(given)return true;given=!!giveBook(WELL.x+1.75,Y+.7,WELL.z+.15);return given};
    // A stool beside the well, for what comes up in the bucket.
    add('wood',cyl(.75,.09,16),WELL.x+1.95,Y+.44,WELL.z+.15);for(let i=0;i<3;i++)add('wood',cyl(.04,.42,7),WELL.x+1.95+Math.cos(i*2.1)*.5,Y+.21,WELL.z+.15+Math.sin(i*2.1)*.5);collider(WELL.x+1.95,WELL.z+.15,1.3,1.3,'the stool by the well');
    usable(pane(2.5,1.8,2.4,WELL.x,Y+1.1,WELL.z),'The ink well','Where the library draws its ink. Letters that fell out of old books are floating on it.','WIND THE BUCKET',()=>{if(wind>=0)return;wind=0;for(let i=0;i<9;i++)setTimeout(()=>sound(130+(i%2)*40,.09,'square',.025),i*330);if(has())showNotice('Down it goes, and up again: ink, and a comma.',5)},4.2);
    if(has()||showBucket)give();

    for(const [key,list] of Object.entries(buckets))mesh(merge(list),mats[key]);
    function update(t,dt){const still=isReducedMotion();
      if(!still){flames.forEach((f,i)=>{f.scale.set(1+Math.sin(t*5+i*2)*.05,(1+roar*.45)*(.88+Math.sin(t*8.3+i*1.7)*.12+Math.sin(t*13.1+i)*.06),1)});hearth.material.opacity=.46+Math.sin(t*7)*.04+Math.sin(t*11.3)*.03+roar*.3;lanterns.material.opacity=.52+Math.sin(t*3.1)*.04;ink.rotation.z=t*.05;budGlow.material.opacity=.24+Math.sin(t*.9)*.1}
      roar=Math.max(0,roar-dt*.55);
      if(flight>=0){flight+=dt*1.25;const k=Math.min(1,flight);cardFlight.visible=k<1;cardFlight.position.set(-12.1+(F.x+12.1)*k,Y+1+Math.sin(k*Math.PI)*1.1+k*.4,-50.8+(-51.6+50.8)*k+Math.sin(k*Math.PI)*.7);cardFlight.rotation.set(k*9,k*5,k*7);if(k>=1){flight=-1;roar=1;sound(85,.9,'sawtooth',.06)}}
      drops.forEach((d,i)=>{if(still){d.m.visible=false;return}if(d.wait>0){d.wait-=dt;if(d.wait<=0){d.m.visible=true;d.y=5.2;d.v=0}return}d.v+=9.8*dt;d.y-=d.v*dt;d.m.position.y=Y+d.y;if(d.y<.2){d.m.visible=false;d.wait=3+rnd()*5;plink(i,.018)}});
      for(const r of rings){r.t+=dt;const k=r.t/1.1;r.m.visible=k<1;if(k<1){r.m.scale.setScalar(.08+k*.4);r.m.material.opacity=.55*(1-k)}}
      if(tune>=0){tuneAt-=dt;if(tuneAt<=0){plink(TUNE[tune],.06);tuneAt=.42;if(++tune>=TUNE.length)tune=-1}}
      if(wind>=0){wind+=dt/3;const k=Math.min(1,wind),drop=Math.sin(k*Math.PI);bucket.position.y=HANG-drop*.95;winch.rotation.x=drop*9;if(k>=1){wind=-1;if(!has()&&give()){try{localStorage.setItem(KEY,'1')}catch(e){}tone(523,0,1.2,.05);tone(784,.18,1.4,.05);showNotice('The bucket comes up heavy. There is a book in it, dry as a bone: The Underground City. It is on the stool.',9)}}}
      bucket.visible=true;const len=Math.max(.05,Y+2.1-bucket.position.y-.4);rope.scale.y=len;rope.position.y=bucket.position.y+.4+len/2}
    update(0,0);return {root,update,buds,get fed(){return fed}};
  };
})();
