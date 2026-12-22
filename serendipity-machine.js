// The serendipity machine's works (22 December 2026, the owner's wish: a Rube Goldberg machine across the whole back of
// the long bookcase). The cabinet with its dial, lever and tray stands where it always has (game.js, x −7.3, z −18.6);
// this hangs the rest on the bare back of the three cases (z −17.44, facing the fire), read from left to right by
// somebody with their back to the fire. The lever sends a brass ball up a glass tube and along the top of the bookcase to
// the far end; it rolls back past three bells, a pair of scales, a paddle wheel and a screw, over the archway under a
// globe, into a card catalogue and onto a date stamp, while a very small librarian turns one book down and lets the next
// one through. That one goes by tube into the cabinet, and is in the tray. About nine and a half seconds; pulling again
// skips to the book, and a reader who asks for less motion has the book straight away. Now and then (`ERRATA_ODDS`,
// never the first pull; `?errata`) the wheel drops the ball in the box marked ERRATA and an odd book comes instead.
// Where everything is, is worked out from the time alone (`pose`), so skipping or pausing leaves nothing out of place.
// Fixed parts are one mesh a material; no lights, only drawn bulbs; not drawn while the reader is on the bookcase's other
// side. `u` is the distance along the bookcase to the right as the reader faces it (world x is −u); z is out from it.
(function(){
  const WALL_Z=-17.45,Z=.27,BALL=.15,RATE=1.1,ERRATA_ODDS=8;
  // [from u, y, to u, y]: the tops of the rails the ball rolls on.
  const TRACKS={bells:[-9.95,5.95,-4.85,5.45],back:[-4.85,4.2,-8.45,3.7],low:[-8.95,2.1,-2.42,1.45],arch:[-1.78,4.95,2.3,4.5],home:[3.75,1.12,5.5,.86]};
  const TUBE=[[10,1.5],[10,3],[10,5],[10,6.35],[9.86,6.82],[9.4,7],[6,7],[2,7],[-2,7],[-6,7],[-9.2,7],[-9.72,6.86],[-9.88,6.4]];
  const CAPSULE=[[4.62,5.45,.27],[5.05,5.98,.32],[5.5,6.12,.45],[5.88,5.85,.62],[5.98,5.3,.75],[5.98,4.6,.8],[5.98,4.02,.8]];
  const BELLS=[-8.6,-7.4,-6.2],SCALE={u:-3.7,y:5.5,half:.75},WHEEL={u:-9.3,y:3,r:.72},SCREW={u:-2.1,y0:1.45,y1:5.1},GLOBE={u:0,y:5.84,r:.46},CATALOGUE={u:3.3,y:3.2,w:1.9,h:1.8},BOOTH={u:3.4,y:5.72,w:2.1,h:1.5},STAMP={u:3.3,y:.72};
  // When things happen, in seconds of the machine's own time.
  const TIMES={tube:[.35,2.3],bells:[2.3,3.5],scale:[3.5,3.95],back:[3.95,4.85],wheel:[4.85,5.6],low:[5.6,6.7],screw:[6.7,7.7],arch:[7.7,8.6],funnel:[8.6,8.78],fall:[9.25,9.42],home:[9.5,10.1],end:10.45};
  const ERRATA={drop:[5.6,5.95],rattle:[5.95,7.2],pop:[7.5,7.9],shrug:[7.9,8.6],end:9.6};
  const DRAWERS=[[0,1,8.72],[2,2,8.86],[1,3,9],[3,0,9.14]];
  const PLATES=['THE WISH GOES OUT','ANNOUNCED','WEIGHED','TURNED OVER','RAISED','TAKEN ROUND THE WORLD','LOOKED UP','CONSIDERED','STAMPED','ERRATA'];
  // Odd books for an erratum, all in the core list.
  const ODD=[13,651,28540,1951,1906,308];
  window.ATHENAEUM_SERENDIPITY={WALL_Z,BALL,RATE,ERRATA_ODDS,TRACKS,TUBE,CAPSULE,TIMES,ERRATA,PLATES,ODD,STAMP,CATALOGUE};
  const clamp01=v=>Math.max(0,Math.min(1,v)),span=(t,[a,b])=>clamp01((t-a)/(b-a)),smooth=k=>k*k*(3-2*k),roll=k=>k*(.45+.55*k),there=(t,a,b,c)=>t<a||t>c?0:t<b?smooth((t-a)/(b-a)):1-smooth((t-b)/(c-b));

  window.createSerendipityMachine=function({THREE,scene,MAT,machine,player,interactables,canvasTexture,collider,sound=()=>{},tone=()=>{},showNotice=()=>{},isReducedMotion=()=>false,forceErrata=false}={}){
    const root=new THREE.Group();root.position.set(0,0,WALL_Z);root.rotation.y=Math.PI;scene.add(root);
    const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.4,...o});
    // The wall faces away from the hall's lamps, so the metal carries a little warmth of its own.
    const mats={brass:std(0xb98a3e,{metalness:.55,roughness:.34,emissive:0x5a3608,emissiveIntensity:.55}),copper:std(0x8a5238,{metalness:.5,roughness:.42,emissive:0x35170a,emissiveIntensity:.4}),
      wood:std(0x6a3d20,{roughness:.6,emissive:0x2a1206,emissiveIntensity:.5}),iron:std(0x3d3b3a,{metalness:.4,roughness:.55,emissive:0x121010}),
      teal:std(0x1f5552,{roughness:.85,emissive:0x0c2b2a,emissiveIntensity:.9}),red:std(0x6e2420,{roughness:.85,emissive:0x2a0908,emissiveIntensity:.6}),cream:std(0xd6c39a,{roughness:.8,emissive:0x4d4128,emissiveIntensity:.6}),
      glass:new THREE.MeshStandardMaterial({color:0xbfe0d8,roughness:.08,metalness:.1,transparent:true,opacity:.2,depthWrite:false,emissive:0x2c4a48,emissiveIntensity:.6})};
    const buckets={},o=new THREE.Object3D();
    const bake=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(1,1,1);o.updateMatrix();return geo.applyMatrix4(o.matrix)};
    const add=(mat,geo,...at)=>{(buckets[mat]||=[]).push(bake(geo,...at))};
    function merge(list){let n=0,m=0;for(const g of list){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}
      const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),index=n>65535?new Uint32Array(m):new Uint16Array(m);let v=0,i=0;
      for(const g of list){const c=g.attributes.position.count;pos.set(g.attributes.position.array,v*3);nor.set(g.attributes.normal.array,v*3);uv.set(g.attributes.uv.array,v*2);
        if(g.index)for(let k=0;k<g.index.count;k++)index[i++]=g.index.getX(k)+v;else for(let k=0;k<c;k++)index[i++]=k+v;v+=c;g.dispose()}
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setIndex(new THREE.BufferAttribute(index,1));return out}
    const mesh=(geo,mat,parent=root)=>{const m=new THREE.Mesh(geo,mat);m.userData={serendipity:true};parent.add(m);return m};
    const group=(u,y,z,parent=root)=>{const g=new THREE.Group();g.position.set(u,y,z);parent.add(g);return g};
    const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(r,h,n=12,r2=r)=>new THREE.CylinderGeometry(r2,r,h,n),ball=(r,n=12)=>new THREE.SphereGeometry(r,n,Math.ceil(n*.7));
    // A rod between two points of the wall's own space.
    const rod=(mat,a,b,r=.025,n=7)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),g=cyl(r,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));add(mat,g,...A.add(B).multiplyScalar(.5).toArray())};
    const gear=(r,n,depth=.06)=>{const list=[bake(new THREE.TorusGeometry(r*.84,r*.13,6,Math.max(18,n)),0,0,0),bake(cyl(r*.2,depth*1.6,12),0,0,0,Math.PI/2)];
      for(let i=0;i<3;i++)list.push(bake(box(r*1.6,r*.13,depth*.7),0,0,0,0,0,i*Math.PI/3));for(let i=0;i<n;i++){const a=i/n*Math.PI*2;list.push(bake(box(r*.17,r*.17,depth),Math.cos(a)*r,Math.sin(a)*r,0,0,0,a))}return merge(list)};

    // The rails: two rods and their sleepers, held off the wood by brackets.
    for(const [u0,y0,u1,y1] of Object.values(TRACKS)){const len=Math.abs(u1-u0),n=Math.max(2,Math.round(len/.42)),posts=Math.max(2,Math.round(len/1.35)+1);
      for(const z of [Z-.1,Z+.1])rod('brass',[u0,y0,z],[u1,y1,z],.022,6);
      for(let i=0;i<=n;i++){const k=i/n;add('wood',box(.05,.03,.28),u0+(u1-u0)*k,y0+(y1-y0)*k-.035,Z)}
      for(let i=0;i<posts;i++){const k=.04+.92*i/(posts-1),u=u0+(u1-u0)*k,y=y0+(y1-y0)*k;rod('iron',[u,y-.05,Z],[u,y-.3,.02],.018,5);add('iron',box(.09,.14,.03),u,y-.3,.02)}}

    // Glass tubes with brass collars.
    const curve=pts=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]??Z)),false,'centripetal'),up=curve(TUBE),down=curve(CAPSULE);
    const zAxis=new THREE.Vector3(0,0,1),q=new THREE.Quaternion();
    for(const [c,r,n,collars] of [[up,.19,150,17],[down,.17,40,5]]){(buckets.glass||=[]).push(new THREE.TubeGeometry(c,n,r,10));
      for(let i=0;i<=collars;i++){const k=i/collars,p=c.getPointAt(k),g=new THREE.TorusGeometry(r+.012,.028,6,18);g.applyQuaternion(q.setFromUnitVectors(zAxis,c.getTangentAt(k)));add('brass',g,p.x,p.y,p.z);if(i%2===0&&p.z<.4)add('iron',box(.07,.07,Math.max(.06,p.z-r)),p.x,p.y,(p.z-r)/2)}}
    add('brass',cyl(.26,.2,16,.2),TUBE.at(-1)[0],TUBE.at(-1)[1]-.02,Z);

    // The bells.
    const bellGeo=()=>merge([bake(new THREE.LatheGeometry([[.02,.32],[.09,.31],[.12,.22],[.14,.1],[.21,0]].map(p=>new THREE.Vector2(...p)),16),0,-.34,0),bake(ball(.05,8),0,-.36,0)]);
    mats.bell=mats.brass.clone();mats.bell.side=THREE.DoubleSide;
    const bells=BELLS.map((u,i)=>{const y=6.62-i*.1;rod('iron',[u,y,.02],[u,y,Z+.04],.022,6);const g=group(u,y,Z);const b=mesh(bellGeo(),mats.bell,g);b.scale.setScalar(1.08-i*.1);return g});

    // The scales: a book of no great weight in the far pan.
    {const {u,y}=SCALE;rod('brass',[u,y-1.3,Z],[u,y+.12,Z],.045,10);add('brass',ball(.09),u,y+.18,Z);add('wood',box(.8,.09,.42),u,y-1.34,.21);add('brass',cyl(.17,.09,16,.1),u,y-1.25,Z)}
    const beam=group(SCALE.u,SCALE.y,Z+.05);mesh(merge([bake(box(SCALE.half*2,.06,.05)),bake(cyl(.08,.08,14),0,0,0,Math.PI/2),bake(box(.03,.34,.02),0,.2,0)]),mats.brass,beam);
    const panGeo=book=>{const list=[bake(new THREE.LatheGeometry([[.02,0],[.2,.02],[.3,.1]].map(p=>new THREE.Vector2(...p)),18),0,-.78,0)];for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.5,g=cyl(.008,.74,4),A=new THREE.Vector3(Math.cos(a)*.29,-.69,Math.sin(a)*.29),d=A.clone().negate();g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));list.push(bake(g,...A.multiplyScalar(.5).toArray()))}return merge(list)};
    const pans=[-1,1].map(s=>{const g=group(0,0,Z-.05);mesh(panGeo(),mats.bell,g);if(s>0){const b=mesh(merge([bake(box(.3,.09,.22),0,-.69,0),bake(box(.26,.08,.2),.01,-.6,0,0,.3)]),mats.red,g);b.userData.weight=true}return g});

    // The paddle wheel, and the box it drops things in when it is in a mood.
    const wheel=group(WHEEL.u,WHEEL.y,Z);{const list=[],r=WHEEL.r;for(const z of [-.16,.16])list.push(bake(new THREE.TorusGeometry(r*.93,.025,6,32),0,0,z));for(let i=0;i<8;i++){const a=i/8*Math.PI*2;list.push(bake(box(r*.36,.03,.32),Math.cos(a)*r*.82,Math.sin(a)*r*.82,0,0,0,a),bake(box(r,.03,.03),Math.cos(a)*r*.45,Math.sin(a)*r*.45,-.16,0,0,a))}list.push(bake(cyl(.09,.42,14),0,0,0,Math.PI/2));mesh(merge(list),mats.copper,wheel)}
    rod('iron',[WHEEL.u,WHEEL.y,.01],[WHEEL.u,WHEEL.y,Z],.04,8);
    const errataU=-9.95;add('iron',box(.95,.9,.42),errataU,.62,.22);add('brass',box(1.02,.06,.46),errataU,1.09,.24);add('brass',cyl(.13,.36,16,.27),errataU,1.3,Z);add('brass',box(1.02,.1,.46),errataU,.14,.24);
    const hatch=group(errataU-.33,.5,.445);mesh(merge([bake(box(.66,.44,.03),.33,0,0),bake(ball(.04,8),.58,0,.04)]),mats.red,hatch);

    // The screw that lifts the ball to the top of the arch.
    {const h=SCREW.y1-SCREW.y0,mid=(SCREW.y0+SCREW.y1)/2;(buckets.glass||=[]).push(bake(new THREE.CylinderGeometry(.31,.31,h,20,1,true),SCREW.u,mid,.33));
      for(const y of [SCREW.y0-.04,mid,SCREW.y1+.04])add('brass',new THREE.TorusGeometry(.32,.035,6,24),SCREW.u,y,.33,Math.PI/2);add('brass',cyl(.3,.28,18,.34),SCREW.u,SCREW.y0-.2,.33);add('brass',cyl(.34,.14,18,.12),SCREW.u,SCREW.y1+.13,.33);
      rod('copper',[SCREW.u,.05,.33],[SCREW.u,SCREW.y0-.3,.33],.09,10)}
    const screw=group(SCREW.u,SCREW.y0,.33);{const h=SCREW.y1-SCREW.y0,turns=9,pts=[];for(let i=0;i<=turns*12;i++){const a=i/12*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*.16,i/(turns*12)*h,Math.sin(a)*.16))}
      mesh(merge([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*12,.04,5),bake(cyl(.035,h,8),0,h/2,0)]),mats.copper,screw)}

    // The globe over the archway, turned by a little wheel the ball runs under.
    {const {u,y,r}=GLOBE;rod('brass',[u,y+r+.1,Z+.05],[u,y+r+.1,.01],.025,6);rod('brass',[u,y-r-.42,Z+.05],[u,y+r+.1,Z+.05],.018,6);add('brass',new THREE.TorusGeometry(r+.06,.022,6,40),u,y,Z+.05,0,0,0)}
    const globe=group(GLOBE.u,GLOBE.y,Z+.05);globe.rotation.z=-.2;
    const globeTexture=canvasTexture((c,W,H)=>{c.fillStyle='#4c7f86';c.fillRect(0,0,W,H);c.strokeStyle='rgba(230,215,170,.35)';c.lineWidth=1;for(let i=1;i<12;i++){c.beginPath();c.moveTo(i*W/12,0);c.lineTo(i*W/12,H);c.stroke()}for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*H/6);c.lineTo(W,i*H/6);c.stroke()}
      c.fillStyle='#d9bd80';c.strokeStyle='#6b4a22';for(const poly of (window.ATHENAEUM_LAND||[])){c.beginPath();poly.forEach(([lon,lat],i)=>{const x=(lon+180)/360*W,y=(90-lat)/180*H;i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();c.stroke()}},512,256);
    mesh(ball(GLOBE.r,24),std(0xffffff,{map:globeTexture,roughness:.5,emissive:0xffffff,emissiveMap:globeTexture,emissiveIntensity:.16}),globe);

    // The card catalogue: sixteen drawers, four of which know something.
    const DW=.42,DH=.38,drawerAt=(c,r)=>[CATALOGUE.u+(c-1.5)*.455,CATALOGUE.y+(1.5-r)*.42];
    add('wood',box(CATALOGUE.w,CATALOGUE.h,.36),CATALOGUE.u,CATALOGUE.y,.18);add('wood',box(CATALOGUE.w+.14,.1,.46),CATALOGUE.u,CATALOGUE.y+CATALOGUE.h/2+.04,.22);add('wood',box(CATALOGUE.w+.14,.1,.46),CATALOGUE.u,CATALOGUE.y-CATALOGUE.h/2-.04,.22);
    const drawerFront=()=>[bake(box(DW,DH,.03))],drawerPull=()=>[bake(box(.17,.1,.02),0,.07,.025),bake(ball(.03,8),0,-.08,.04)];
    mats.drawer=mats.wood.clone();mats.drawer.color.setHex(0x744829);
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){if(DRAWERS.some(d=>d[0]===c&&d[1]===r))continue;const [x,y]=drawerAt(c,r);add('drawer',box(DW,DH,.03),x,y,.375);add('brass',box(.17,.1,.02),x,y+.07,.4);add('brass',ball(.03,8),x,y-.08,.415)}
    const drawers=DRAWERS.map(([c,r])=>{const [x,y]=drawerAt(c,r),g=group(x,y,.375);mesh(merge([...drawerFront(),bake(box(DW*.86,DH*.7,.3),0,-.03,-.16)]),mats.drawer,g);mesh(merge(drawerPull()),mats.brass,g);const cards=mesh(merge([bake(box(DW*.72,.05,.26),0,DH*.36,-.17)]),mats.cream,g);cards.userData.cards=true;return g});
    add('brass',cyl(.12,.26,18,.27),2.62,4.36,Z);

    // The date stamp, and the ball's way home.
    add('iron',box(.95,.12,.42),STAMP.u,STAMP.y-.06,.22);add('wood',box(.8,.42,.36),STAMP.u,STAMP.y-.33,.19);for(const s of [-1,1])rod('iron',[STAMP.u+s*.38,STAMP.y,Z-.08],[STAMP.u+s*.38,STAMP.y+1.05,Z-.08],.035,8);add('iron',box(.86,.1,.16),STAMP.u,STAMP.y+1.05,Z-.08);add('cream',box(.42,.012,.26),STAMP.u,STAMP.y+.012,Z+.02);
    const stamp=group(STAMP.u,STAMP.y+.62,Z);mesh(merge([bake(cyl(.035,.5,8),0,.2,0),bake(cyl(.1,.05,14),0,.46,0),bake(box(.36,.1,.24),0,-.07,0)]),mats.brass,stamp);mesh(bake(box(.34,.04,.22),0,-.14,0),mats.red,stamp);

    // The little theatre, and the very small librarian.
    {const {u,y,w,h}=BOOTH;add('teal',box(w,h,.03),u,y,.02);for(const s of [-1,1]){add('wood',box(.1,h,.46),u+s*(w/2+.03),y,.23);add('red',box(.16,h-.1,.05),u+s*(w/2-.1),y,.41);add('red',box(.1,h-.1,.05),u+s*(w/2-.21),y,.39)}add('wood',box(w+.2,.09,.52),u,y-h/2-.02,.26);add('wood',box(w+.2,.1,.52),u,y+h/2+.03,.26);add('red',box(w-.05,.17,.05),u,y+h/2-.1,.42);for(const s of [-1,1])add('brass',ball(.07),u+s*(w/2+.04),y+h/2+.15,.4)}
    const floorY=BOOTH.y-BOOTH.h/2+.03,keeper=group(BOOTH.u,floorY,.2);
    mesh(merge([bake(cyl(.23,.55,16,.1),0,.275,0),bake(cyl(.11,.24,14,.12),0,.62,0)]),std(0x35424f,{roughness:.9,emissive:0x141c24}),keeper);mesh(bake(new THREE.TorusGeometry(.09,.02,6,16),0,.73,0,Math.PI/2),mats.cream,keeper);
    const head=group(0,.87,0,keeper);mesh(ball(.135,16),std(0xd9a883,{roughness:.8,emissive:0x4a2c1c,emissiveIntensity:.6}),head);
    mesh(merge([bake(new THREE.SphereGeometry(.146,16,10,0,Math.PI*2,0,Math.PI*.5),0,.012,-.012,-.35),bake(ball(.07,10),0,.17,-.03)]),std(0x8f8a84,{roughness:.9,emissive:0x2a2826}),head);
    mesh(merge([bake(new THREE.TorusGeometry(.04,.009,5,14),-.05,.01,.125),bake(new THREE.TorusGeometry(.04,.009,5,14),.05,.01,.125),bake(box(.03,.009,.009),0,.01,.13)]),mats.iron,head);
    const arms=[-1,1].map(s=>{const g=group(s*.12,.68,.02,keeper);mesh(merge([bake(cyl(.035,.3,8),0,-.15,0),bake(ball(.042,8),0,-.31,0)]),mats.iron,g);return g});
    const miniBook=color=>{const g=group(0,0,0);const cover=std(color,{roughness:.7,emissive:color,emissiveIntensity:.25});mesh(merge([bake(box(.24,.34,.012),0,0,.035),bake(box(.24,.34,.012),0,0,-.035),bake(box(.014,.34,.08),-.12,0,0)]),cover,g);mesh(bake(box(.22,.31,.058),.005,0,0),mats.cream,g);g.visible=false;g.userData.cover=cover;return g};
    const refused=miniBook(0x4f5f38),chosen=miniBook(0x7a2f2a);
    const capsule=group(0,0,0);mesh(merge([bake(cyl(.13,.05,14),0,.2,0),bake(cyl(.13,.05,14),0,-.2,0)]),mats.brass,capsule);capsule.visible=false;
    add('brass',cyl(.24,.18,16,.2),CAPSULE[0][0],CAPSULE[0][1]-.06,Z);

    // The bellows that send the ball off, the boiler, gauges, idle gears and pipework.
    add('wood',box(1.1,.08,.42),10,.3,.24);add('brass',cyl(.12,.5,14,.19),10,1.35,Z);rod('brass',[10,.05,Z],[10,.3,Z],.06,8);
    const bellows=group(10,.35,Z);mesh(merge([0,1,2,3,4].map(i=>bake(cyl(i%2?.3:.38,.15,16,i%2?.38:.3),0,.08+i*.15,0))),mats.red,bellows);add('brass',cyl(.36,.06,18),10,1.13,Z);
    const boilerU=-6,boilerY=.78;add('copper',new THREE.CylinderGeometry(.29,.29,1.7,18),boilerU,boilerY,.33,0,0,Math.PI/2);for(const s of [-1,0,1])add('brass',new THREE.TorusGeometry(.295,.03,6,20),boilerU+s*.8,boilerY,.33,0,Math.PI/2);for(const s of [-1,1]){add('copper',ball(.285,14),boilerU+s*.83,boilerY,.33);add('iron',box(.1,.5,.36),boilerU+s*.55,.27,.24)}
    add('brass',cyl(.05,.2,10),boilerU+.5,1.15,.33);add('brass',cyl(.05,.07,10,.09),boilerU+.5,1.27,.33);
    rod('copper',[boilerU+1.05,boilerY,.2],[SCREW.u-.3,boilerY,.2],.055,8);rod('copper',[boilerU-1.05,boilerY,.2],[errataU+.45,boilerY,.2],.055,8);rod('brass',[-9.4,.3,.12],[-1.75,.3,.12],.04,7);
    rod('copper',[-4.3,boilerY,.2],[-4.3,3.9,.1],.04,7);rod('copper',[1.72,.05,.14],[1.72,4.3,.14],.05,8);rod('copper',[1.72,2.1,.14],[2.35,2.1,.14],.04,7);
    const cogs=[[-7,2.92,.42,16,1],[-6.28,2.72,.27,10,-1.6],[-5.86,3.08,.21,8,2],[9.35,5.3,.34,13,-1],[8.8,5.62,.23,9,1.45]].map(([u,y,r,n,dir],i)=>{rod('iron',[u,y,0],[u,y,.2],.03,7);const g=group(u,y,.16);mesh(gear(r,n),i%2?mats.copper:mats.brass,g);return [g,dir]});
    const gaugeFace=canvasTexture((c,W,H)=>{c.fillStyle='#e6d8b2';c.beginPath();c.arc(W/2,H/2,W/2,0,7);c.fill();c.strokeStyle=c.fillStyle='#2c2118';c.lineWidth=3;for(let i=0;i<=10;i++){const a=Math.PI*(1.2-i*.14);c.beginPath();c.moveTo(W/2+Math.cos(a)*W*.42,H/2-Math.sin(a)*W*.42);c.lineTo(W/2+Math.cos(a)*W*.34,H/2-Math.sin(a)*W*.34);c.stroke()}c.textAlign='center';c.font=`${W*.12}px Georgia,serif`;c.fillText('LUCK',W/2,H*.78)},128,128);
    const faceMat=std(0x9c917c,{map:gaugeFace,roughness:.7,emissive:0xffffff,emissiveMap:gaugeFace,emissiveIntensity:.08});
    const needles=[];{const faces=[];for(const [u,y,r] of [[-4.95,2.85,.3],[10.42,4.25,.3],[4.75,3.3,.28]]){faces.push(bake(new THREE.CircleGeometry(r,24),u,y,.17));add('brass',new THREE.TorusGeometry(r,.035,7,28),u,y,.17);add('brass',new THREE.CylinderGeometry(r,r,.14,22),u,y,.08,Math.PI/2);const g=group(u,y,.185);mesh(bake(box(.018,r*.78,.012),0,r*.34,0),mats.iron,g);needles.push(g)}mesh(merge(faces),faceMat)}

    // Enamel plates naming each stage, on one sheet.
    const plateTexture=canvasTexture((c,W,H)=>{const w=W/2,h=H/5;PLATES.forEach((text,i)=>{const x=(i%2)*w,y=Math.floor(i/2)*h;c.fillStyle=text==='ERRATA'?'#7d211c':'#efe3c2';c.fillRect(x,y,w,h);c.strokeStyle=text==='ERRATA'?'#efe3c2':'#4a2d17';c.lineWidth=5;c.strokeRect(x+9,y+9,w-18,h-18);c.fillStyle=c.strokeStyle;c.textAlign='center';c.textBaseline='middle';let s=62;do c.font=`bold ${s}px Georgia,serif`;while(c.measureText(text).width>w-44&&(s-=2)>10);c.fillText(text,x+w/2,y+h/2+2)})},1024,512);
    mesh(merge([[8.35,6.6,.06,1.2],[-7.4,5.28,.06,1.1],[SCALE.u,3.98,.06,1],[-9.5,4.12,.06,1.1],[-3.15,2.55,.06,.95],[0,6.55,.42,1.35],[3.62,4.33,.44,1.05],[BOOTH.u,6.62,.55,1.1],[STAMP.u,.4,.4,.8],[errataU,.92,.45,.8]].map(([u,y,z,w],i)=>{w*=1.2;const g=new THREE.PlaneGeometry(w,w*.2),a=g.attributes.uv,x=(i%2)/2,v=1-(Math.floor(i/2)+1)/5;for(let k=0;k<4;k++)a.setXY(k,x+a.getX(k)*.5,v+a.getY(k)*.2);return bake(g,u,y,z)})),std(0x9c917c,{map:plateTexture,roughness:.6,emissive:0xffffff,emissiveMap:plateTexture,emissiveIntensity:.07}));

    // Bulbs, drawn, with the glow each would throw on the wood: dim at rest, bright while it works.
    const BULBS=[[-10.45,5.2],[-5.5,6.35],[-7.9,4.6],[-7.9,2.75],[-3.1,3.35],[-2.1,5.85],[-4,1.2],[1.72,5.6],[2.05,3.3],[4.85,4.55],[4.7,1.9],[6.7,6.45],[9.2,6.3],[10.45,2.6]];
    const bulbMat=new THREE.MeshBasicMaterial({color:0xffd898}),bulbs=new THREE.InstancedMesh(ball(.07,10),bulbMat,BULBS.length);bulbs.userData={serendipity:true};
    BULBS.forEach(([u,y],i)=>{o.position.set(u,y,.2);o.rotation.set(0,0,0);o.updateMatrix();bulbs.setMatrixAt(i,o.matrix);add('brass',cyl(.045,.1,10),u,y-.1,.2);rod('brass',[u,y-.14,.2],[u,y-.14,0],.018,5)});root.add(bulbs);bulbs.computeBoundingSphere();
    const glowTexture=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,190,105,1)');g.addColorStop(.25,'rgba(230,140,60,.42)');g.addColorStop(1,'rgba(120,60,20,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},128,128);
    const glowMat=new THREE.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.4});
    const glow=mesh(merge(BULBS.map(([u,y])=>bake(new THREE.PlaneGeometry(2.5,2.5),u,y,.035))),glowMat);glow.renderOrder=1;

    const puffMat=()=>new THREE.MeshBasicMaterial({map:canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(225,215,200,.75)');g.addColorStop(1,'rgba(200,190,180,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},64,64),transparent:true,depthWrite:false,opacity:0});
    const puffs=[[boilerU+.5,1.35],[TUBE[0][0],1.5]].map(([u,y])=>{const m=mesh(new THREE.PlaneGeometry(.6,.6),puffMat());m.position.set(u,y,.5);m.visible=false;return {m,u,y,t:9}});
    const puff=i=>{if(!isReducedMotion())puffs[i].t=0};

    for(const [key,list] of Object.entries(buckets)){const m=mesh(merge(list),mats[key]);if(key==='glass')m.renderOrder=2}
    const marble=mesh(ball(BALL,18),std(0xf0c46a,{metalness:.6,roughness:.2,emissive:0x9a6416,emissiveIntensity:.7}));marble.visible=false;
    const shine=mesh(new THREE.PlaneGeometry(1.1,1.1),new THREE.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}),marble);shine.position.z=.05;

    // Low parts are solid either side of the archway.
    collider?.(6.3,WALL_Z-.2,9.2,.45,'the serendipity machine');collider?.(-3.5,WALL_Z-.2,3.6,.45,'the serendipity machine');
    const card=(data,u,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));m.position.set(u,y,z);m.userData={type:'serendipity-card',...data};root.add(m);interactables?.push(m)};
    card({title:'A very small librarian',author:'She has read everything the machine sends her, and has views.',action:'ASK HER',reach:9,line:()=>'“No,” she says, to nothing in particular, and straightens her glasses. Pull the lever and she will have something to say it to.'},BOOTH.u,BOOTH.y,.6,BOOTH.w,BOOTH.h);
    card({title:'ERRATA',author:'An iron box with a red hatch. The wheel is meant to miss it.',action:'LISTEN',line:()=>{rattleUntil=clock+1.1;sound(150,.08,'square',.06);setTimeout(()=>sound(120,.08,'square',.06),190);return 'Something in there turns a page. Now and then the wheel drops the ball in here, and the machine sends out whatever it finds.'}},errataU,.7,.6,1,1.1);

    // One run. `pose` puts every moving part where it belongs at machine time t.
    let run=null,clock=0,next=0,rollTick=0,spun=0,rattleUntil=0,idlePuff=4;
    const v=new THREE.Vector3(),onTrack=(key,k)=>{const [u0,y0,u1,y1]=TRACKS[key];return v.set(u0+(u1-u0)*k,y0+(y1-y0)*k+BALL,Z)};
    const lerp=(a,b,k)=>a+(b-a)*k,hop=(a,b,k,lift=0)=>v.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k*k)+lift*Math.sin(k*Math.PI),lerp(a[2]??Z,b[2]??Z,k));
    const tipAt=t=>.3-.62*there(t,3.62,3.9,4.7);                         // the beam: the books are heavier until the ball arrives
    const panY=(s,tip)=>SCALE.y+Math.sin(tip*-s)*SCALE.half;
    function ballAt(t,errata){const T=TIMES,A=TRACKS;
      if(t<T.tube[0])return null;
      if(t<T.tube[1])return up.getPointAt(smooth(span(t,T.tube))*.35+span(t,T.tube)*.65,v);
      if(t<T.bells[1]){const k=span(t,T.bells);return k<.1?hop([-9.88,6.4],[-9.8,A.bells[1]+BALL],k/.1):onTrack('bells',.03+.97*roll((k-.1)/.9))}
      if(t<T.scale[1]){const k=span(t,T.scale),pan=[SCALE.u-SCALE.half,panY(-1,tipAt(t))-.62];return k<.35?hop([-4.85,A.bells[3]+BALL],pan,k/.35):k<.8?v.set(pan[0],pan[1],Z):hop(pan,[-4.95,A.back[1]+BALL],(k-.8)/.2,.12)}
      if(t<T.back[1])return onTrack('back',.03+.97*roll(span(t,T.back)));
      if(t<T.wheel[1]){const k=span(t,T.wheel),a=.95+smooth(k)*4;return v.set(WHEEL.u+Math.cos(a)*WHEEL.r*.86,WHEEL.y+Math.sin(a)*WHEEL.r*.86,Z)}
      if(errata){const k=span(t,ERRATA.drop);return k>=1?null:hop([WHEEL.u+.12,WHEEL.y-.6],[errataU,1.15],k)}
      if(t<T.low[1])return onTrack('low',.02+.98*roll(span(t,T.low)));
      if(t<T.screw[1]){const k=span(t,T.screw);return v.set(SCREW.u,lerp(SCREW.y0+.12,SCREW.y1,k),.33+.13)}
      if(t<T.arch[1])return onTrack('arch',roll(span(t,T.arch)));
      if(t<T.funnel[1])return hop([2.3,4.63],[2.62,4.25],span(t,T.funnel));
      if(t<T.fall[0])return null;
      if(t<T.fall[1])return hop([STAMP.u,2.2],[STAMP.u,STAMP.y+1.15],span(t,T.fall));
      if(t<T.home[0])return hop([STAMP.u,STAMP.y+1.15],[3.8,TRACKS.home[1]+BALL],(t-T.fall[1])/(T.home[0]-T.fall[1]),.15);
      return t<T.home[1]?onTrack('home',roll(span(t,T.home))):null}
    function pose(t,errata=false){
      const p=t<0?null:ballAt(t,errata);marble.visible=!!p;if(p)marble.position.copy(p);
      bellows.scale.y=1-.55*there(t,0,.3,1.1);
      BELLS.forEach((u,i)=>{const [u0,,u1]=TRACKS.bells,hit=TIMES.bells[0]+1.2*(.1+.9*solveRoll((u-u0)/(u1-u0))),d=t-hit;bells[i].rotation.z=d>0&&d<3?Math.sin(d*11)*.42*Math.exp(-d*1.7):0});
      const tip=tipAt(t);beam.rotation.z=tip;pans.forEach((g,i)=>{const s=i?1:-1;g.position.set(SCALE.u+Math.cos(tip)*SCALE.half*s,SCALE.y+Math.sin(tip)*SCALE.half*s,Z+.05)});
      wheel.rotation.z=smooth(span(t,TIMES.wheel))*4+smooth(clamp01((t-5.6)/1.4))*1.2;
      const turning=t>=6.2&&t<8&&!errata;if(turning)screw.rotation.y=(t-6.2)*-9;
      globe.rotation.y=spun+smoothSpin(t,errata);
      DRAWERS.forEach(([, ,at],i)=>{drawers[i].position.z=.375+(errata?0:.3*there(t,at,at+.1,at+.65))});
      stamp.position.y=STAMP.y+.62-(errata?0:.46*there(t,9.4,9.46,9.8));
      const y=floorY+.28;let look=0,nod=0,lift=0;
      const show=(b,u,yy,on)=>{b.visible=on;if(on)b.position.set(u,yy,.3)};
      const outAt=errata?ERRATA.shrug[1]:9.5;
      if(errata){show(refused,0,0,false);const k=smooth(span(t,ERRATA.pop));show(chosen,BOOTH.u+.45,y-.5+.5*k,t>ERRATA.pop[0]&&t<outAt+.2);look=t>ERRATA.rattle[0]&&t<ERRATA.pop[0]?Math.sin((t-5.95)*5)*.8:t>=ERRATA.pop[0]&&t<outAt+.4?.6:0;lift=there(t,7.95,8.15,8.7)}
      else{const inn=smooth(span(t,[7.5,7.95])),gone=span(t,[8.55,8.8]);show(refused,lerp(BOOTH.u-.95,BOOTH.u-.45,inn),y-.55*gone*gone,t>7.5&&t<8.8);refused.rotation.z=gone*.7;
        show(chosen,lerp(BOOTH.u-.95,BOOTH.u-.45,smooth(span(t,[8.85,9.1])))+.98*smooth(span(t,[9.45,9.7])),y+.12*Math.sin(Math.PI*span(t,[9.45,9.7])),t>8.85&&t<9.72);
        look=t>7.6&&t<9.45?-.55:t>=9.45&&t<10.2?.6:0;if(t>7.95&&t<8.55)look+=Math.sin((t-7.95)*21)*.5;if(t>9.1&&t<9.45)nod=.34*Math.abs(Math.sin((t-9.1)*9));lift=there(t,8.4,8.55,8.85)*.6}
      if(errata&&t>=outAt&&t<outAt+.2)chosen.position.x+=.7*span(t,[outAt,outAt+.2]);
      head.rotation.set(nod,look,0);arms[0].rotation.z=-.18-lift*1.5;arms[1].rotation.z=.18+lift*1.5;
      const fly=span(t,[outAt+.2,outAt+.9]);capsule.visible=t>outAt+.2&&fly<1;
      if(capsule.visible){down.getPointAt(fly,capsule.position);capsule.quaternion.setFromUnitVectors(upAxis,down.getTangentAt(fly));chosen.visible=true;chosen.position.copy(capsule.position);chosen.quaternion.copy(capsule.quaternion);chosen.scale.setScalar(.62)}
      else{chosen.scale.setScalar(1);chosen.rotation.set(0,0,0)}
      const shake=errata&&t>ERRATA.rattle[0]&&t<ERRATA.rattle[1];hatch.rotation.y=errata&&t>=ERRATA.rattle[1]?-1.5*(1-clamp01((t-8.6)/.8)):shake||clock<rattleUntil?-Math.abs(Math.sin(clock*31))*.12:0;
    }
    const upAxis=new THREE.Vector3(0,1,0),solveRoll=f=>(-.45+Math.sqrt(.2025+2.2*Math.max(0,f)))/1.1;
    const smoothSpin=(t,errata)=>errata||t<8?0:7*(1-Math.exp(-(t-8)*1.1));
    const EVENTS=errata=>[[.02,()=>{hush(70,.5,'sawtooth',.05);puff(1)}],[.4,()=>hush(240,1.5,'sine',.05)],...BELLS.map((u,i)=>{const [u0,,u1]=TRACKS.bells;return [TIMES.bells[0]+1.2*(.1+.9*solveRoll((u-u0)/(u1-u0))),()=>bell([784,988,1175][i])]}),
      [3.64,()=>hush(320,.12,'triangle',.09)],[4.9,()=>[0,120,240,360].forEach(d=>later(d,()=>hush(180,.06,'square',.03)))],
      ...(errata?[[5.93,()=>hush(90,.35,'square',.08)],[6.25,()=>hush(150,.08,'square',.05)],[6.6,()=>hush(130,.08,'square',.05)],[6.95,()=>hush(160,.08,'square',.05)],[7.2,()=>{hush(80,.5,'sawtooth',.08);puff(0)}],[8.8,()=>hush(300,.6,'sine',.05)]]
        :[[6.75,()=>{puff(0);[0,150,300,450,600,750].forEach((d,i)=>later(d,()=>hush(220+i*45,.07,'triangle',.05)))}],[8,()=>hush(520,.5,'sine',.03)],...DRAWERS.map(d=>[d[2],()=>hush(210,.06,'square',.05)]),[9.45,()=>hush(75,.2,'square',.14)],[9.72,()=>hush(300,.6,'sine',.05)]])];
    const loud=()=>{const d=Math.hypot(player.pos.x+3,(player.pos.z-WALL_Z));return clamp01(1.15-d/26)};
    const hush=(f,d,type,vol)=>{const l=loud();if(l>.05)sound(f,d,type,vol*l)},bell=f=>{const l=loud();if(l>.05)tone(f,0,1.4,.09*l)};
    const later=(ms,go)=>{const at=run;setTimeout(()=>{if(run&&run===at)go()},ms)};
    const rest=()=>{pose(-1);machine.userData.action='PULL LEVER';machine.userData.author='A brass lever waits. Pull it, then stand back.'};
    function finish(){if(!run)return;const {done,errata}=run;spun=(spun+smoothSpin(errata?ERRATA.end:TIMES.end,errata))%(Math.PI*2);run=null;rest();done()}
    // A pull starts a run and returns true; the caller's `done` is called once, when the book is in the tray.
    function start({book,errata=false,done}){if(run||isReducedMotion())return false;
      const color=new THREE.Color(0x7a2f2a);if(typeof book?.color==='string'||typeof book?.color==='number')color.set(book.color);else color.setHSL((Number(book?.id)||0)*.137%1,.6,.1);chosen.userData.cover.color.copy(color);chosen.userData.cover.emissive.copy(color);
      run={t:0,done,errata,events:EVENTS(errata).sort((a,b)=>a[0]-b[0])};next=0;rollTick=0;machine.userData.action='SKIP TO THE BOOK';machine.userData.author='The ball is on its way. Stand back and follow it.';return true}
    function update(t,dt){clock=t;
      const p=player.pos,inHall=Math.abs(p.x)<60&&Math.abs(p.z)<40&&p.y>-1.5;
      // From the south side the bookcase itself hides all of this.
      root.visible=!inHall||p.z<WALL_Z+1.2;
      if(run){if(!inHall){finish();return}
        run.t+=dt*RATE;while(run&&next<run.events.length&&run.events[next][0]<=run.t)run.events[next++][1]();
        if(run.t>=(run.errata?ERRATA.end:TIMES.end)){finish();return}
        const rolling=['bells','back','low','arch','home'].some(k=>run.t>TIMES[k][0]&&run.t<TIMES[k][1])&&!(run.errata&&run.t>5.6);if(rolling&&(rollTick-=dt)<0){rollTick=.11;hush(95+Math.random()*30,.06,'triangle',.05)}
        pose(run.t,run.errata)}
      if(!inHall||!root.visible)return;
      const busy=!!run,still=isReducedMotion();glowMat.opacity+=((busy?.8:.42)-glowMat.opacity)*Math.min(1,dt*4);
      if(!still){for(const [g,dir] of cogs)g.rotation.z+=dt*dir*(busy?1.7:.18);needles.forEach((n,i)=>{n.rotation.z=busy?Math.sin(t*3.1+i*2)*.7+Math.sin(t*7+i)*.25:1.2+Math.sin(t*.7+i*2)*.08});
        if(!busy){hatch.rotation.y=clock<rattleUntil?-Math.abs(Math.sin(t*31))*.12:0;if((idlePuff-=dt)<0){idlePuff=6+Math.random()*7;puff(0)}}}
      for(const s of puffs){s.t+=dt;const k=s.t/1.6;s.m.visible=k<1;if(k<1){s.m.position.y=s.y+k*.75;s.m.scale.setScalar(.35+k*1.1);s.m.material.opacity=.5*(1-k)}}
    }
    function interact(focus){const d=focus?.userData;if(d?.type!=='serendipity-card')return false;showNotice(d.line(),7);return true}
    rest();
    return {root,start,update,interact,pose,skip:finish,forceErrata,get running(){return !!run},get time(){return run?.t??-1},errataDue:pulls=>forceErrata||pulls>1&&Math.random()*ERRATA_ODDS<1};
  };
})();
