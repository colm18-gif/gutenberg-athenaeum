// The Moon as things made by hand (27 December 2026, the owner's wish: under its new sky the old rings, blue ball and red rocket
// looked like toys). high-staircase.js still decides where everything stands and what it says; this is how it is made, with
// island-camp.js's kit and no files: a floor of dust with real hollows in it, broken stones, the shadows of a low sun, an Earth
// with the library's own coasts, a glasshouse of iron ribs over the books, and Verne's projectile in riveted plates.
// Lengths are in metres from the middle of the Moon's floor; the sun (SUN) stands low in the south-west, so shadows run north-east.
(function(){
  'use strict';
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const SUN=(v=>{const l=Math.hypot(...v);return v.map(n=>n/l)})([-.52,.42,.8]);
  const DOME={z:-4,r:9.4,h:5.8,ribs:14,door:2.05};
  // The hollows a reader can walk into: x, z, radius. They keep clear of the glasshouse, the boards and the landing place.
  const HOLLOWS=[[-12.4,6.6,2.9],[10.4,9.8,3],[13.4,-3.4,2.3],[-13.3,-5.6,2.2],[-5.9,12.6,2],[6.4,14.2,1.4],[-9.2,-13,1.5],[8.6,-13.4,1.7],[13.9,3.2,1.1],[-15.4,1.3,1.2],[-8.4,9.7,.95],[5.2,8.7,.9],[4.6,11.6,.85],[-13.6,-9.7,.9],[11.7,-9,.95],[-2.6,15.2,1],[1.9,16,.85],[-9.9,2.6,.8]];
  function hollow(x,z){let y=0;for(const [cx,cz,r] of HOLLOWS){const dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;if(d2>r*r*6)continue;const t=Math.sqrt(d2)/r,rim=.1*r;y+=t<1?-Math.min(.72,.31*r)*(1-t*t)+rim*t*t*t*t:rim*Math.exp((1-t)*4.2)}return y}
  function heightAt(x,z){const r=Math.hypot(x,z);if(r>17.95)return 0;return (hollow(x,z)+.022*(Math.sin(x*1.7+z*.6)+Math.sin(z*2.1-x*.8+2))*smooth(9.6,11.5,Math.hypot(x,z-DOME.z))*smooth(1.6,3,Math.abs(x)+(z<0?9:0)))*(1-smooth(16.2,17.9,r))}
  // Is the sun behind the ground from here?
  function inShade(x,z){if(!HOLLOWS.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r*3.2))return 0;const y=heightAt(x,z)+.03,flat=Math.hypot(SUN[0],SUN[2]);let deep=0;for(let s=.2;s<3.6;s+=.42){const over=heightAt(x+SUN[0]/flat*s,z+SUN[2]/flat*s)-y-s*SUN[1]/flat;if(over>deep)deep=over}return smooth(0,.17,deep)}
  const STONES=[[-11,11.4,.8],[12.8,6.7,.62],[-14.9,-2.2,.7],[11.2,-6.3,.5],[-6.6,-15,.75],[4.8,-15.6,.6],[15.2,-7.2,.85],[-3.9,9.6,.34],[7.3,7.2,.42],[-7,7.6,.3],[3.4,13.6,.38],[-12.2,2.6,.36],[-10.6,-9.9,.44],[10.7,2.4,.32],[12.1,.6,.22],[-4.4,8.6,.18],[8.4,12.9,.26],[-1.7,-15.4,.4],[15.6,1.2,.35],[-15.3,5.4,.42],[2.7,10.4,.16],[-9.4,15,.5],[9.4,15,.45],[-3.2,13.4,.22],[14.3,-10.1,.3],[-15.7,-8,.35]];
  const SPYGLASS=[-5.6,.4];

  window.createMoonOutpost=function({THREE,canvasTexture,at:[mx,mz],plinths=[],sign=null,onTelescope=()=>{}}){
    const craft=window.createIslandCamp?.({THREE,canvasTexture,own:x=>x,seed:1865});if(!craft)return null;
    const {kit,line,noise}=craft,rough=(x,y,z)=>noise(x,y,z)*.6+noise(x*2.1+7,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3+3,z*4.3)*.14,group=new THREE.Group();group.name='moon-outpost';
    const repeat=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},grey=(c,b=1)=>[.93*c*b,.965*c*b,1.04*c*b];
    const BRASS=0x5e4a2a,metalwork=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.5,side:THREE.DoubleSide});
    // Dust: pocked, and never quite one grey.
    const pocked=repeat(canvasTexture((c,W,H)=>{let g=1609;const r=()=>(g=g*16807%2147483647)/2147483647;c.fillStyle='#cfcfce';c.fillRect(0,0,W,H);
      const wrap=(x,y,R,draw)=>{for(const dx of [-W,0,W])for(const dy of [-H,0,H])if(x+dx>-R&&x+dx<W+R&&y+dy>-R&&y+dy<H+R)draw(x+dx,y+dy)};
      for(let i=0;i<90;i++){const R=20+r()*60,d=r()>.5;wrap(r()*W,r()*H,R,(x,y)=>{const f=c.createRadialGradient(x,y,1,x,y,R);f.addColorStop(0,d?'rgba(60,60,66,.13)':'rgba(255,255,255,.17)');f.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)})}
      for(let i=0;i<8000;i++){c.fillStyle=['rgba(50,50,56,.2)','rgba(255,255,255,.26)','rgba(90,90,96,.16)'][i%3];c.fillRect(r()*W,r()*H,1+r()*1.4,1+r()*1.4)}
      for(let i=0;i<110;i++){const R=1.3+Math.pow(r(),6)*12;wrap(r()*W,r()*H,R*1.6,(x,y)=>{const f=c.createLinearGradient(x-R*.55,y-R*.84,x+R*.55,y+R*.84);f.addColorStop(0,'rgba(34,35,42,.5)');f.addColorStop(.5,'rgba(70,72,78,.2)');f.addColorStop(.72,'rgba(220,221,222,.12)');f.addColorStop(1,'rgba(255,255,255,.55)');c.fillStyle=f;c.beginPath();c.arc(x,y,R,0,TAU);c.fill();const o=c.createRadialGradient(x,y,R*.95,x,y,R*1.5);o.addColorStop(0,'rgba(255,255,255,.2)');o.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=o;c.beginPath();c.arc(x,y,R*1.5,0,TAU);c.arc(x,y,R*.97,0,TAU,true);c.fill()})}},512,512));
    const dust=new THREE.MeshStandardMaterial({map:pocked,color:0x74777d,vertexColors:true,roughness:1,metalness:0});
    // Made a piece at a time: high-staircase.js asks for the next while the reader is still on the stair, or for all of it at once.
    const pieces=[],piece=f=>pieces.push(f);
    const uv=(x,z)=>[x/5.2,z/5.2];
    function surface(name,round,rows,place,shade){const at=[],tint=[],uvs=[],index=[];
      const few=Math.ceil(rows/10);for(let from=0;from<=rows;from+=few)piece(()=>{for(let n=from;n<=rows&&n<from+few;n++)for(let i=0;i<=round;i++){const a=i%round/round*TAU,[x,y,z]=place(a,n);at.push(mx+x,y,mz+z);tint.push(...shade(x,y,z,a,n));uvs.push(...uv(x,z))}});
      piece(()=>{      for(let n=0;n<rows;n++)for(let i=0;i<round;i++){const p=n*(round+1)+i,o=p+round+1;index.push(p,p+1,o,p+1,o+1,o)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(index);g.computeVertexNormals();
      const N=g.attributes.normal;for(let n=0;n<=rows;n++){const a=n*(round+1),b=a+round,v=[0,1,2].map(m=>N.array[a*3+m]+N.array[b*3+m]),l=Math.hypot(...v)||1;for(const e of [a,b])N.setXYZ(e,v[0]/l,v[1]/l,v[2]/l)}
      const m=new THREE.Mesh(g,dust);m.name=name;group.add(m)})}
    // Fresh hollows throw paler dust about them in rays.
    const pale=(x,z)=>{let v=0;for(const [cx,cz,r] of HOLLOWS){const d=Math.hypot(x-cx,z-cz)/r;if(d<3.2)v+=(d<.88?-.05:d<1.1?.2:.16*(1-smooth(1,3.2,d))*(.6+.6*noise(Math.atan2(z-cz,x-cx)*3+r*9,r*7,2)))}return v};
    const mottle=(x,z)=>.98+.2*rough(x*.32,3,z*.32)+.09*noise(x*1.6,1,z*1.6);
    let spyglass=null,earth=null,world=null;
    surface('moon-floor',208,80,(a,n)=>{const r=17.98*Math.pow(n/80,.92);const x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,n===80?0:heightAt(x,z),z]},(x,y,z)=>grey((mottle(x,z)+pale(x,z))*(1-.74*inShade(x,z))));
    // The wall of the crater the outpost stands in, level with the floor where they meet, slumped in terraces as old ones are.
    const wave=(a,k,p)=>Math.sin(a*k+p),rows=26,hump=(a,n)=>{const f=n/rows,rise=Math.sin(Math.PI*Math.min(1,f*1.02))**1.5;return rise*(3.1+.7*wave(a,3,1)+.5*wave(a,7,2.4)+.3*wave(a,17,.6))+rise*(.3*wave(a,29,f*27)*wave(a,11,f*16)+.42*rough(Math.cos(a)*5,f*6,Math.sin(a)*5)+.16*Math.sin(f*31+wave(a,5,0)*2))};
    surface('moon-crater',168,rows,(a,n)=>{const r=17.96+n/rows*17.9;return [Math.cos(a)*r,hump(a,n)-.004,Math.sin(a)*r]},(x,y,z,a,n)=>{const f=n/rows,e=.02,up=(hump(a,Math.min(rows,n+.6))-hump(a,Math.max(0,n-.6)))/(1.2/rows*17.9),side=(hump(a+e,n)-hump(a-e,n))/(2*e*(17.96+f*17.9)),nx=-up*Math.cos(a)+side*Math.sin(a),nz=-up*Math.sin(a)-side*Math.cos(a),l=Math.hypot(nx,1,nz),lit=(nx*SUN[0]+SUN[1]+nz*SUN[2])/l;return grey(mottle(x,z)*mix(1,mix(.3,1.12,smooth(-.06,.62,lit)),smooth(0,.24,f)))});

    // ---------- stones, and what each thing's shadow covers ----------
    const shades=kit(mx,0,mz),land=(x,y,z)=>{const t=y/SUN[1],px=x-SUN[0]*t,pz=z-SUN[2]*t;return [mx+px,heightAt(px,pz)+.014,mz+pz]},dark=()=>[1,1,1];
    // Something round and upright, given as [height, half its width]; and something flat, given by its four corners.
    const flat=Math.hypot(SUN[0],SUN[2]),across=[SUN[2]/flat,-SUN[0]/flat];
    const shadow=(x,z,profile)=>{const base=heightAt(x,z),top=profile.at(-1)[0],width=h=>{for(let i=1;i<profile.length;i++)if(h<=profile[i][0]){const [a,p]=profile[i-1],[b,w]=profile[i];return mix(p,w,(h-a)/(b-a||1))}return 0};
      shades.grid(3,Math.max(5,Math.ceil(top*7)),(u,v)=>{const h=top*v,w=width(h)*(u*2-1);return land(x+across[0]*w,Math.max(0,h+Math.max(-.2,base-base)),z+across[1]*w)},dark)};
    const flatShadow=(a,b,c,d)=>shades.grid(6,4,(u,v)=>land(...[0,1,2].map(m=>mix(mix(a[m],b[m],u),mix(d[m],c[m],u),v))),dark);
    const stones=kit(mx,0,mz);for(let part=0;part<6;part++)piece(()=>STONES.forEach(([x,z,s],i)=>{if(i%6!==part)return;stones.stone(mx+x,heightAt(x,z)+s*.2,mz+z,s,{detail:s>.55?6:s>.3?4:2,squash:.72,sx:1+.2*Math.sin(i*3),sz:1+.2*Math.cos(i*5),jag:.3,colour:i%4?0x82868f:0x969aa2});
      shadow(x,z,[[0,s*.98],[s*.45,s*.86],[s*.75,s*.5],[s*.93,s*.16]])}));piece(()=>{stones.mesh(group,new THREE.MeshStandardMaterial({map:pocked,color:0xb9bcc4,vertexColors:true,roughness:1,metalness:0})).name='moon-stones'});

    // ---------- the glasshouse ----------
    piece(()=>{const IRON=0x4b5355,ribs=kit(mx,0,mz+DOME.z),spot=(a,s,f=1)=>[mx+Math.cos(a)*DOME.r*Math.cos(s)*f,DOME.h*Math.sin(s)*f,mz+DOME.z+Math.sin(a)*DOME.r*Math.cos(s)*f],rib=i=>Math.PI/2+(i+.5)/DOME.ribs*TAU,plain=hex=>{const c=new THREE.Color(hex),v=[c.r,c.g,c.b];return ()=>v},ironed=plain(IRON),brassy=plain(BRASS);
    for(let i=0;i<DOME.ribs;i++){const a=rib(i);ribs.pole(Array.from({length:13},(_,j)=>spot(a,j/12*1.5)),.043,{sides:5,colour:ironed,wobble:0});const f=spot(a,0);ribs.lathe(f[0],0,f[2],[[0,.22],[.1,.22],[.13,.12],[.17,.07],[.17,-.05]],brassy,{sides:10});
      const s=[Math.cos(a)*DOME.r,DOME.z+Math.sin(a)*DOME.r];for(let j=0;j<8;j++){const p=spot(a,j/8*1.5),q=spot(a,(j+1)/8*1.5),w=.05;flatShadow([p[0]-mx-across[0]*w,p[1],p[2]-mz-across[1]*w],[p[0]-mx+across[0]*w,p[1],p[2]-mz+across[1]*w],[q[0]-mx+across[0]*w,q[1],q[2]-mz+across[1]*w],[q[0]-mx-across[0]*w,q[1],q[2]-mz-across[1]*w])}
      // The kerb the ribs stand in, left open at the door.
      if(i!==DOME.ribs-1)ribs.pole(Array.from({length:5},(_,j)=>{const p=spot(a+j/4*TAU/DOME.ribs,0);p[1]=.09;return p}),.085,{sides:6,colour:ironed,wobble:0})}
    for(const s of [.46,.86,1.2])ribs.pole(Array.from({length:DOME.ribs*3+1},(_,j)=>spot(rib(0)+j/(DOME.ribs*3)*TAU,s)),.032,{sides:5,colour:ironed,wobble:0});
    // At the crown, a finial, and a chain down to the lantern.
    {ribs.lathe(mx,DOME.h-.1,mz+DOME.z,[[.42,0],[.44,.08],[.2,.16],[.1,.3],[.17,.42],[.1,.54],[.03,.62],[.02,.95],[0,.98]],brassy,{sides:14});
      ribs.pole(line([mx,DOME.h-.1,mz+DOME.z],[mx,4.32,mz+DOME.z],2),.014,{sides:4,colour:brassy,wobble:0})}
    ribs.mesh(group,metalwork).name='moon-ribs';
    {const glass=new THREE.Mesh(new THREE.SphereGeometry(1,28,10,0,TAU,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x7c90a4,transparent:true,opacity:.05,side:THREE.DoubleSide,depthWrite:false}));glass.scale.set(DOME.r,DOME.h,DOME.r);glass.position.set(mx,0,mz+DOME.z);glass.name='moon-glass';glass.raycast=()=>{};group.add(glass)}
    {const L=kit(mx,4.1,mz+DOME.z),lit=kit(mx,4.1,mz+DOME.z);craft.lantern(L,lit,mx,4.1,mz+DOME.z,4.45);L.mesh(group).name='moon-lantern';const pane=new THREE.MeshBasicMaterial({color:0xffcf8a,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false});lit.mesh(group,pane).name='moon-lamplight'}

    });
    // ---------- furniture ----------
    // A lectern to each book: a turned column, a sloping board and a ledge. The books lean back by the same .35.
    piece(()=>{const wood=kit(mx,.6,mz-6),OAK=0x3a2a1e;for(const [x,z] of plinths){const wx=mx+x,wz=mz+z,n=[Math.sin(.35),Math.cos(.35)];
      wood.lathe(wx,0,wz-.12,[[0,0],[.37,0],[.38,.05],[.3,.1],[.16,.15],[.1,.22],[.075,.36],[.12,.44],[.075,.5],[.085,.8],[.11,.98],[0,1]],OAK,{sides:14});
      wood.plank(wx,1.2-n[0]*.11,wz-n[1]*.11,1.04,1.24,.05,{pitch:-.35,colour:OAK});wood.plank(wx,1.2-n[1]*.625+n[0]*.02,wz+n[0]*.625+n[1]*.02,1.08,.05,.2,{pitch:-.35,colour:0x443022});
      shadow(x,z-.12,[[0,.37],[.1,.3],[.22,.1],[.62,.1],[.64,.5],[1.76,.44]])}
    // The boards from the landing place to the door, and the sign's two posts.
    for(let z=8.55,i=0;z>4.3;z-=.27,i++)wood.plank(mx+.03*Math.sin(i*7),.035,mz+z,1.55+.08*Math.sin(i*5),.045,.215,{yaw:.02*Math.sin(i*3),colour:i%3?0x5a5650:0x656058});
    if(sign){const [x,y,z,w,h]=sign;for(const s of [-1,1])wood.lathe(mx+x+s*(w/2+.13),0,mz+z,[[0,0],[.15,0],[.15,.06],[.07,.14],[.055,.3],[.05,y+h/2+.1],[.09,y+h/2+.16],[.06,y+h/2+.26],[0,y+h/2+.3]],OAK,{sides:10});
      wood.plank(mx+x,y,mz+z-.045,w+.14,h+.12,.05,{colour:OAK});flatShadow([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]);for(const s of [-1,1])shadow(x+s*(w/2+.13),z,[[0,.1],[.2,.05],[y+h/2+.3,.05]])}
    wood.mesh(group).name='moon-furniture'});
    // A brass telescope on its tripod, turned on the Earth.
    const [sx,sz]=SPYGLASS;piece(()=>{const brassy=(c=>()=>c)((c=>[c.r,c.g,c.b])(new THREE.Color(BRASS))),plain=hex=>{const c=new THREE.Color(hex),v=[c.r,c.g,c.b];return ()=>v},glass=kit(mx+sx,1.4,mz+sz),to=[-10-sx,18-1.5,-22-sz],tl=Math.hypot(...to),d=to.map(v=>v/tl),along=t=>[mx+sx+d[0]*t,1.5+d[1]*t,mz+sz+d[2]*t],tube=(a,b,r,c)=>glass.pole([along(a),along(b)],r,{sides:16,wobble:0,colour:plain(c),cut:0x1c1a18});
    tube(-.62,-.2,.034,BRASS);tube(-.25,.2,.05,BRASS);tube(.14,.85,.068,0x34211a);for(const [a,r] of [[-.62,.045],[-.24,.058],[.15,.077],[.83,.08]])tube(a-.02,a+.03,r,BRASS);
    for(const a of [.4,2.5,4.6])glass.pole(line([mx+sx+Math.cos(a)*.5,.02,mz+sz+Math.sin(a)*.5],[mx+sx+Math.cos(a)*.04,1.45,mz+sz+Math.sin(a)*.04],2),.022,{sides:6,colour:plain(0x3a2a1e),wobble:0});
    glass.lathe(mx+sx,1.36,mz+sz,[[0,0],[.09,.01],[.09,.06],[.045,.09],[.04,.16]],brassy,{sides:12});spyglass=glass.mesh(group,metalwork);spyglass.name='moon-telescope';shadow(sx,sz,[[0,.4],[1.3,.06],[1.9,.1],[2,.05]]);onTelescope(spyglass)});
    // Footprints: about the boards, to the telescope, and one line that goes off towards the wall and stops.
    piece(()=>{const walk=(path,step=.62)=>{let side=1;for(let i=1;i<path.length;i++){const [ax,az]=path[i-1],[bx,bz]=path[i],l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;for(let s=0;s<l;s+=step){side=-side;const x=ax+ux*s-uz*.13*side,z=az+uz*s+ux*.13*side,y=heightAt(x,z)+.016;for(const [o,L,w] of [[.07,.085,.052],[-.085,.05,.042]])shades.grid(9,1,(u,v)=>{const p=Math.cos(u*TAU)*L*v+o,q=Math.sin(u*TAU)*w*v;return [mx+x+ux*p-uz*q,y,mz+z+uz*p+ux*q]},dark,{round:true})}}};
    walk([[1.1,8.3],[1.3,6],[1.2,4.4]]);walk([[-1.2,4.3],[-3.2,2.8],[-5.1,1.2]]);walk([[-1.1,8.8],[-3.4,7.4],[-6.4,5.4],[-9.7,4.9],[-11.7,3.4],[-14.3,3.1]],.7);walk([[0,2.4],[-.2,-2.4]]);walk([[3,-2.2],[-2.6,-2.3]])});

    // ---------- the Earth, half in shadow, with the coasts of the library's own maps ----------
    piece(()=>{world=canvasTexture((c,W,H)=>{let g=1968;const r=()=>(g=g*16807%2147483647)/2147483647,X=lon=>(lon+180)/360*W,Y=lat=>(90-lat)/180*H;const sea=c.createLinearGradient(0,0,0,H);for(const [t,v] of [[0,'#6d7f88'],[.2,'#3d5868'],[.5,'#2d4a5e'],[.8,'#3a5564'],[1,'#808f98']])sea.addColorStop(t,v);c.fillStyle=sea;c.fillRect(0,0,W,H);
      const land=c.createLinearGradient(0,0,0,H);for(const [t,v] of [[0,'#e4e8ea'],[.12,'#c8cdc6'],[.2,'#667256'],[.33,'#7a7a50'],[.38,'#ad946466'],[.42,'#a98f60'],[.5,'#4d6a41'],[.6,'#7d7a4c'],[.7,'#8f8156'],[.8,'#6d7657'],[.84,'#e6eaec'],[1,'#eef1f2']])land.addColorStop(t,v);
      for(const ring of window.ATHENAEUM_LAND||[]){c.beginPath();ring.forEach(([a,b],i)=>i?c.lineTo(X(a),Y(b)):c.moveTo(X(a),Y(b)));c.closePath();c.fillStyle=land;c.fill();c.strokeStyle='rgba(190,205,200,.25)';c.lineWidth=1.2;c.stroke()}
      c.fillStyle='rgba(238,242,244,.9)';c.fillRect(0,0,W,H*.035);c.fillRect(0,H*.94,W,H*.06);
      // Weather: long streaks that curl along the parallels, thickest where the westerlies blow.
      for(let i=0;i<420;i++){const lat=[52,-50,4,28,-24,-62,64][i%7]+(r()-.5)*22,x=r()*W,y=Y(lat),l=14+r()*70,h=1.5+r()*5;c.fillStyle=`rgba(246,248,250,${.06+r()*.2})`;for(const dx of [-W,0,W]){c.beginPath();c.ellipse(x+dx,y,l,h,(r()-.5)*.35*(lat>0?1:-1),0,TAU);c.fill()}}
      for(let i=0;i<9;i++){const x=r()*W,y=Y((i%2?1:-1)*(38+r()*20));for(let j=0;j<46;j++){const a=j*.21,R=3+j*.72;c.fillStyle='rgba(248,250,252,.2)';c.beginPath();c.ellipse(x+Math.cos(a)*R*1.5,y+Math.sin(a)*R*(i%2?-1:1)*.8,5+j*.08,2.6,a,0,TAU);c.fill()}}},1024,512);world.wrapS=THREE.RepeatWrapping;
    const ball=new THREE.SphereGeometry(2.15,48,32);ball.setAttribute('color',new THREE.Float32BufferAttribute(new Array(ball.attributes.normal.count*3).fill(1),3));
    earth=new THREE.Mesh(ball,new THREE.MeshBasicMaterial({map:world,vertexColors:true,fog:false}));earth.position.set(mx-10,18,mz-22);earth.rotation.set(.35,0,.3);earth.name='moon-earth';
    // Its day and night are painted on, turned back by the lean of its axis; the seas and coasts slide round beneath them.
    {const q=new THREE.Quaternion().setFromEuler(earth.rotation).invert(),s=new THREE.Vector3(...SUN).applyQuaternion(q),N=ball.attributes.normal,C=ball.attributes.color;for(let i=0;i<N.count;i++){const l=.012+.95*Math.pow(smooth(-.1,.85,N.getX(i)*s.x+N.getY(i)*s.y+N.getZ(i)*s.z),.8);C.setXYZ(i,l,l*(.985+.015*l),l*1.03)}}
    group.add(earth);
    {const air=canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);const f=c.createRadialGradient(W/2,H/2,W*.36,W/2,H/2,W*.5);f.addColorStop(0,'rgba(120,175,235,0)');f.addColorStop(.12,'rgba(150,180,215,.3)');f.addColorStop(.3,'rgba(110,150,200,.08)');f.addColorStop(1,'rgba(60,110,190,0)');c.fillStyle=f;c.fillRect(0,0,W,H)},128,128),halo=new THREE.Mesh(new THREE.PlaneGeometry(5.7,5.7),new THREE.MeshBasicMaterial({map:air,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:.5}));halo.position.copy(earth.position);halo.lookAt(mx,1.7,mz+2);halo.raycast=()=>{};halo.name='moon-earth-air';group.add(halo)}});

    // What stands in a reader's way.
    const solid=[...plinths.map(([x,z])=>[x,z-.1,.4]),...STONES.filter(s=>s[2]>.4).map(([x,z,s])=>[x,z,s*.95]),[sx,sz,.42],[0,10,1.12]];if(sign)for(const s of [-1,1])solid.push([sign[0]+s*(sign[3]/2+.13),sign[2],.14]);
    function clear(x,z,radius=.42){for(const [a,b,r] of solid)if(Math.hypot(x-a,z-b)<r+radius)return false;const out=Math.hypot(x,z-DOME.z);if(Math.abs(out-DOME.r)<.1+radius&&!(z>DOME.z&&Math.abs(x)<DOME.door-radius))return false;return true}
    function finish(){const m=new THREE.MeshBasicMaterial({color:0x04050a,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const s=shades.mesh(group,m);s.name='moon-shadows';s.raycast=()=>{};return group}
    piece(()=>{shadow(0,10,[[0,1.1],[.5,.9],[3.3,.88],[4.3,.7],[5,.38],[5.35,.03]]);finish()});
    const next=()=>{pieces.shift()?.();return pieces.length>0},all=()=>{while(next());};
    return {group,next,all,get earth(){return earth},clear,sun:SUN,heightAt,update(time){if(world)world.offset.x=(time*.0011+.02)%1}};
  };
  window.createMoonOutpost.heightAt=heightAt;window.createMoonOutpost.SUN=SUN;window.createMoonOutpost.HOLLOWS=HOLLOWS;window.createMoonOutpost.DOME=DOME;

  // The projectile of From the Earth to the Moon, as it might have been given legs: aluminium plates riveted in courses, a
  // rounded nose, brass bands, round windows and a hatch up a short ladder. Its foot stands at 0; it faces +z; nothing reaches
  // past 1.35 m from its middle, or it would stand in the way of the slide in the Rocket Hall.
  window.createLunarProjectile=function({THREE,canvasTexture,plate='LIBRARY PROJECTILE'}){
    const craft=window.createIslandCamp?.({THREE,canvasTexture,own:x=>x,seed:1870});if(!craft)return null;const {kit,line}=craft,Y=1.7,parts=[];
    const flat=hex=>{const c=new THREE.Color(hex),v=[c.r,c.g,c.b];return ()=>v},BRASS=0x5c4828,IRON=0x3b3f42;
    const skin=canvasTexture((c,W,H)=>{let g=1828;const r=()=>(g=g*16807%2147483647)/2147483647;c.fillStyle='#b4b5b4';c.fillRect(0,0,W,H);
      for(let i=0;i<8;i++){const t=196+r()*34|0;c.fillStyle=`rgb(${t-20},${t-19},${t-20})`;c.fillRect(i%2*W/2+(i>3?W/4:0),Math.floor(i/2)*H/4,W/2,H/4)}
      for(let i=0;i<700;i++){const x=r()*W,y=r()*H,l=10+r()*70;c.strokeStyle=r()>.5?`rgba(60,58,54,${.03+r()*.08})`:`rgba(255,255,255,${.04+r()*.1})`;c.lineWidth=.6+r()*1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*3,y+l);c.stroke()}
      const rivet=(x,y)=>{c.fillStyle='rgba(36,34,32,.55)';c.beginPath();c.arc(x+.9,y+1.1,3.4,0,TAU);c.fill();c.fillStyle='#c4c4c1';c.beginPath();c.arc(x,y,2.7,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-.9,y-.9,1,0,TAU);c.fill()};
      for(let j=0;j<4;j++){const y=j*H/4;c.fillStyle='rgba(30,28,26,.6)';c.fillRect(0,y,W,2);for(let x=8;x<W;x+=21.33){rivet(x,y+10);rivet(x,(y-9+H)%H)}for(const x0 of [0,W/2]){const x=(x0+(j%2?W/4:0))%W;c.fillStyle='rgba(30,28,26,.55)';c.fillRect(x,y,2,H/4);for(let yy=y+26;yy<y+H/4-20;yy+=21)for(const s of [-9,11])rivet((x+s+W)%W,yy)}
        const f=c.createLinearGradient(0,y,0,y+46);f.addColorStop(0,'rgba(48,38,28,.24)');f.addColorStop(1,'rgba(48,38,28,0)');c.fillStyle=f;c.fillRect(0,y,W,46)}},512,512);skin.wrapS=skin.wrapT=THREE.RepeatWrapping;
    const profile=[[.6,.44],[.82,.48],[.86,.62],[.88,1.1],[.88,1.9],[.88,2.7],[.865,3.2],[.825,3.6],[.755,3.95],[.655,4.27],[.53,4.56],[.385,4.81],[.23,5.01],[.09,5.13],[0,5.16]],radius=y=>{for(let i=1;i<profile.length;i++)if(y<=profile[i][1]){const [a,b]=profile[i-1],[c,d]=profile[i];return mix(a,c,(y-b)/(d-b))}return 0};
    const hull=kit(0,Y,0);hull.grid(40,profile.length-1,(u,v)=>{const [r,y]=profile[Math.round(v*(profile.length-1))],a=-u*TAU;return [Math.cos(a)*r,y,Math.sin(a)*r]},(u,v)=>{const y=profile[Math.round(v*(profile.length-1))][1],b=mix(.62,1,smooth(.4,1.5,y));return [b,b,b]},{round:true,uv:(u,v)=>[-u*3,profile[Math.round(v*(profile.length-1))][1]/1.72]});
    const shell=hull.mesh(new THREE.Group(),new THREE.MeshStandardMaterial({map:skin,vertexColors:true,color:0x8f9395,roughness:.5,metalness:.45}));parts.push(shell);
    const trim=kit(0,Y,0),band=(y,w=.06)=>{const r=radius(y);trim.lathe(0,0,0,[[r-.02,y-w],[r+.03,y-w*.8],[r+.036,y],[radius(y+w)+.028,y+w*.8],[radius(y+w)-.02,y+w]],flat(BRASS),{sides:40})};
    for(const y of [.62,1.42,3.2])band(y);band(4.27,.045);trim.lathe(0,5.1,0,[[.12,0],[.1,.06],[.035,.1],[.05,.15],[.03,.2],[0,.24]],flat(BRASS),{sides:12});
    // The buffer it stood on in the gun, the mouth of the engine, and four sprung legs.
    trim.lathe(0,0,0,[[.55,.3],[.8,.32],[.84,.4],[.8,.48]],flat(IRON),{sides:28});trim.lathe(0,0,0,[[.2,.34],[.26,.24],[.42,.1],[.44,.1],[.3,.26],[.24,.36]],flat(0x2a2826),{sides:20});
    for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a),p=(r,y)=>[c*r,y,s*r];trim.pole([p(.86,1.42),p(1.03,1.12),p(1.13,.75),p(1.19,.38),p(1.21,.07)],.042,{sides:7,colour:flat(IRON),wobble:0});trim.pole([p(.8,.45),p(1.17,.46)],.026,{sides:6,colour:flat(IRON),wobble:0});trim.lathe(c*1.21,0,s*1.21,[[0,.02],[.13,.02],[.13,.05],[.07,.09],[0,.1]],flat(BRASS),{sides:12});trim.lathe(c*.875,1.36,s*.875,[[0,-.02],[.08,.01],[.08,.1],[0,.13]],flat(BRASS),{sides:8})}
    // A ring standing out from the hull at angle a (0 is +z) and height y: [radius, how far out].
    const ring=(k,a,y,out,rows,colour,sides=24)=>k.grid(sides,rows.length-1,(u,v)=>{const [r,o]=rows[Math.round(v*(rows.length-1))],t=u*TAU,p=Math.cos(t)*r,q=y+Math.sin(t)*r;return [Math.sin(a)*(out+o)+Math.cos(a)*p,q,Math.cos(a)*(out+o)-Math.sin(a)*p]},colour,{round:true});
    const lit=kit(0,Y,0),windows=[[Math.PI*.34,2.5],[-Math.PI*.34,2.5],[Math.PI*.68,2.5],[-Math.PI*.68,2.5]];
    for(const [a,y] of windows){ring(trim,a,y,.86,[[.17,.03],[.18,.07],[.235,.07],[.255,.04],[.255,-.1]],flat(BRASS));ring(lit,a,y,.86,[[0,.045],[.09,.043],[.18,.035]],(u,v)=>v<.4?[1,.8,.5]:v<.9?[.82,.52,.24]:[.34,.2,.1],20)}
    // The hatch: a round door of plate on two hinges, with a wheel to it.
    ring(trim,0,2.12,.86,[[.36,.05],[.37,.09],[.44,.09],[.46,.05],[.46,-.16]],flat(BRASS),32);ring(trim,0,2.12,.86,[[0,.065],[.2,.062],[.37,.05]],flat(0x595d5e),32);ring(trim,0,2.12,.86,[[.115,.12],[.135,.135],[.155,.12],[.135,.105],[.115,.12]],flat(BRASS),20);
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;trim.pole([[0,2.12,.985],[Math.cos(a)*.135,2.12+Math.sin(a)*.135,.985]],.012,{sides:5,colour:flat(BRASS),wobble:0})}trim.pole([[0,2.12,.9],[0,2.12,1]],.02,{sides:7,colour:flat(BRASS),wobble:0});for(const y of [1.94,2.3])trim.plank(-.42,y,.9,.2,.05,.03,{yaw:-.35,colour:BRASS,wear:0});
    for(const x of [-.27,.27])trim.pole([[x,.05,1.16],[x,1.5,.98],[x,1.62,.9]],.02,{sides:6,colour:flat(IRON),wobble:0});for(let i=0;i<5;i++){const y=.28+i*.29,z=1.16-(y-.05)*.124;trim.pole([[-.27,y,z],[.27,y,z]],.018,{sides:6,colour:flat(BRASS),wobble:0})}
    parts.push(trim.mesh(new THREE.Group(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.55,side:THREE.DoubleSide})));parts.push(lit.mesh(new THREE.Group(),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
    // Rivets along the bands stand out from them.
    {const list=[];for(const [y,n] of [[.62,36],[1.42,36],[3.2,36]])for(let i=0;i<n;i++)list.push([i/n*TAU,y,radius(y)+.03]);const m=new THREE.InstancedMesh(new THREE.SphereGeometry(.017,6,4),new THREE.MeshStandardMaterial({color:0x6a5532,roughness:.45,metalness:.55}),list.length),o=new THREE.Matrix4();list.forEach(([a,y,r],i)=>{o.makeTranslation(Math.cos(a)*r,y-Y,Math.sin(a)*r);m.setMatrixAt(i,o)});m.position.y=Y;m.raycast=()=>{};m.name='rocket-rivets';parts.rivets=m}
    const engraved=canvasTexture((c,W,H)=>{c.fillStyle='#8a6a38';c.fillRect(0,0,W,H);c.strokeStyle='#3a2a14';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2a1d0e';c.textAlign='center';c.textBaseline='middle';c.font='bold 34px Georgia';c.fillText(plate,W/2,H/2+2,W-40)},512,96),name=new THREE.Mesh(new THREE.PlaneGeometry(.62,.116),new THREE.MeshStandardMaterial({map:engraved,roughness:.6,metalness:.2}));name.position.set(0,2.76,.915);parts.push(name);
    return parts};
})();
