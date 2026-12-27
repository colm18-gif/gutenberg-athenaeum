// Two of Holmes's habits at 221B, from The Musgrave Ritual (27 December 2026, the owner's wish: they were orange sticks in a pot, and
// beads on the wall): his cigars in the coal-scuttle, and a patriotic V. R. in bullet-pocks.
//
// createCoalScuttle({THREE}) returns {group, parts}: a japanned helmet scuttle with a brass rim, coal in it and cigars on the coal, its
// spout to +z, standing on the floor. bulletPocks(context, w, h) draws the letters on a clear sheet, 5 across to 3 down. No light, no files.
(function(){
  'use strict';
  const TAU=Math.PI*2,{sin,cos,max,min,PI}=Math,mix=(a,b,t)=>a+(b-a)*t,seeded=n=>()=>(n=n*16807%2147483647)/2147483647;

  function createCoalScuttle({THREE,own=v=>v}={}){
    const group=new THREE.Group(),lists={body:[],heap:[]},E=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3();group.name='coal-scuttle';
    const add=(kind,g,color,x=0,y=0,z=0,{rx=0,ry=0,rz=0,s=1,order='XYZ'}={})=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);const p=g.attributes.position,c=new Float32Array(p.count*3),k=new THREE.Color();for(let i=0;i<p.count;i++){k.set(typeof color==='function'?color(p.getX(i),p.getY(i),p.getZ(i)):color);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
      g.setAttribute('color',new THREE.BufferAttribute(c,3));g.applyMatrix4(new THREE.Matrix4().compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,order)),S.set(s,s,s)));lists[kind].push(g)};
    // The bowl: round at the foot, drawn out in front into a spout that rises. rim(a) is its edge, a = 0 to the front.
    const front=a=>Math.pow(max(0,cos(a)),2.2),bowl=(a,v,out=0)=>{const f=front(a),belly=mix(.118,.205,Math.pow(sin(min(1,v*1.08)*PI/2),.8)),q=belly+f*.15*v*v+out;return [sin(a)*q,.075+v*(.265+.105*f+.02*(1-cos(a*2))*.5),cos(a)*q]};
    const skin=(out,flip)=>{const nu=48,nv=16,pos=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)pos.push(...bowl(i/nu*TAU,j/nv,out));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(...(flip?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1]))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
      const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j,b=nu*(nv+1)+j,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g};
    const JAPAN='#0d0b0a',BRASS='#4a3413',tube=(pts,r,closed=false,n=60)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed),n,r,8,closed);return g},turned=pts=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(max(a,1e-4),b)),36);
    add('body',skin(0,false),JAPAN);add('body',skin(-.006,true),'#070605');
    add('body',turned([[0,0],[.128,0],[.132,.01],[.122,.022],[.09,.045],[.088,.06],[.118,.077],[.121,.084]]),(x,y)=>y<.024?BRASS:JAPAN);
    add('body',tube(Array.from({length:40},(_,i)=>bowl(i/40*TAU,1,-.002)),.0065,true,90),BRASS);add('body',tube(Array.from({length:36},(_,i)=>bowl(i/36*TAU,.42,.001)),.003,true,72),BRASS);
    // a hoop to carry it by, fallen back, on two lugs, and a loop behind to tip it with
    const lug=bowl(PI/2,.93);for(const s of [-1,1])add('body',new THREE.SphereGeometry(.014,12,9),BRASS,s*(lug[0]+.006),lug[1],0);
    add('body',tube(Array.from({length:17},(_,i)=>{const a=i/16*PI,l=sin(a)*.235;return [cos(a)*(lug[0]+.008),lug[1]+l*.72,-l*.7]}),.0065),BRASS);{const h=lug[1]+.235*.72,z=-.235*.7;add('body',new THREE.CylinderGeometry(.0135,.0135,.12,14),'#1b0f08',0,h,z,{rz:PI/2})}
    {const at=bowl(PI,.72);add('body',tube([[0,at[1]+.03,at[2]+.004],[0,at[1]+.034,at[2]-.05],[0,at[1]-.03,at[2]-.062],[0,at[1]-.075,at[2]-.012]],.0065,false,24),BRASS)}
    // coal, to a little below the rim, heaped towards the spout
    const r=seeded(23),lump=(x,y,z,s)=>{const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position,k=r()*50;for(let i=0;i<p.count;i++){const a=p.getX(i)/s,b=p.getY(i)/s,c=p.getZ(i)/s,q=1+.2*sin(a*4.1+k)+.17*sin(b*5.3+k*2)+.15*sin(c*4.7+k*3);p.setXYZ(i,a*s*q,b*s*q*.8,c*s*q)}g.computeVertexNormals();const w=['#020202','#030304','#050506','#030302'][r()*4|0];add('heap',g,w,x,y,z,{ry:r()*6})};
    add('heap',new THREE.CylinderGeometry(.15,.11,.12,20),'#040404',0,.165,.01);for(let i=0;i<58;i++){const a=i*2.39996,q=.146*Math.sqrt((i+.5)/58),x=cos(a)*q,z=sin(a)*q+(sin(a)>0?.025*sin(a)*q/.146:0);lump(x,.235+.035*(1-q/.146)+r()*.02+(z>.1?.02:0),z,.024+r()*.016)}
    // cigars: rolled, a little fat in the middle, closed at the head and cut at the foot, a paper band on most
    const L=.165,cigar=(x,y,z,o,band)=>{const R=.0105,pts=[[0,-L/2],[R*.9,-L/2],[R*.98,-L/2+.004],[R*1.06,-.01],[R*1.02,L*.28],[R*.86,L*.42],[R*.5,L*.485],[0,L*.5]],tone=.8+r()*.4,k=r()*9,leaf=new THREE.Color('#1c0d06').multiplyScalar(tone),ash=new THREE.Color('#2e1c0f'),g=new THREE.LatheGeometry(pts.flatMap((p,i)=>i?[[mix(pts[i-1][0],p[0],.5),mix(pts[i-1][1],p[1],.5)],p]:[p]).map(([a,b])=>new THREE.Vector2(max(a,1e-4),b)),14);
      const c=new THREE.Color();add('heap',g,(a,b,d)=>b<-L/2+.0005?ash:c.copy(leaf).multiplyScalar(.82+.3*Math.pow(.5+.5*sin(Math.atan2(a,d)+b*150+k),3)).clone(),x,y,z,o);if(band)add('heap',new THREE.CylinderGeometry(R*1.09,R*1.09,.014,16,1,true).translate(0,L*.22,0),band,x,y,z,o)};
    const B=['#220705',null,'#2c200b','#220705',null,'#0a140e'];
    // flat upon the coal, most of them side by side, a few thrown in after
    for(let i=0;i<6;i++)cigar(-.075+i*.0235,.3+(i%2)*.004,.075+(i%3)*.007,{order:'YXZ',ry:.12+(r()-.5)*.16,rx:PI/2-.13},B[i]);
    for(let i=0;i<4;i++)cigar(-.052+i*.026,.3215+(i%2)*.003,.068-(i%2)*.012,{order:'YXZ',ry:-.2+(r()-.5)*.2,rx:PI/2-.12},B[(i+2)%6]);
    cigar(.095,.318,.03,{order:'YXZ',ry:.95,rx:PI/2-.1},B[0]);cigar(-.035,.314,-.075,{order:'YXZ',ry:1.45,rx:PI/2+.04},B[2]);cigar(.03,.345,.06,{order:'YXZ',ry:.75,rx:PI/2-.1},B[5]);
    const merge=list=>{let n=0,m=0;for(const g of list){n+=g.attributes.position.count;m+=g.index.count}const g=new THREE.BufferGeometry(),I=new Uint32Array(m);for(const name of ['position','normal','color']){const a=new Float32Array(n*3);let at=0;for(const q of list){a.set(q.attributes[name].array,at);at+=q.attributes[name].array.length}g.setAttribute(name,new THREE.BufferAttribute(a,3))}
      let at=0,base=0;for(const q of list){for(let i=0;i<q.index.count;i++)I[at++]=q.index.getX(i)+base;base+=q.attributes.position.count;q.dispose()}g.setIndex(new THREE.BufferAttribute(I,1));return own(g)};
    const M=THREE.MeshStandardMaterial,parts=[['body',own(new M({vertexColors:true,roughness:.34,metalness:.35}))],['heap',own(new M({vertexColors:true,roughness:.8}))]].map(([k,m])=>{const o=new THREE.Mesh(merge(lists[k]),m);o.name='scuttle-'+k;group.add(o);return o});
    return {group,parts}}

  // Where the shots went: the strokes of V. R. in a sheet 5 wide and 3 high, as a good shot in a queer humour would place them.
  function shots(){const r=seeded(1894),out=[],hit=(x,y,k=1)=>{const p=[x+(r()-.5)*.075,y+(r()-.5)*.075,k*(.85+r()*.4)];if(out.every(o=>Math.hypot(o[0]-p[0],o[1]-p[1])>.1))out.push(p)},along=(pts,n,skip=0)=>{let len=0;const seg=pts.slice(1).map((p,i)=>{const l=Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]);len+=l;return l});for(let i=skip;i<n;i++){let d=i/(n-1)*len,j=0;while(j<seg.length-1&&d>seg[j]){d-=seg[j];j++}const t=min(1,d/seg[j]);hit(mix(pts[j][0],pts[j+1][0],t),mix(pts[j][1],pts[j+1][1],t))}};
    along([[.5,.45],[1.22,2.5],[1.94,.45]],19);hit(2.3,2.46);
    along([[2.85,.45],[2.85,2.5]],10);const bow=[];for(let i=0;i<=12;i++){const a=-PI/2+i/12*PI;bow.push([3.4+cos(a)*.52,.98+sin(a)*.53])}along([[2.85,.45],...bow,[2.85,1.51]],15,1);along([[3.45,1.51],[4.12,2.5]],7,1);hit(4.5,2.46);
    return out}
  function bulletPocks(c,w,h){const u=w/5,r=seeded(77);c.clearRect(0,0,w,h);
    const blob=(x,y,q,rough,n=17)=>{const k=r()*9;c.beginPath();for(let i=0;i<=n;i++){const a=i%n/n*TAU,d=q*(1+rough*(sin(a*3+k)*.5+sin(a*5+k*2)*.5+(i%n%2?.25:-.25)));c.lineTo(x+cos(a)*d,y+sin(a)*d)}c.closePath()};
    for(const [X,Y,k] of shots()){const x=X*u,y=Y*u,q=.058*u*k;
      // dust run down the paint below, and hair cracks
      const g=c.createLinearGradient(0,y,0,y+q*6);g.addColorStop(0,'rgba(120,112,88,.2)');g.addColorStop(1,'rgba(120,112,88,0)');c.fillStyle=g;c.fillRect(x-q*.5,y,q,q*6);
      for(let i=0;i<4;i++){const a=r()*TAU,l=q*(1.7+r()*1.3);c.strokeStyle='rgba(14,15,8,.6)';c.lineWidth=max(.8,q*.07);c.beginPath();c.moveTo(x+cos(a)*q,y+sin(a)*q);c.lineTo(x+cos(a+.12)*l*.8,y+sin(a+.12)*l*.8);c.lineTo(x+cos(a-.05)*l,y+sin(a-.05)*l);c.stroke()}
      // the paint knocked off, the bare plaster hollowed under it (lit from above: dark at the top, pale at the foot), and the shot gone in
      c.fillStyle='rgba(12,13,7,.6)';blob(x,y-q*.08,q*1.32,.2);c.fill();blob(x,y+q*.03,q*1.2,.2);const p=c.createLinearGradient(0,y-q*1.2,0,y+q*1.25);p.addColorStop(0,'#1d1a12');p.addColorStop(.5,'#4a4433');p.addColorStop(1,'#857b60');c.fillStyle=p;c.fill();
      const d=c.createRadialGradient(x,y-q*.05,q*.2,x,y,q*.85);d.addColorStop(0,'#030302');d.addColorStop(.55,'#070605');d.addColorStop(1,'rgba(10,9,6,0)');c.fillStyle=d;blob(x,y,q*.85,.12);c.fill()}}
  window.createCoalScuttle=createCoalScuttle;window.bulletPocks=bulletPocks;window.bulletPocks.shots=shots;
})();
