// Holmes's chemical corner (27 December 2026, the owner's wish: its flasks were shiny coloured balls): an acid-stained, deal-topped
// table with a shelf of stoppered bottles, a rack of test-tubes, and in the middle what Watson walks in on in The Naval Treaty, a
// large curved retort boiling in the bluish flame of a Bunsen burner and dripping into a two-litre measure.
//
// createChemistryBench({THREE, texture, still}) returns {group, parts, tick(t, dt), TOP, SIZE}. The group stands on the floor at the middle of the
// table, its back to -z; x runs to the right of whoever stands before it. No light: the flame is drawn. Everything is a mesh a material.
(function(){
  'use strict';
  const TAU=Math.PI*2,{sin,cos,max,min,sqrt}=Math,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
  const TOP=1.02,W=3.6,D=1.1,SIZE=[W,D];
  const seeded=n=>()=>(n=n*16807%2147483647)/2147483647;

  // Deal boards, scrubbed, stained and burnt. The left half of the sheet is the top; the right half plain old wood for the rest.
  function deal(c,w,h){
    const r=seeded(41);c.fillStyle='#4a3420';c.fillRect(0,0,w,h);const boards=4,tw=w*.75;
    for(let b=0;b<boards;b++){const y=b*h/boards;c.fillStyle=['#4b3521','#443019','#513a25','#46321f'][b];c.fillRect(0,y,tw,h/boards)}
    for(let i=0;i<520;i++){const y=r()*h,x=r()*w,l=w*(.05+r()*.3);c.strokeStyle=`rgba(${r()<.6?'26,15,8':'116,86,54'},${.08+r()*.16})`;c.lineWidth=.6+r()*1.6;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+r()*5-2.5,x+l*.6,y+r()*5-2.5,x+l,y+r()*4-2);c.stroke()}
    for(let i=0;i<9;i++){const x=r()*tw,y=r()*h;c.fillStyle='rgba(24,13,7,.6)';c.beginPath();c.ellipse(x,y,5+r()*6,2+r()*3,0,0,7);c.fill()}
    c.fillStyle='rgba(12,7,4,.85)';for(let b=1;b<boards;b++)c.fillRect(0,b*h/boards-1.5,tw,3);
    // stains: rings left by wet glass, pools of acid eaten dark with a pale edge, and burns
    const blot=(x,y,q,inner,edge)=>{c.beginPath();for(let i=0;i<=26;i++){const a=i/26*TAU,k=q*(1+.16*sin(a*3+x)+.1*sin(a*5+y));c.lineTo(x+cos(a)*k*1.15,y+sin(a)*k)}c.closePath();c.fillStyle=inner;c.fill();c.strokeStyle=edge;c.lineWidth=2.5;c.stroke()};
    for(let i=0;i<17;i++)blot(r()*tw,r()*h,8+r()*r()*46,['rgba(20,11,6,.55)','rgba(58,28,8,.5)','rgba(66,54,20,.38)','rgba(30,34,28,.42)'][i%4],i%3?'rgba(14,8,4,.4)':'rgba(140,112,72,.3)');
    for(let i=0;i<12;i++){c.strokeStyle=`rgba(18,10,6,${.25+r()*.3})`;c.lineWidth=2+r()*2.5;const a=r()*6;c.beginPath();c.arc(r()*tw,r()*h,14+r()*14,a,a+3.5+r()*2.7);c.stroke()}
    for(let i=0;i<8;i++){const x=r()*tw,y=r()*h,q=10+r()*24,g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(4,3,2,.9)');g.addColorStop(.5,'rgba(10,6,4,.6)');g.addColorStop(1,'rgba(20,11,6,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}
  }

  function createChemistryBench({THREE,texture=null,own=v=>v,still=false}={}){
    const group=new THREE.Group();group.name='chemistry-bench';
    const kinds={wood:[],solid:[],glass:[],liquid:[]},E=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3();
    // Stand a shape somewhere, in one plain colour (or colour(x,y,z) in its own metres).
    const add=(kind,g,color,x,y,z,o={})=>{const {rx=0,ry=0,rz=0,s=1}=o,m=new THREE.Matrix4().compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(s,s,s)),p=g.attributes.position,c=new Float32Array(p.count*3),k=new THREE.Color();
      for(let i=0;i<p.count;i++){const q=typeof color==='function'?color(p.getX(i),p.getY(i),p.getZ(i)):color;k.set(q);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.applyMatrix4(m);kinds[kind].push(g)};
    const turned=(pts,n=22)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(max(a,1e-4),b)),n),rod=(r,l,n=10,r2=r)=>new THREE.CylinderGeometry(r2,r,l,n),box=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
    // A tube along points, its radius r(t).
    const pipe=(points,r,nt=40,na=14)=>{const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal'),f=curve.computeFrenetFrames(nt,false),pos=[],nor=[],ix=[],uv=[],v=new THREE.Vector3(),n=new THREE.Vector3();
      for(let i=0;i<=nt;i++){const t=i/nt;curve.getPointAt(t,v);for(let j=0;j<=na;j++){const a=j/na*TAU;n.copy(f.normals[i]).multiplyScalar(cos(a)).addScaledVector(f.binormals[i],sin(a));const q=r(t);pos.push(v.x+n.x*q,v.y+n.y*q,v.z+n.z*q);nor.push(n.x,n.y,n.z);uv.push(0,0)}}
      for(let i=0;i<nt;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;ix.push(a,a+1,b,b,a+1,b+1)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
    const IRON='#16130f',BRASS='#33240d',CORK='#33210f',OAK='#b9aea2';

    // ---- the table ----
    const r=seeded(97),grain=(g,along,k=1)=>{// lay the sheet's plain strip along a piece of wood
      const p=g.attributes.position,u=g.attributes.uv,a=r()*.7;for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],l=q[along],o=q[(along+1)%3]+q[(along+2)%3];u.setXY(i,.765+(o*.31+.5)%1*.02*k,((l*.33+a)%1+1)%1)}return g};
    const beam=(a,b,c,x,y,z,o={})=>{const s=[a,b,c],along=s.indexOf(max(a,b,c));add('wood',grain(box(a,b,c),along),o.color||'#a89684',x,y,z,o)};
    {const g=box(W,.06,D,24,1,6),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)if(n.getY(i)>.5)u.setXY(i,(p.getX(i)/W+.5)*.745,.5-p.getZ(i)/D);else u.setXY(i,.77,p.getX(i)*.3+.5);add('wood',g,OAK,0,TOP-.03,0)}
    const LEG=[[.05,0],[.052,.04],[.036,.075],[.03,.16],[.046,.2],[.05,.24],[.043,.28],[.05,.5],[.054,.58],[.04,.62],[.054,.655],[.054,.7]];
    for(const x of [-1.66,1.66])for(const z of [-.42,.42]){add('wood',grain(turned(LEG,18),1),'#a08c78',x,0,z);beam(.115,.27,.115,x,.83,z)}
    beam(3.24,.17,.035,0,.875,.44);beam(3.24,.17,.035,0,.875,-.44);for(const x of [-1.68,1.68])beam(.035,.17,.8,x,.875,0);
    for(const x of [-.8,.8]){beam(.86,.115,.02,x,.875,.462,{color:'#bba892'});add('solid',turned([[0,0],[.012,0],[.012,.012],[.026,.022],[.026,.034],[.014,.042],[0,.044]],16),BRASS,x,.875,.472,{rx:Math.PI/2})}
    beam(3.2,.03,.72,0,.24,0);

    // ---- glass ----
    const tint={clear:'#c9d6cf',green:'#5c7a58',brown:'#6a3a12',blue:'#28406e'};
    const label=(rad,y,h,wide,x,z,turn=0)=>{const n=8,g=new THREE.CylinderGeometry(rad+.0012,rad+.0012,h,n,1,true,-wide/2,wide),c='#8d7a55';add('solid',g,c,x,y,z,{ry:turn});for(const [dy,k] of [[h*.22,.72],[0,.5],[-h*.2,.62]])add('solid',new THREE.CylinderGeometry(rad+.002,rad+.002,h*.055,n,1,true,-wide/2*k,wide*k),'#1c130b',x,y+dy,z,{ry:turn})};
    // A stoppered bottle: `fill` of it is full of something.
    const bottle=(x,y,z,{rad=.05,h=.17,glass='clear',fill=.6,of='#3a2410',cork=false,mark=true,turn=0}={})=>{const sh=h*.68,n=.36*rad+.006;
      add('glass',turned([[0,.003],[rad*.93,0],[rad,.007],[rad,sh],[rad*.93,sh+.014],[n*1.25,sh+.034],[n,sh+.045],[n,h],[n*1.45,h+.002],[n*1.45,h+.009],[n*.8,h+.01]]),tint[glass],x,y,z);
      if(fill)add('liquid',turned([[0,.007],[rad*.9,.007],[rad*.9,sh*fill],[0,sh*fill]],18),of,x,y,z);
      if(cork)add('solid',rod(n*.82,.03,12,n*.95),CORK,x,y+h+.011,z);else add('glass',turned([[n*.7,h-.01],[n*.8,h+.01],[n*.5,h+.016],[n*1.5,h+.024],[n*1.7,h+.034],[n*1.1,h+.046],[0,h+.049]],16),tint[glass],x,y,z);
      if(mark)label(rad,y+sh*.52,sh*.46,1.7,x,z,turn)};
    // The shelf along the back: two boards on turned uprights, and the bottles in their rows.
    const back=-.4,L=-1.72,R=.28,low=TOP+.0,mid=TOP+.4,high=TOP+.76;
    for(const x of [L,(L+R)/2,R]){beam(.03,.8,.2,x,TOP+.4,back)}for(const y of [mid,high])beam(R-L+.03,.024,.21,(L+R)/2,y,back);beam(R-L+.03,.045,.012,(L+R)/2,mid+.034,back+.1,{color:'#8d7966'});
    const kindsOf=[['brown',.7,'#110803',true],['clear',.55,'#392f12',true],['green',.5,'#131a11',true],['clear',.75,'#444139',false],['blue',.4,'#0b101b',true],['brown',.5,'#110803',true],['clear',.35,'#2d0d09',true],['clear',.6,'#172723',true],['green',.65,'#131a11',false]];
    let k=0;for(const [y,tall] of [[low,.3],[mid+.012,.27],[high+.012,.3]])for(let x=L+.1;x<R-.07;){const rad=.034+r()*.026,h=min(tall,.14+r()*.15),[glass,fill,of,mark]=kindsOf[(k*5+(r()*3|0))%9];k++;if(Math.abs(x+rad-(L+R)/2)<rad+.03&&y<high){x+=.07;continue}
      if(r()>.1)bottle(x+rad,y,back+(r()-.5)*.03,{rad,h,glass,fill,of,mark,cork:r()<.35,turn:(r()-.5)*.7});x+=rad*2+.016+r()*.03}

    // ---- the retort over its burner (The Naval Treaty) ----
    const bx=.86,bz=-.02,by=TOP+.42,rad=.118;
    const glassPath=[[bx-.012,by+.06,bz],[bx+.01,by+.128,bz],[bx+.075,by+.172,bz],[bx+.17,by+.152,bz],[bx+.3,by+.07,bz],[bx+.44,by-.035,bz],[bx+.545,by-.135,bz]];
    add('glass',new THREE.SphereGeometry(rad,34,24),tint.clear,bx,by,bz);add('glass',pipe(glassPath,t=>mix(.071,.0105,smooth(0,.55,t))*mix(1,.72,t),56,18),tint.clear,0,0,0);add('glass',turned([[.014,0],[.017,.01],[.017,.03],[.011,.034]],12),tint.clear,bx-.045,by+.1,bz,{rz:.3});
    add('solid',rod(.0105,.026,10),CORK,bx-.057,by+.143,bz,{rz:.3});
    {const pts=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+i/16*(Math.PI/2+.12);pts.push([cos(a)*rad*.955,sin(a)*rad*.955])}pts.push([0,pts.at(-1)[1]]);add('liquid',turned(pts,28),'#2d1a06',bx,by,bz)}
    // its ring stand: foot, rod, ring and gauze
    const sx=bx-.2;add('solid',box(.3,.022,.18),IRON,sx+.08,TOP+.011,bz-.04);add('solid',rod(.0085,.78),IRON,sx,TOP+.4,bz-.09);add('solid',new THREE.SphereGeometry(.014,12,9),IRON,sx,TOP+.79,bz-.09);
    const ring=by-rad+.026;add('solid',new THREE.TorusGeometry(.083,.006,8,30),IRON,bx,ring,bz,{rx:Math.PI/2});add('solid',rod(.006,.15),IRON,bx-.14,ring,bz-.054,{rz:Math.PI/2,ry:.6});add('solid',box(.036,.034,.036),IRON,sx,ring,bz-.09);add('solid',rod(.005,.05),BRASS,sx-.035,ring,bz-.09,{rz:Math.PI/2});
    // the burner: a brass tube with a collar on an iron foot, and its india-rubber gas pipe
    add('solid',turned([[0,0],[.062,0],[.064,.008],[.05,.016],[.018,.026],[.013,.034],[0,.034]],24),IRON,bx,TOP,bz);add('solid',turned([[.0105,.03],[.0165,.034],[.0165,.062],[.0105,.066],[.0105,.158],[.013,.16],[.013,.17],[.0085,.17]],18),BRASS,bx,TOP,bz);
    add('solid',pipe([[bx,TOP+.04,bz],[bx+.05,TOP+.036,bz+.03],[bx+.12,TOP+.012,bz+.12],[bx+.02,TOP+.011,bz+.24],[bx-.2,TOP+.011,bz+.2],[bx-.42,TOP+.011,bz-.02],[bx-.5,TOP+.011,bz-.24],[bx-.5,TOP+.011,bz-.53]],()=>.0092,70,8),'#2a120c',0,0,0);
    // the two-litre measure under the beak, a little way full
    const mx=bx+.56,mh=.25,full=.095;add('glass',turned([[0,.004],[.068,0],[.071,.008],[.071,mh-.012],[.078,mh],[.073,mh-.002]],30),tint.clear,mx,TOP,bz);add('liquid',turned([[0,.008],[.066,.008],[.066,full],[0,full]],24),'#433715',mx,TOP,bz);
    for(let i=1;i<9;i++)add('solid',new THREE.CylinderGeometry(.0716,.0716,.0022,8,1,true,-.2,i%2?.26:.42),'#a39c86',mx,TOP+.01+i*.0245,bz);

    // ---- the front of the table ----
    // a rack of test-tubes, one of them flushed a dull, dirty crimson
    const tx=-.98,tz=.1;beam(.62,.022,.13,tx,TOP+.011,tz,{color:'#a18468'});beam(.62,.016,.095,tx,TOP+.125,tz,{color:'#a18468'});for(const s of [-1,1])beam(.022,.15,.1,tx+s*.3,TOP+.075,tz,{color:'#a18468'});
    ['#3f3411','#121d1a','#2d0907','','#3a372b','#181f2d','#311d08'].forEach((of,i)=>{const x=tx-.24+i*.08,y=TOP+.022,q=.0165,lean=(r()-.5)*.05,bowl=[];for(let j=0;j<=6;j++){const a=-Math.PI/2+j/6*Math.PI/2;bowl.push([cos(a)*q,q+sin(a)*q])}
      add('glass',turned([...bowl,[q,.192],[q*1.22,.198],[q,.2]],16),tint.clear,x,y,tz,{rz:lean});if(of){const f=.05+r()*.07;add('liquid',turned([...bowl.map(([a,b])=>[a*.86,b*.95+.001]),[q*.86,f],[0,f]],14),of,x,y,tz,{rz:lean})}});
    // a conical flask, a beaker with a glass rod in it, a round flask on a cork ring
    const flask=(x,z,h,of,f)=>{const a=h*.42,n=.018,R0=y=>y<h*.68?mix(a,n,Math.pow(y/(h*.68),.92)):n;add('glass',turned([[0,.003],[a*.94,0],[a,.01],[R0(h*.35),h*.35],[R0(h*.6),h*.6],[n,h*.7],[n,h],[n*1.35,h+.004],[n*.9,h+.006]],26),tint.clear,x,TOP,z);add('liquid',turned([[0,.006],[a*.93,.006],[R0(h*f)*.95,h*f],[0,h*f]],22),of,x,TOP,z)};
    flask(-.42,.1,.2,'#2b3a2c',.3);flask(-.25,.22,.15,'#5e3a0e',.38);
    add('glass',turned([[0,.003],[.05,0],[.054,.008],[.054,.128],[.059,.134],[.054,.133]],24),tint.clear,-1.44,TOP,.2);add('liquid',turned([[0,.006],[.05,.006],[.05,.05],[0,.05]],20),'#353229',-1.44,TOP,.2);add('glass',rod(.0042,.23,8),tint.clear,-1.43,TOP+.118,.2,{rz:-.32});
    add('solid',new THREE.TorusGeometry(.036,.013,9,22),CORK,.42,TOP+.013,.26,{rx:Math.PI/2});add('glass',new THREE.SphereGeometry(.066,24,18),tint.clear,.42,TOP+.078,.26);add('glass',turned([[.0165,0],[.0155,.1],[.02,.105],[.0155,.107]],16),tint.clear,.42,TOP+.138,.26);{const pts=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i/10*Math.PI*.42;pts.push([cos(a)*.0625,sin(a)*.0625])}pts.push([0,pts.at(-1)[1]]);add('liquid',turned(pts,22),'#250806',.42,TOP+.078,.26)}
    // a china mortar and its pestle, an evaporating dish, a watch-glass
    const CHINA='#77736a';add('solid',turned([[0,0],[.042,0],[.044,.01],[.036,.018],[.06,.05],[.071,.088],[.066,.09],[.052,.056],[0,.034]],28),CHINA,1.52,TOP,.27);add('solid',turned([[0,0],[.017,.004],[.02,.018],[.009,.034],[.008,.1],[.0125,.112],[.011,.13],[0,.134]],14),'#6a5f4d',1.505,TOP+.038,.262,{rz:-.62,ry:.5});
    add('solid',turned([[0,.002],[.026,0],[.05,.022],[.062,.034],[.058,.034],[.026,.008],[0,.007]],24),CHINA,1.22,TOP,.34);
    // his notes under a pipette, a book of blue litmus-paper, one slip of it turned red
    const PAGE='#83775c';add('solid',box(.24,.012,.31),'#22130d',.05,TOP+.006,.3,{ry:.18});for(const [s,q] of [[-1,.17],[1,.2]]){add('solid',box(.11,.008,.285),PAGE,.05+s*.0565*cos(.18),TOP+.016,.3-s*.0565*sin(.18),{ry:q,rz:s*.03})}
    {const R1=seeded(5);for(const s of [-1,1])for(let i=0;i<13;i++){if(s>0&&i>7)break;const l=.05+R1()*.036,u=s*.0565-.043+l/2,v=-.115+i*.0185;add('solid',box(l,.0006,.0022),'#1d1712',.05+u*cos(.18)+v*sin(.18),TOP+.0216+.0004*(i%2)+Math.abs(u)*.03*s*s,.3-u*sin(.18)+v*cos(.18),{ry:.18,rz:s*.03})}}
    add('glass',turned([[.0022,0],[.0045,.03],[.0045,.09],[.012,.105],[.012,.14],[.0045,.155],[.0045,.25]],10),tint.clear,.2,TOP+.0125,.38,{rz:Math.PI/2,ry:.35});
    add('solid',box(.045,.008,.07),'#1a2844',-.12,TOP+.004,.4,{ry:-.4});for(const [x,z,ry,c] of [[-.055,.42,.5,'#22345a'],[-.17,.33,-.9,'#22345a'],[-.72,.33,.3,'#360d0b']])add('solid',box(.013,.0012,.075),c,x,TOP+.0012,z,{ry});
    // a spirit lamp with its cap beside it
    add('glass',turned([[0,.002],[.036,0],[.05,.02],[.05,.042],[.02,.064],[.015,.07]],22),tint.clear,-.62,TOP,.3);add('liquid',turned([[0,.005],[.034,.005],[.046,.02],[.046,.03],[0,.03]],18),'#231a35',-.62,TOP,.3);add('solid',turned([[.018,.066],[.019,.082],[.008,.086],[.007,.1],[0,.1]],16),BRASS,-.62,TOP,.3);
    // ---- under the table: stoneware jars, a carboy in its basket, a box of spare glass, and his stool ----
    const jar=(x,z,s)=>add('solid',turned([[0,0],[.1,0],[.108,.02],[.108,.17],[.09,.21],[.05,.232],[.046,.262],[.056,.268],[.054,.285],[0,.287]],24),(a,y)=>y>.165?'#33200f':'#645641',x,.256,z,{s});jar(-1.25,-.05,1.05);jar(-.98,.1,.86);jar(-.99,-.2,.95);
    add('glass',turned([[0,.01],[.13,.01],[.17,.09],[.165,.2],[.1,.29],[.03,.33],[.028,.38],[.036,.384]],26),tint.green,.02,.256,-.04);for(let i=0;i<7;i++)add('solid',new THREE.TorusGeometry(.142+.034*sin(i/6*2.3),.0085,6,30),'#3a2814',.02,.268+i*.022,-.04,{rx:Math.PI/2});add('solid',rod(.024,.04),CORK,.02,.65,-.04);
    beam(.5,.2,.4,1.05,.356,.02,{color:'#8f7355'});beam(.52,.014,.42,1.05,.463,.02,{color:'#7d6348'});
    const qx=.32,qz=.86;add('wood',grain(turned([[0,.68],[.17,.68],[.182,.692],[.182,.712],[.17,.722],[0,.714]],30),0),'#8b7460',qx,0,qz);for(let i=0;i<4;i++){const a=i*TAU/4+.5;add('wood',grain(rod(.017,.71,10,.021),1),'#8b7460',qx+cos(a)*.155,.345,qz+sin(a)*.155,{rz:cos(a)*.13,rx:-sin(a)*.13});}add('solid',new THREE.TorusGeometry(.163,.008,8,30),IRON,qx,.25,qz,{rx:Math.PI/2});

    // ---- one mesh a material ----
    const merge=list=>{let n=0,m=0;for(const g of list){n+=g.attributes.position.count;m+=g.index.count}const g=new THREE.BufferGeometry(),A={position:3,normal:3,uv:2,color:3},I=new Uint32Array(m);for(const [name,size] of Object.entries(A)){const a=new Float32Array(n*size);let at=0;for(const q of list){a.set(q.attributes[name].array,at);at+=q.attributes[name].array.length}g.setAttribute(name,new THREE.BufferAttribute(a,size))}
      let at=0,base=0;for(const q of list){for(let i=0;i<q.index.count;i++)I[at++]=q.index.getX(i)+base;base+=q.attributes.position.count;q.dispose()}g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();return own(g)};
    const sheet=texture?.(deal,1536,512)||null,M=THREE.MeshStandardMaterial;
    // Glass is clear where one looks straight through it and gathers at the edges.
    const glass=own(new M({vertexColors:true,roughness:.08,metalness:0,transparent:true,opacity:1,depthWrite:false}));glass.customProgramCacheKey=()=>'bench-glass';
    glass.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float edgeOn=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));float deep=1.-min(min(vColor.r,vColor.g),vColor.b);diffuseColor.a=clamp(mix(.035+.62*deep*deep,.55,pow(edgeOn,3.)),0.,1.);
      float glint=max(max(reflectedLight.directSpecular.r,reflectedLight.directSpecular.g),reflectedLight.directSpecular.b);outgoingLight=outgoingLight*.42+reflectedLight.directSpecular*.5;diffuseColor.a=clamp(diffuseColor.a+glint*.5,0.,1.);\n#include <opaque_fragment>`)};
    const mats={wood:own(new M({map:sheet,vertexColors:true,roughness:.86})),solid:own(new M({vertexColors:true,roughness:.6,metalness:.08})),liquid:own(new M({vertexColors:true,roughness:.25})),glass},parts=[];
    for(const kind of ['wood','solid','liquid','glass']){const m=new THREE.Mesh(merge(kinds[kind]),mats[kind]);m.name='bench-'+kind;m.receiveShadow=true;if(kind==='glass')m.renderOrder=2;group.add(m);parts.push(m)}

    // ---- what moves: the flame, the boiling, and the drops ----
    const u={time:{value:0}},flameMat=own(new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:`uniform float time;varying float h;varying float e;void main(){h=uv.y;vec3 p=position;float w=h*h*.006;p.x+=sin(time*11.+h*5.)*w;p.z+=cos(time*9.3+h*4.)*w;vec4 q=modelViewMatrix*vec4(p,1.);e=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}`,
      fragmentShader:`uniform float time;varying float h;varying float e;void main(){float rim=1.-e;vec3 c=mix(vec3(.015,.07,.3),vec3(.05,.08,.24),h);gl_FragColor=vec4(c*(.35+.9*rim)*(1.-smoothstep(.55,1.,h))*(.92+.08*sin(time*17.)),1.);}`}));
    const flame=new THREE.Mesh(own(turned([[.0085,0],[.0165,.014],[.0185,.034],[.0135,.075],[.005,.118],[0,.13]],20)),flameMat),cone=new THREE.Mesh(own(turned([[.0075,0],[.0085,.01],[.0045,.034],[0,.05]],14)),own(new THREE.MeshBasicMaterial({color:0x1c4f80,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false})));
    for(const m of [flame,cone]){m.position.set(bx,TOP+.17,bz);m.userData.performanceDynamic=true;m.renderOrder=3;group.add(m)}flame.name='bench-flame';
    const wet=own(new M({color:0x4a3a1c,roughness:.2})),drop=new THREE.Mesh(own(new THREE.SphereGeometry(.0052,8,7)),wet),tip=glassPath.at(-1);drop.name='bench-drop';drop.userData.performanceDynamic=true;drop.position.set(...tip);group.add(drop);
    const boil=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.0062,7,6)),wet,12),bm=new THREE.Matrix4(),surface=by+sin(.12)*rad*.955;boil.name='bench-boil';boil.userData.performanceDynamic=true;boil.frustumCulled=false;group.add(boil);
    const tick=t=>{const T=still?0:t;u.time.value=T;const flick=1+.05*sin(T*13)+.04*sin(T*7.7);flame.scale.y=flick;
      const f=(T/2.6)%1,swell=min(1,f/.7),fall=max(0,(f-.7)*2.6);const y=max(TOP+full,tip[1]-.006-4.9*fall*fall);drop.visible=y>TOP+full+.002;drop.position.y=y;drop.scale.setScalar(mix(.35,1,swell));
      for(let i=0;i<12;i++){const p=(T*(1.1+i%4*.17)+i*.37)%1,a=i*2.4+Math.floor(T*(1.1+i%4*.17)+i*.37)*1.9,q=rad*.8*sqrt((i*.618+.13)%1),s=sin(p*Math.PI);bm.makeScale(s,s*.7,s);bm.setPosition(bx+cos(a)*q,surface,bz+sin(a)*q);boil.setMatrixAt(i,bm)}boil.instanceMatrix.needsUpdate=true};
    tick(0);
    return {group,parts,tick,TOP,SIZE,tip,measure:[mx,TOP+mh,bz]}}
  window.createChemistryBench=createChemistryBench;
})();
