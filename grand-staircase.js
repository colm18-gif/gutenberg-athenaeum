// The grand staircase (24 December 2026, the owner's wish: the Grand Hall's stair was bare blocks between posts with no
// handrail, and a blank stone wall towards the hall). The stair stands where it did, at the slope it had (`floorHeight`
// in game.js keeps its own rule for it); this dresses it. Its foot sweeps out round a newel into the hall (`SWEEP`,
// `sweepFloor`), it has a turned balustrade carried on along the gallery, a runner under brass rods, Clio and an owl in
// bronze holding up the lamps, and bookcases built into its side that climb with it (`BAYS`), full of books that have a
// staircase in them. The secret: a thin book, How Many Steps?, asks what Holmes asked Watson. Climb the stair and it
// opens the drawer beneath it, for good. No lights: the lamps' glow is drawn.
(function(){
  'use strict';
  // Thirteen rises from the hall to the gallery: twelve treads and the gallery's own floor.
  const STEPS=12,TOP=5.19,RISE=TOP/(STEPS+1),Z0=6.6,Z1=14.95,GOING=(Z1-Z0)/STEPS,WEST=11.62,EAST=18.73,STONE=12.2,FACE=11.66,RAIL_X=11.85;
  const treadZ=i=>Z0+i*GOING,treadY=i=>RISE*(i+1),slope=RISE/GOING,nosing=z=>RISE+slope*(z-Z0);
  // The lowest three steps run round the newel (x, z) in ellipses, `side` as far out to the west and `back` behind it.
  const SWEEP={x:12,z:8.65,side:.85,back:.45,steps:3};
  // The floor there: the stair's own slope, (z-6)/2, carried round the newel. Null away from the foot.
  function sweepFloor(x,z){
    if(x>=18&&x<19&&z>=6&&z<16)return (z-6)*.5;
    if(x>SWEEP.x||x<9.6||z<6||z>10)return null;
    const dz=z-SWEEP.z,r=Math.hypot((SWEEP.x-x)/SWEEP.side,dz>0?dz/SWEEP.back:dz),h=(SWEEP.z-r-6)*.5;
    return h>.02?h:null}
  // Solid: the bookcase side with its balustrade (from the newel to the gallery), and the owl's newel by the wall.
  const BLOCKS=[[(FACE+12.08)/2,(8.42+15.95)/2,12.08-FACE,15.95-8.42],[18.42,8.65,.5,.5]];
  const PLINTH=.46,PITCH=.92,BAYS=[[9.78,11.12],[11.24,12.58],[12.7,14.02],[14.14,15.46]].map(([a,b],i)=>({a,b,rows:i+1}));
  // [book, words of it, where on its stairs]. The words are checked against the texts by a test.
  const LINES=[
    [558,'Thirty-nine steps, I counted them','A note in a dead man’s pocket-book. All that is left is to find the staircase it belongs to.'],
    [46,'you might have got a hearse up that staircase, and taken it broadwise','Scrooge’s own stairs, on Christmas Eve. He goes up them in the dark, because darkness is cheap.'],
    [708,'So up and up she went, stair after stair','Irene is lost, a little frightened, and about to meet her great-great-grandmother, who has been at the top all along.'],
    [1260,'that dark and spacious staircase, and that long, cold gallery','Jane’s first night at Thornfield. She has not yet asked about the third storey.'],
    [12,'She just kept the tips of her fingers on the hand-rail, and floated gently down','Alice’s new way of going down stairs, in the house behind the looking-glass. The staff ask you not to try it here.'],
    [514,'slid down the banisters, and waited for her at the bottom','Laurie’s way of coming down, and quicker. The staff ask you not to try this one either.'],
    [209,'The apparition had reached the landing halfway up','The governess, a candle, and somebody who has no business to be there.'],
    [8800,'We climb the holy stairs','Dante on the mountain of Purgatory, where every stair is lighter to climb than the one before.'],
    [155,'the clock on the front staircase struck the quarter to two','A long night in the Verinder house, with a diamond gone and everyone awake.'],
    [1400,'I opened the staircase window and had nearly beheaded myself','Pip at Barnard’s Inn, on the top floor, admiring the view of his great expectations.'],
    [11,'I shall think nothing of tumbling down stairs','Alice again, still falling, and looking on the bright side.'],
    [131,'the narrow way lay right up the hill','Christian at the foot of the Hill Difficulty, which has no banister.']
  ];
  const HOLMES={id:1661,first:'You see, but you do not observe.',then:'I know that there are seventeen steps, because I have both seen and observed.'};
  const FOUND='athenaeum-stair-counted',CLIMBED='athenaeum-stair-climbed';
  window.ATHENAEUM_GRAND_STAIR={STEPS,TOP,RISE,GOING,Z0,Z1,SWEEP,sweepFloor,BLOCKS,BAYS,LINES,HOLMES,FACE,treadY,treadZ};

  window.createGrandStaircase=function(o){
    const {THREE,scene,MAT,interactables,collider,canvasTexture,showNotice,findBook,bookMaterial,shelvedBookGeometry,settleBook,queueCover,fillGaps,openCard,openBook,player,glowTexture,wallMaterial,
      sound=()=>{},analytics,isReducedMotion=()=>false,storage=window.localStorage,search=''}=o;
    const load=k=>{try{return storage?.getItem(k)==='1'}catch(e){return false}},save=k=>{try{storage?.setItem(k,'1')}catch(e){}};
    const root=new THREE.Group();root.name='grand-staircase';scene.add(root);
    const walnut=new THREE.MeshStandardMaterial({color:0x65503a,roughness:.5}),rail=new THREE.MeshStandardMaterial({color:0x3a2a1f,roughness:.36}),gilt=new THREE.MeshStandardMaterial({color:0xa98546,roughness:.45,metalness:.25}),bronze=new THREE.MeshStandardMaterial({color:0x6d5334,roughness:.42,metalness:.55});
    if(MAT.darkWood.map){for(const m of [walnut,rail])for(const k of ['normalMap','roughnessMap'])Object.defineProperty(m,k,{configurable:true,enumerable:true,get:()=>MAT.darkWood[k],set(){}})}
    // Fixed pieces are one mesh a material.
    const parts=new Map(),add=(material,geometry,at)=>{const g=geometry.index?geometry.toNonIndexed():geometry;if(at)g.applyMatrix4(at);if(!parts.has(material))parts.set(material,[]);parts.get(material).push(g)};
    const merge=list=>{let n=0;for(const g of list)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;for(const g of list){P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);U.set(g.attributes.uv.array,i*2);i+=g.attributes.position.count;g.dispose()}
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.setAttribute('uv',new THREE.BufferAttribute(U,2));return out};
    const M=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));
    // A box from corner to corner, its grain drawn at one size whatever the box's.
    const block=(material,x0,x1,y0,y1,z0,z1)=>{const w=x1-x0,h=y1-y0,d=z1-z0,g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,n=g.attributes.normal;
      for(let i=0;i<uv.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),a=nx>.5?d:w,b=ny>.5?d:h;uv.setXY(i,uv.getX(i)*a/3,uv.getY(i)*b/3)}add(material,g,M((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))};
    const mesh=(geometry,material,parent=root)=>{const m=new THREE.Mesh(geometry,material);parent.add(m);return m};

    // --- the steps: a riser and a tread with a nosing, wall to balustrade, over the stair's old stone ---
    const T=.07;
    for(let i=0;i<STEPS;i++){const z=treadZ(i),y=treadY(i),x0=i<=SWEEP.steps?SWEEP.x:WEST+.06;
      block(MAT.wood,x0,EAST,i?treadY(i-1)-.02:0,y-T,z,z+.06);block(MAT.wood,i<=SWEEP.steps?SWEEP.x:WEST-.03,EAST,y-T,y,z-.05,z+GOING+.03);if(i===SWEEP.steps)/* its end stops at the newel */block(MAT.wood,WEST-.03,SWEEP.x,y-T,y,8.86,z+GOING+.03);
      /* beside the stone, between it and the wall */block(MAT.wood,17.76,EAST,0,y-T,z+.05,Math.min(z+GOING+.06,15.58));
      if(i>SWEEP.steps){/* a carved bracket under the end of each tread: a scroll and a leaf */
        const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(GOING*.86,0);s.bezierCurveTo(GOING*.84,-.12,GOING*.6,-.1,GOING*.46,-.17);s.bezierCurveTo(GOING*.32,-.25,GOING*.16,-.2,0,-.3);s.closePath();
        add(rail,new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:false,curveSegments:8}),M(FACE-.002,y-T,z+.02,0,-Math.PI/2,0));
        add(gilt,new THREE.TorusGeometry(.05,.012,6,16),M(FACE-.04,y-T-.09,z+.12,0,Math.PI/2,0))}}
    if(wallMaterial){const end=mesh(new THREE.BoxGeometry(EAST-17.76,4.8,.4),wallMaterial);end.position.set((EAST+17.76)/2,2.4,15.4)}
    // The sweep: three rounded steps, each a solid riser and a tread that stands out over it.
    const ellipse=(r,out=0)=>{const s=new THREE.Shape(),a=r*SWEEP.side+out,f=r+out,b=r*SWEEP.back+out,n=22;s.moveTo(.3,-f);s.lineTo(0,-f);
      for(let i=1;i<=n;i++){const t=i/n*Math.PI/2;s.lineTo(-Math.sin(t)*a,-Math.cos(t)*f)}for(let i=1;i<=n;i++){const t=i/n*Math.PI/2;s.lineTo(-Math.cos(t)*a,Math.sin(t)*b)}s.lineTo(.3,b);s.closePath();return s};
    for(let i=0;i<SWEEP.steps;i++){const r=SWEEP.z-treadZ(i),y=treadY(i);
      for(const [out,y0,y1] of [[0,0,y-T],[.05,y-T,y]]){const g=new THREE.ExtrudeGeometry(ellipse(r,out),{depth:y1-y0,bevelEnabled:false,curveSegments:1});const uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)/3,uv.getY(k)/3);add(MAT.wood,g,M(SWEEP.x,y1,SWEEP.z,Math.PI/2,0,0))}}

    // --- the runner, dark blue between gilt borders, held by a brass rod at the back of every tread ---
    const RUN=[13.05,17.15],line=[[Z0-.012,0]];
    for(let i=0;i<STEPS;i++){const z=treadZ(i)-.012,y=treadY(i);line.push([z,y-T-.012],[z-.05,y-T-.012],[z-.05,y+.012],[(i<STEPS-1?treadZ(i+1):Z1)-.012,y+.012])}
    line.push([Z1-.012,TOP+.014],[16.9,TOP+.014]);
    {const P=[],N=[],U=[];let v=0;for(let i=1;i<line.length;i++){const [az,ay]=line[i-1],[bz,by]=line[i],dz=bz-az,dy=by-ay,L=Math.hypot(dz,dy);if(L<1e-4)continue;const n=[0,dz/L,-dy/L],a=[RUN[0],ay,az],b=[RUN[1],ay,az],c=[RUN[1],by,bz],d=[RUN[0],by,bz],v1=v+L/2;
      for(const [p,u,w] of [[b,1,v],[a,0,v],[d,0,v1],[b,1,v],[d,0,v1],[c,1,v1]]){P.push(...p);N.push(...n);U.push(u,w)}v=v1}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
      const tile=canvasTexture((c,w,h)=>{c.fillStyle='#121c2d';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.09)';c.fillRect((i*97)%w,(i*53)%h,2,5)}
        c.fillStyle='#6f5a34';for(const x of [14,34,w-38,w-18])c.fillRect(x,0,x===14||x===w-18?5:3,h);
        c.fillStyle='#3b2022';c.fillRect(21,0,12,h);c.fillRect(w-33,0,12,h);
        const diamond=(x,y,a,b)=>{c.beginPath();c.moveTo(x,y-b);c.lineTo(x+a,y);c.lineTo(x,y+b);c.lineTo(x-a,y);c.closePath()};
        for(const [y,x0] of [[h*.25,w/2],[h*.75,w/2-80],[h*.75,w/2+80]]){c.strokeStyle='#7d6639';c.lineWidth=2.5;diamond(x0,y,62,h*.21);c.stroke();c.fillStyle='#1d3048';diamond(x0,y,40,h*.14);c.fill();c.fillStyle='#8d7544';for(let k=0;k<8;k++){c.save();c.translate(x0,y);c.rotate(k*Math.PI/4);c.beginPath();c.ellipse(0,-15,4.5,12,0,0,Math.PI*2);c.fill();c.restore()}}
        c.fillStyle='#6f5a34';for(const y of [h*.25,h*.75])for(const x of [58,w-58]){c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill()}},512,256);
      tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.anisotropy=4;mesh(g,new THREE.MeshStandardMaterial({map:tile,roughness:1,side:THREE.DoubleSide}))}
    for(let i=0;i<STEPS;i++){const z=(i<STEPS-1?treadZ(i+1):Z1)-.035,y=treadY(i)+.038;add(gilt,new THREE.CylinderGeometry(.016,.016,RUN[1]-RUN[0]+.3,8),M((RUN[0]+RUN[1])/2,y,z,0,0,Math.PI/2));for(const x of [RUN[0]-.15,RUN[1]+.15])add(gilt,new THREE.SphereGeometry(.032,8,6),M(x,y,z))}

    // --- the balustrade: turned spindles, two to a tread, and on along the gallery ---
    const turned=new THREE.LatheGeometry([[.045,0],[.045,.1],[.026,.12],[.034,.15],[.022,.18],[.05,.3],[.054,.36],[.036,.5],[.022,.62],[.034,.65],[.02,.68],[.026,.86],[.036,.88],[.036,1]].map(([x,y])=>new THREE.Vector2(x,y)),8),SP=[];
    for(let i=SWEEP.steps;i<STEPS;i++)for(const f of [.2,.7]){const z=treadZ(i)+GOING*f,y=treadY(i);if(z>8.95&&z<15.5)SP.push([RAIL_X,y,z,nosing(z)+.95-y])}
    const POSTS=[18.9,22.2,25.5,28.9];for(let z=16.12;z<28.8;z+=.264)if(!POSTS.some(p=>Math.abs(p-z)<.2))SP.push([11.5,TOP,z,1.66]);
    const spindles=new THREE.InstancedMesh(turned,walnut,SP.length);SP.forEach(([x,y,z,h],i)=>spindles.setMatrixAt(i,M(x,y,z,0,0,0,[1,h,1])));spindles.computeBoundingSphere();root.add(spindles);
    // The handrail: rounded above, moulded beneath. It climbs from Clio's newel to the gallery's, and goes on level.
    const profile=()=>{const s=new THREE.Shape();s.moveTo(-.055,-.07);s.lineTo(.055,-.07);s.lineTo(.06,-.03);s.quadraticCurveTo(.105,-.01,.1,.03);s.quadraticCurveTo(.08,.075,0,.078);s.quadraticCurveTo(-.08,.075,-.1,.03);s.quadraticCurveTo(-.105,-.01,-.06,-.03);s.closePath();return s};
    const run=(x,y0,z0,y1,z1)=>add(rail,new THREE.ExtrudeGeometry(profile(),{depth:Math.hypot(y1-y0,z1-z0),bevelEnabled:false,curveSegments:6}),M(x,y0,z0,-Math.atan2(y1-y0,z1-z0),0,0));
    const railY=z=>nosing(z)+1;run(RAIL_X,railY(8.8),8.8,railY(15.62),15.62);run(11.5,6.94,15.8,6.94,29);
    /* along the wall, on brass brackets */run(18.5,railY(8.8),8.8,railY(15.5),15.5);for(const z of [9.6,11.2,12.8,14.4]){add(gilt,new THREE.CylinderGeometry(.018,.018,.26,8),M(18.62,railY(z)-.1,z,0,0,Math.PI/2));add(gilt,new THREE.CylinderGeometry(.018,.018,.1,8),M(18.5,railY(z)-.08,z));add(gilt,new THREE.CylinderGeometry(.06,.06,.03,12),M(18.73,railY(z)-.1,z,0,0,Math.PI/2))}
    for(const z of POSTS)block(rail,11.41,11.59,TOP,6.88,z-.09,z+.09);
    // The gallery's edge: a moulding with a gilt line where a plain board was.
    block(rail,11.4,11.5,5.02,5.22,15.02,29);block(rail,11.43,11.5,4.8,4.92,15.02,29);block(gilt,11.44,11.5,4.95,4.975,15.02,29);
    // The rail ends in a scroll before the newel.
    {const pts=[];for(let i=0;i<=46;i++){const t=i/46,a=Math.PI/2+t*Math.PI*3.4,r=.19*(1-t*.78);pts.push(new THREE.Vector3(0,Math.sin(a)*r-.19,-.1-Math.cos(a)*-r))}add(rail,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),46,.05,8),M(RAIL_X,railY(8.8)+.02,8.42))}

    // --- the newels: panelled posts; Clio on the hall's side, the owl by the wall, each under a lamp ---
    const post=(x,z,y0,y1,w)=>{block(rail,x-w/2,x+w/2,y0,y1,z-w/2,z+w/2);block(rail,x-w/2-.05,x+w/2+.05,y0,y0+.16,z-w/2-.05,z+w/2+.05);block(rail,x-w/2-.03,x+w/2+.03,y1-.1,y1-.05,z-w/2-.03,z+w/2+.03);block(rail,x-w/2-.07,x+w/2+.07,y1-.02,y1+.06,z-w/2-.07,z+w/2+.07);
      const a=w/2+.012,b=w/2-.075,y=(y0+.16+y1-.1)/2,h=y1-y0-.42;if(h>.3)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx*a,Z=z+dz*a,s=(u0,u1,v0,v1)=>dx?block(gilt,X-.006,X+.006,v0,v1,z+u0,z+u1):block(gilt,x+u0,x+u1,v0,v1,Z-.006,Z+.006);
        s(-b,b,y-h/2,y-h/2+.014);s(-b,b,y+h/2-.014,y+h/2);s(-b,-b+.014,y-h/2,y+h/2);s(b-.014,b,y-h/2,y+h/2)}};
    const CAP=railY(8.65)+.16;post(RAIL_X,8.65,treadY(2),CAP,.44);post(18.42,8.65,treadY(2),CAP,.44);post(11.62,15.76,4.55,7.12,.3);
    const lathe=(list,seg=16)=>new THREE.LatheGeometry(list.map(([x,y])=>new THREE.Vector2(x,y)),seg),ball=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
    const tube=(list,r,seg=20)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list.map(p=>new THREE.Vector3(...p))),seg,r,7);
    const statue=(x,yaw,list)=>{const at=M(x,CAP+.06,8.65,0,yaw,0);for(const [material,geometry,local] of list){if(local)geometry.applyMatrix4(local);add(material,geometry,at)}};
    const base=[[bronze,lathe([[0,0],[.21,0],[.21,.03],[.18,.05],[.18,.075],[0,.075]],24)]];
    // Both hold their lamps the same way: a stem that comes up behind and leans over.
    const stem=[[bronze,tube([[0,.05,-.15],[0,.4,-.2],[0,.85,-.2],[0,1.08,-.08],[0,1.12,0]],.02)],[bronze,lathe([[.02,1.13],[.075,1.15],[.09,1.18],[.05,1.2],[0,1.2]],14)]];
    statue(RAIL_X,-1.15,[...base,...stem,
      /* sitting upright: haunches, chest, a long-haired bib */[bronze,ball(.15),M(0,.2,-.05,0,0,0,[1,.95,1.05])],[bronze,lathe([[0,.05],[.12,.08],[.135,.2],[.115,.36],[.08,.48],[.05,.54],[0,.56]]),M(0,.02,.02,.1,0,0)],[bronze,ball(.075),M(0,.4,.1,0,0,0,[1.05,1.35,.8])],
      ...[-1,1].map(s=>[bronze,tube([[s*.05,.38,.09],[s*.055,.22,.13],[s*.05,.1,.13]],.032,8)]),...[-1,1].map(s=>[bronze,ball(.042,10,8),M(s*.05,.1,.155,0,0,0,[1,.7,1.35])]),...[-1,1].map(s=>[bronze,ball(.09,12,8),M(s*.11,.15,-.02,0,0,0,[.7,1,1.25])]),
      /* the head, held high */[bronze,ball(.098),M(0,.63,.075,0,0,0,[1.05,.95,.98])],[bronze,ball(.042,10,8),M(0,.6,.165,0,0,0,[1.2,.75,.8])],...[-1,1].map(s=>[bronze,new THREE.ConeGeometry(.043,.1,4),M(s*.062,.735,.055,-.1,Math.PI/4,-s*.22,[1,1,.6])]),...[-1,1].map(s=>[gilt,ball(.014,8,6),M(s*.042,.645,.163)]),
      /* and her tail round her feet */[bronze,tube([[0,.1,-.19],[.14,.1,-.13],[.19,.1,.02],[.13,.105,.15],[.02,.11,.2]],.034,22)]]);
    statue(18.42,Math.PI,[...base,...stem,
      [bronze,lathe([[0,.1],[.09,.12],[.15,.24],[.16,.36],[.13,.5],[.1,.56],[0,.6]]),M(0,.03,0)],...[-1,1].map(s=>[bronze,ball(.13,12,10),M(s*.105,.37,-.03,.12,0,s*.12,[.45,1.45,.9])]),...[0,1,2].flatMap(r=>[-1,0,1].map(k=>[bronze,ball(.03,8,6),M(k*.05+(r%2?.025:0)-.012,.3+r*.07,.15-Math.abs(k)*.015,0,0,0,[1,1.2,.5])])),
      [bronze,ball(.125),M(0,.68,.02,0,0,0,[1.1,.9,1])],...[-1,1].map(s=>[gilt,new THREE.TorusGeometry(.043,.009,6,18),M(s*.052,.69,.133,0,s*.25,0)]),...[-1,1].map(s=>[gilt,ball(.017,8,6),M(s*.052,.69,.138)]),[gilt,new THREE.ConeGeometry(.02,.06,6),M(0,.645,.15,Math.PI*.85,0,0)],
      ...[-1,1].map(s=>[bronze,new THREE.ConeGeometry(.03,.1,5),M(s*.085,.8,.03,0,0,-s*.4)]),...[-1,1].flatMap(s=>[-1,0,1].map(k=>[bronze,ball(.022,8,6),M(s*.06+k*.025,.1,.1,0,0,0,[.8,.8,1.8])]))]);
    const opal=new THREE.MeshBasicMaterial({color:0xffe3b0}),LAMPS=[[RAIL_X,CAP+1.38,8.65],[18.42,CAP+1.38,8.65],[11.62,7.46,15.76]];add(bronze,lathe([[.09,7.17],[.1,7.2],[.04,7.24],[.03,7.29],[.08,7.33],[.05,7.36],[0,7.36]],14),M(11.62,0,15.76));for(const [x,y,z] of LAMPS)add(opal,ball(.135,18,14),M(x,y,z));
    if(glowTexture){const halo=new THREE.SpriteMaterial({map:glowTexture,color:0xffb866,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending});for(const [x,y,z] of LAMPS){const s=new THREE.Sprite(halo);s.position.set(x,y,z);s.scale.set(1.05,1.05,1);s.raycast=()=>{};root.add(s)}}

    // --- the bookcases in its side, climbing with it ---
    const inner=new THREE.Group();inner.position.set(12.13,.3,13);inner.rotation.y=-Math.PI/2;inner.scale.setScalar(.5);root.add(inner);/* books at full size, drawn at half */
    {const s=new THREE.Shape(),end=15.58,first=8.3;s.moveTo(first,0);s.lineTo(end,0);s.lineTo(end,treadY(STEPS-1)-T);for(let i=STEPS-1;i>=SWEEP.steps;i--){s.lineTo(treadZ(i),treadY(i)-T);s.lineTo(treadZ(i),treadY(i-1)-T)}s.lineTo(first,treadY(SWEEP.steps-1)-T);s.closePath();
      for(const b of BAYS){const h=new THREE.Path(),y1=PLINTH+PITCH*b.rows;h.moveTo(b.a,PLINTH);h.lineTo(b.a,y1);h.lineTo(b.b,y1);h.lineTo(b.b,PLINTH);h.closePath();s.holes.push(h)}
      {const b=BAYS[1],h=new THREE.Path();h.moveTo(b.a+.04,.07);h.lineTo(b.a+.04,PLINTH-.06);h.lineTo(b.b-.04,PLINTH-.06);h.lineTo(b.b-.04,.07);h.closePath();s.holes.push(h)}
      const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)/3,uv.getY(k)/3);add(MAT.darkWood,g,M(FACE+.06,0,0,0,-Math.PI/2,0));
      block(MAT.darkWood,FACE+.06,STONE,0,treadY(STEPS-1)-T,15.5,end);}
    for(const b of BAYS){block(MAT.wood2,STONE-.05,STONE-.01,.02,PLINTH+PITCH*b.rows,b.a-.05,b.b+.05);for(let r=0;r<=b.rows;r++)block(MAT.wood2,FACE+.02,STONE,PLINTH+r*PITCH-.05,PLINTH+r*PITCH,b.a-.06,b.b+.06);for(const z of [b.a-.03,b.b+.03])block(MAT.wood2,FACE+.05,STONE,PLINTH-.02,PLINTH+PITCH*b.rows,z-.03,z+.03);
      /* a gilt line round each case */const y1=PLINTH+PITCH*b.rows;for(const [y0,yy,z0,z1] of [[y1+.03,y1+.045,b.a-.03,b.b+.03],[PLINTH-.045,PLINTH-.03,b.a-.03,b.b+.03]])block(gilt,FACE-.008,FACE+.002,y0,yy,z0,z1)}
    /* skirting, with a drawer to each case; the second is a real one */block(rail,FACE-.03,FACE,0,.06,8.9,15.58);
    const drawerFront=(put,z0,z1)=>{put(rail,FACE-.025,FACE+.01,.085,PLINTH-.075,z0,z1);put(gilt,FACE-.032,FACE-.02,.12,.13,z0+.05,z1-.05);put(gilt,FACE-.032,FACE-.02,PLINTH-.12,PLINTH-.11,z0+.05,z1-.05)};
    BAYS.forEach((b,i)=>{if(i===1)return;drawerFront(block,b.a+.05,b.b-.05);for(const t of [.28,.72])add(gilt,ball(.032,10,8),M(FACE-.05,.235,b.a+(b.b-b.a)*t))});

    const lx=z=>(z-13)/.5,ly=y=>(y-.3)/.5,gaps=[],shelved=[],order=LINES.map(l=>l[0]);let next=0;
    const FALSE={bay:1,row:1,z:0};/* the thin book, at the end of the second case's upper shelf */
    BAYS.forEach((b,bay)=>{for(let r=0;r<b.rows;r++){const y=PLINTH+r*PITCH,faces=bay<1||bay===3&&r===1?[.3,.76]:[(bay+r)%2?.3:.7];const at=[];
      for(const f of faces){const id=order[next++],book=id&&findBook(id);if(!book)continue;const z=b.a+(b.b-b.a)*f,bm=new THREE.Mesh(shelvedBookGeometry,bookMaterial(book));bm.position.set(lx(z),ly(y)+.825,.54);bm.rotation.x=-.05;settleBook(bm,book);inner.add(bm);bm.userData={type:'book',book,loaded:false,reach:6.35,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:inner}};interactables.push(bm);queueCover?.(bm);shelved.push(bm);at.push(lx(z))}
      let from=lx(b.a)+.04;const to=lx(b.b)-.04,stop=bay===FALSE.bay&&r===FALSE.row?to-.3:to;for(const x of at.sort((p,q)=>p-q)){gaps.push([from,x-.68,ly(y)]);from=x+.68}gaps.push([from,stop,ly(y)]);if(stop!==to)FALSE.z=13+(to-.14)*.5}});
    fillGaps(inner,gaps.filter(([a,b])=>b-a>.2));
    const face=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),proxy=(w,h,d,x,y,z,data)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),face);m.position.set(x,y,z);m.userData=data;interactables.push(m);return m};
    for(const b of BAYS){const h=PITCH*b.rows;proxy(.02,h,b.b-b.a,STONE-.06,PLINTH+h/2,(b.a+b.b)/2,{type:'book-shelf',title:'A bookcase in the side of the stair',author:'Every book here has a staircase in it somewhere.',action:'SHELVE BOOK',shelf:inner})}

    // --- what there is to look at ---
    const plate=canvasTexture((c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c39a55');g.addColorStop(.5,'#a47c3e');g.addColorStop(1,'#8a6530');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#4a3216';c.lineWidth=5;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#2c1c0c';c.textAlign='center';c.font='bold 46px Georgia, serif';c.fillText('ON THE STAIRS',w/2,h*.47);c.font='italic 30px Georgia, serif';c.fillText('a small collection',w/2,h*.75)},512,192);
    const label=mesh(new THREE.PlaneGeometry(.62,.2325),new THREE.MeshStandardMaterial({map:plate,roughness:.5}));label.position.set(FACE-.012,1.69,10.45);label.rotation.y=-Math.PI/2;label.userData={type:'grand-stair',key:'lines',title:'On the stairs',author:'Books with a staircase in them, shelved in one.',action:'READ'};interactables.push(label);
    const clio=proxy(.5,1,.5,RAIL_X,CAP+.5,8.65,{type:'grand-stair',key:'clio',title:'Clio, in bronze',author:'Sitting very upright, holding up the light.',action:'LOOK'});clio.userData.reach=4.6;
    const owl=proxy(.5,1,.5,18.42,CAP+.5,8.65,{type:'grand-stair',key:'owl',title:'An owl, in bronze',author:'The other lamp, by the wall.',action:'LOOK'});owl.userData.reach=4.6;

    // The thin book, and the drawer under it.
    const thinArt=canvasTexture((c,w,h)=>{c.fillStyle='#4c211c';c.fillRect(0,0,w,h);c.strokeStyle='#a98546';c.lineWidth=3;for(const y of [16,30,h-30,h-16]){c.beginPath();c.moveTo(4,y);c.lineTo(w-4,y);c.stroke()}c.save();c.translate(w/2,h/2);c.rotate(Math.PI/2);c.fillStyle='#c9a660';c.textAlign='center';c.textBaseline='middle';c.font='bold 29px Georgia, serif';c.fillText('HOW MANY STEPS?',0,2);c.restore()},64,384);
    const thinCloth=new THREE.MeshStandardMaterial({color:0x4c211c,roughness:.7}),thin=new THREE.Mesh(new THREE.BoxGeometry(.26,.72,.115),new THREE.MeshStandardMaterial({map:thinArt,roughness:.65}));
    thin.material=[thinCloth,thinCloth,thinCloth,thinCloth,thinCloth,thinCloth];thin.material[1]=new THREE.MeshStandardMaterial({map:thinArt,roughness:.65});const thinY=PLINTH+PITCH*FALSE.row+.36;
    thin.position.set(11.86,thinY,FALSE.z);root.add(thin);thin.userData={type:'grand-stair',key:'steps',title:'How Many Steps?',author:'A thin book, standing a little proud of the rest.',action:'PULL',performanceDynamic:true,noDetailCull:true};interactables.push(thin);
    const drawer=new THREE.Group();root.add(drawer);const inDrawer=new Map(),put=(material,x0,x1,y0,y1,z0,z1)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).toNonIndexed();g.applyMatrix4(M((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));if(!inDrawer.has(material))inDrawer.set(material,[]);inDrawer.get(material).push(g)};
    const db=BAYS[1],d0=db.a+.05,d1=db.b-.05,velvet=new THREE.MeshStandardMaterial({color:0x1f3a30,roughness:1});drawerFront(put,d0,d1);put(MAT.wood2,FACE,STONE-.06,.09,.11,d0+.02,d1-.02);put(velvet,FACE+.02,STONE-.08,.11,.118,d0+.04,d1-.04);for(const z of [d0+.02,d1-.04])put(MAT.wood2,FACE,STONE-.06,.11,.34,z,z+.02);put(MAT.wood2,STONE-.08,STONE-.06,.11,.34,d0+.02,d1-.02);
    const knob=(material,g,at)=>{const n=g.index?g.toNonIndexed():g;n.applyMatrix4(at);inDrawer.get(material).push(n)};for(const t of [.28,.72])knob(gilt,ball(.032,10,8),M(FACE-.05,.235,db.a+(db.b-db.a)*t));
    /* a reading glass, left on the velvet */knob(gilt,new THREE.TorusGeometry(.085,.012,8,24),M(11.88,.135,d1-.3,Math.PI/2,0,0));knob(gilt,new THREE.CylinderGeometry(.013,.018,.2,8),M(11.88,.135,d1-.12,Math.PI/2,0,0));
    for(const [material,list] of inDrawer)mesh(merge(list),material,drawer);
    const holmes=findBook(HOLMES.id);let prize=null;if(holmes){const tray=new THREE.Group();tray.scale.setScalar(.3);tray.position.set(11.9,.155,d0+.36);drawer.add(tray);prize=new THREE.Mesh(shelvedBookGeometry,bookMaterial(holmes));prize.rotation.set(-Math.PI/2,0,0);tray.add(prize);
      prize.userData={type:'book',book:holmes,loaded:false,home:{position:prize.position.clone(),quaternion:prize.quaternion.clone(),parent:tray}};queueCover?.(prize)}
    let climbed=load(CLIMBED),found=load(FOUND)||new URLSearchParams(search).has('steps'),open=found?1:0,tip=0,tipUntil=0,line_=Math.floor(Math.random()*LINES.length),clock=0;
    const reveal=()=>{if(prize&&!interactables.includes(prize))interactables.push(prize)};if(found)reveal();if(prize)prize.visible=open>0;
    const place=()=>{drawer.position.x=-.5*open*open*(3-2*open);thin.position.x=11.86-.1-tip*.16;thin.rotation.z=tip*.32};place();

    for(const [material,list] of parts)mesh(merge(list),material);
    for(const [x,z,w,d] of BLOCKS)collider(x,z,w,d,'grand staircase',-1,20);

    function interact(focus){const data=focus?.userData;if(data?.type!=='grand-stair')return false;
      if(data.key==='lines'){const [id,quote,where]=LINES[line_=(line_+1)%LINES.length],book=findBook(id);openCard({kicker:'On the stairs',title:book?.title||'A staircase',text:`“${quote}”\n\n${where}`,go:()=>openBook(id,quote),label:'Read on from there',note:'The book opens at the page. The plate has other stairs, if you read it again.'})}
      else if(data.key==='clio')showNotice('Clio, in bronze, holding up the lamp. She sat for it for eleven minutes, in a spirit of public service, and thinks the whiskers are a little short.',7);
      else if(data.key==='owl')showNotice('An owl, for wisdom, on the wall side. It was here before Clio’s statue and was not asked about the new arrangement.',6);
      else if(data.key==='steps'){tipUntil=clock+1.1;sound(190,.09,'triangle',.04);
        if(!climbed&&!found){showNotice(`On the only page: “${HOLMES.first}” And under it, in pencil: how many steps has this stair? Go up it to the gallery, then come back and ask me again.`,9);return true}
        const first=!found;if(first){found=true;save(FOUND);reveal();analytics?.track?.('Hidden Area Found',{area:'stair-drawer'});setTimeout(()=>sound(95,.3,'sawtooth',.02),350)}if(prize)prize.visible=true;
        openCard({kicker:'How Many Steps?',title:'Thirteen',text:`Twelve treads, and the gallery’s own floor makes thirteen. Nobody who works here had noticed.\n\nHolmes put it to Watson, who had been up the stairs at Baker Street some hundreds of times and could not say. “${HOLMES.then}”\n\n${first?'Below you, a drawer in the side of the stair has slid open.':'The drawer below is open, as you left it.'}`,go:()=>openBook(HOLMES.id,HOLMES.first),label:'Read the scene',note:'A Scandal in Bohemia, the first of the Adventures.'})}
      return true}
    function update(t,dt){clock+=dt;const p=player.pos;if(!climbed&&p.y>4.6&&p.x>11&&p.x<19&&p.z>15.4&&p.z<20){climbed=true;save(CLIMBED)}
      const want=found?1:0,lean=clock<tipUntil?1:0;if(open===want&&tip===lean)return;const fast=isReducedMotion();
      open=fast?want:Math.min(want,open+dt/1.2);tip=fast?lean:lean?Math.min(1,tip+dt*5):Math.max(0,tip-dt*3);place()}
    return {root,interact,update,floor:sweepFloor,shelved,thin,drawer,prize,get found(){return found},get climbed(){return climbed}};
  };
})();
