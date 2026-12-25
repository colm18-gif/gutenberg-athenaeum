/* What lies at the foot of the Verne descent (26 December 2026, the owner's wish: more like the book).
   verne-descent.js builds the stair and calls createVerneUnderworld's factory when it does. On the way down: quartz in the
   lava gallery, mica that glitters, the Hansbach breaking out of the granite and running on beside the steps, and the wall
   of the whispering gallery. Below: the shore of the Liedenbrock Sea under its electric light, the forest of mushrooms at
   the height Axel gives them, bones, waterfalls, the raft, a rusty dagger, and Saknussemm's initials by a blocked tunnel.
   The raft goes home the way they did: the battle, the blast, the dark, the chimney, Stromboli.
   No lights: the shore is painted light, worked out once and kept in the colours of its corners. */
(()=>{
  'use strict';
  const Q={
    whirl:'disappear below, leaving a whirlpool eddying in the water',head:'All at once an enormous head is darted up',cavern:'has he returned to his submarine cavern?',
    spring:'Could anything be more delicious than the sensation that our burning intolerable thirst was passing away, and leaving us to enjoy comfort and pleasure?',
    whisper:'It arose from the concave form of the gallery and the conducting power of the rock.',
    sea:'The waves broke on this shore with the hollow echoing murmur peculiar to vast inclosed spaces.',
    light:'It was like an aurora borealis, a continuous cosmical phenomenon, filling a cavern of sufficient extent to contain an ocean.',
    mushrooms:'pale mushrooms, thirty to forty feet high, and crowned with a cap of equal diameter',
    bones:'Look at that dust under your feet; see the bones scattered on the ground.',
    dagger:'This blade has been left on the strand for from one to three hundred years, and has blunted its edge upon the rocks that fringe this subterranean sea!',
    slab:'There, upon a granite slab, appeared two mysterious graven letters, half eaten away by time.',
    raft:'It was ten feet by five; the planks of surturbrand, braced strongly together with cords, presented an even surface',
    monsters:'the ichthyosaurus (the fish lizard), the most terrible of the ancient monsters of the deep',
    count:'Two! One! Down, granite rocks; down with you.',
    blast:'they rent asunder like a curtain',
    chimney:'We were imprisoned in the shaft or chimney of some volcano.',
    home:'replied the little herdboy, slipping out of Hans’ hands'};
  // What the wall says, and when, after the reader speaks to it. Axel counted the seconds; these are fewer.
  const WHISPER=[[0,'You say it to the wall, quietly: “My uncle!”'],[5,'Nothing. Then, close to your ear, from a long way off: “My boy!”'],[11,'“Axel, Axel, take courage!”'],[16.5,'“Our voices are audible to each other, but our hands cannot touch.”']];
  const CARDS={
    spring:['The Hansbach','Three days without water, and then Hans heard it behind the wall and went at the granite with a pick. It came out at boiling point and tasting of iron. “%” They named it after him and let it run on down in front of them, to show the way.'],
    whisper:['The whispering gallery','Axel, lost and without a light, put his ear to the rock and heard his uncle, miles off, as if he were beside him. “%” Axel thinks of the dome of St. Paul’s, where it still works.'],
    mushrooms:['The forest of mushrooms','“It is only a forest of mushrooms,” said the Professor. Axel had taken them for trees: “%”. These are built to his figures. Underneath them it was quite dark, and cold.'],
    bones:['Bones on the sand','“%” Axel names them as he runs from one to the next: the lower jaw of a mastodon, the teeth of a deinotherium, the thigh of a megatherium. It was here that it struck them that what had left bones might also have left descendants.'],
    slab:['A. S.','“%” Arne Saknussemm had been here three hundred years before, and had cut his name with his dagger where the way went on. But since his day a rock had come down across the tunnel. The Professor’s answer to that was fifty pounds of guncotton.'],
    sea:['The Liedenbrock Sea','The Professor named it after himself, and did not expect to be challenged. “%” The light has no sun in it. “It was like an aurora borealis,” Axel says, and he found it sad.']};
  // The ride: what happens, from which second to which.
  // `dive`: both monsters go under; `death`: the plesiosaur comes up alone, and dies.
  const T={sail:0,fight:8,dive:18.5,death:21,turn:28,blast:34.5,dark:38.6,chimney:44.5,day:57,home:65,end:66.2};
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k),span=(t,a,b)=>clamp((t-a)/(b-a));

  // Where everything on the raft's way is at a moment, from the time alone.
  function pose(t,calm=false){
    const out=ease(span(t,0,20)),afloat=t<T.blast+1?1:0,roll=calm?0:Math.sin(t*1.1)*.025*(1+2.4*span(t,T.fight,T.fight+3)*(1-span(t,T.death+3,T.turn)))+(t>T.chimney&&t<T.day?Math.sin(t*2.3)*.05:0);
    const look=t<T.turn?0:ease(span(t,T.turn,T.turn+2.6)),rush=Math.pow(span(t,T.blast+1.2,T.dark),2);
    const scene=t<T.dark?'sea':t<T.chimney?'dark':t<T.day?'chimney':'day';
    const veil=Math.max(span(t,T.dark-1.3,T.dark)*(1-span(t,T.dark,T.dark+.7)),span(t,T.chimney-.5,T.chimney)*(1-span(t,T.chimney,T.chimney+1.2)),span(t,T.day-.9,T.day)*(1-span(t,T.day,T.day+1.6)),span(t,T.home,T.end-.3)*(1-span(t,T.end-.1,T.end+.6)));
    return {z:256.5+out*36,rush,rise:t>T.blast?1.7*ease(span(t,T.blast+.7,T.dark)):0,roll,turn:look,scene,veil,afloat,
      lizard:ease(Math.min(span(t,T.fight,T.fight+2),1-span(t,T.dive,T.dive+1.6))),swan:ease(t<T.death?Math.min(span(t,T.fight,T.fight+2),1-span(t,T.dive,T.dive+1.6)):Math.min(span(t,T.death,T.death+.7),1-span(t,T.turn+1.5,T.turn+4))),droop:t<T.death?0:ease(span(t,T.death+2.6,T.death+5.4)),whirl:Math.min(span(t,T.dive+.5,T.dive+1.6),1-span(t,T.death+1,T.death+3)),
      fuse:span(t,T.turn+1.6,T.blast),split:span(t,T.blast,T.blast+1.4),
      climb:span(t,T.chimney,T.day),pitch:scene==='chimney'?.3+.85*span(t,T.chimney,T.chimney+5):scene==='dark'?-.42:scene==='day'?-.08:t<T.fight?-.02:.02};
  }

  window.createVerneUnderworld=function(o){
    const {THREE,canvasTexture,player,camera,interactables,notice=()=>{},card=()=>{},openBook=()=>{},sound=()=>{},boom=()=>{},storage,search='',arrivals={},findBook=()=>null,bookMaterial=()=>new THREE.MeshStandardMaterial(),onShow=()=>{},fade=()=>{},home=()=>{},track=()=>{},hold=()=>{},isHolding=()=>false}=o;
    const PERIOD=window.ATHENAEUM_PERIOD,print=(draw,q)=>PERIOD?.print?PERIOD.print(draw,q):draw;
    const seen=k=>{try{return storage?.getItem(k)==='1'}catch{return false}},keep=k=>{try{storage?.setItem(k,'1')}catch{}};
    const FOUND='athenaeum-verne-dagger',shown=/[?&]saknussemm\b/.test(search);
    return function build({group,region,collider,y:Y,box,flight,onSegment}){
      const V=THREE.Vector3,root=new THREE.Group();root.name='liedenbrock-sea';group.add(root);
      let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rand=(a,b)=>a+rnd()*(b-a);
      const noise=(x,z)=>Math.sin(x*1.7+z*.6)*.5+Math.sin(x*.61-z*1.3+2)*.3+Math.sin(x*3.9+z*2.7)*.2;
      const picks=[];function pick(mesh,key,title,author,action){mesh.userData={...mesh.userData,type:'verne-sea',key,title,author,action,noDetailCull:true};interactables.push(mesh);picks.push(mesh);return mesh}
      const clear=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
      const pane=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),clear);m.position.set(x,y,z);return m};
      // Paint a shape as the light from above would leave it: pale on top, dark beneath, darker near the ground.
      const paints=new Map();function lit(map){const k=map?.uuid||'plain';if(!paints.has(k))paints.set(k,new THREE.MeshBasicMaterial({vertexColors:true,map:map||null}));return paints.get(k)}
      function bake(g,hex,{low=.34,foot=null,mottle=.12,down=0}={}){g.computeVertexNormals();const n=g.attributes.normal,p=g.attributes.position,a=new Float32Array(p.count*3),c=new THREE.Color(hex);
        for(let i=0;i<p.count;i++){const up=n.getY(i),side=n.getZ(i);let k=low+(1-low)*clamp(.46+.4*up+.16*side+.24*n.getX(i));if(foot!=null)k*=.5+.5*clamp((p.getY(i)-foot)/1.4);k*=1-mottle*(.5+.5*noise(p.getX(i)*1.3,p.getZ(i)*1.1+p.getY(i)));if(down&&up<0)k*=down;a[i*3]=c.r*k;a[i*3+1]=c.g*k*1.01;a[i*3+2]=c.b*k*1.02}
        g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
      const add=(g,mat,x=0,y=0,z=0,parent=root)=>{const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.userData.noDetailCull=true;parent.add(m);return m};
      function boulder(r,hex,x,y,z,sx=1,sy=1,sz=1,parent=root,flat=9){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Yy=p.getY(i),Z=p.getZ(i),k=1+.17*noise(X/r*2.1+x,Z/r*2.1+Yy/r*1.6+z);p.setXYZ(i,X*k*sx,Math.min(flat*r,Yy*k)*sy,Z*k*sz)}return add(bake(g,hex,{low:.3,mottle:.25}),lit(rockTex),x,y,z,parent)}
      function ribbon(points,width,mat,parent,tile=1.1){const pos=[],uv=[],idx=[];let run=0;for(let i=0;i<points.length;i++){const a=new V(...points[Math.max(0,i-1)]),b=new V(...points[Math.min(points.length-1,i+1)]),d=b.clone().sub(a);const w=Array.isArray(width)?width[i]:width;const side=new V(d.z,0,-d.x);if(side.length()<1e-4)side.set(1,0,0);side.normalize().multiplyScalar(w/2);if(i)run+=new V(...points[i]).distanceTo(new V(...points[i-1]));
          const q=points[i];pos.push(q[0]-side.x,q[1],q[2]-side.z,q[0]+side.x,q[1],q[2]+side.z);uv.push(0,-run/tile,1,-run/tile);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return add(g,mat,0,0,0,parent)}

      // ---------- Textures ----------
      const rockTex=canvasTexture((c,w,h)=>{c.fillStyle='#c4c0b8';c.fillRect(0,0,w,h);for(let k=0;k<26;k++){const x=Math.random()*w,y=Math.random()*h,q=40+Math.random()*90;for(const o of [-w,0,w])for(const e of [-h,0,h]){const g=c.createRadialGradient(x+o,y+e,0,x+o,y+e,q),f=k%2?'70,66,62':'236,232,222';g.addColorStop(0,`rgba(${f},.2)`);g.addColorStop(1,`rgba(${f},0)`);c.fillStyle=g;c.fillRect(x+o-q,y+e-q,q*2,q*2)}}
        for(let k=0;k<9000;k++){c.fillStyle=['rgba(48,44,42,.3)','rgba(250,246,238,.3)','rgba(120,104,96,.28)'][k%3];const q=.6+Math.random()*1.8;c.fillRect(Math.random()*w,Math.random()*h,q*1.4,q)}
        for(let k=0;k<9;k++){let x=Math.random()*w,y=0;c.strokeStyle='rgba(34,30,28,.4)';c.lineWidth=.8+Math.random()*2;const x0=x;c.beginPath();c.moveTo(x,y);for(let j=1;j<=16;j++){x+=(Math.random()-.5)*26;c.lineTo(j===16?x0:x,j*h/16)}c.stroke();c.strokeStyle='rgba(250,246,236,.25)';c.stroke()}},512,512);
      const sandTex=canvasTexture((c,w,h)=>{c.fillStyle='#e2ddcf';c.fillRect(0,0,w,h);for(let k=0;k<5200;k++){c.fillStyle=['rgba(90,82,70,.3)','rgba(255,255,250,.5)','rgba(150,136,112,.35)'][k%3];c.fillRect(Math.random()*w,Math.random()*h,1.3,1.3)}
        for(let k=0;k<26;k++){const x=Math.random()*w,y=Math.random()*h,r=2+Math.random()*3.4;c.fillStyle='#f6f1e2';c.strokeStyle='rgba(110,92,72,.8)';c.lineWidth=.8;c.beginPath();c.arc(x,y,r,Math.PI,0);c.closePath();c.fill();c.stroke();for(let j=-1;j<2;j++){c.beginPath();c.moveTo(x,y);c.lineTo(x+j*r*.6,y-r*.8);c.stroke()}}},512,512);
      const waterTex=canvasTexture((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(150,166,164,.6)';c.fillRect(0,0,w,h);for(let k=0;k<70;k++){const x=Math.random()*w,y=Math.random()*h,l=12+Math.random()*60;c.strokeStyle=k%3?'rgba(240,250,250,.65)':'rgba(40,70,76,.4)';c.lineWidth=1+Math.random()*3;for(const o of [0,-h,h]){c.beginPath();c.moveTo(x,y+o);c.bezierCurveTo(x+5,y+o+l*.3,x-5,y+o+l*.6,x+2,y+o+l);c.stroke()}}c.globalCompositeOperation='destination-in';const e=c.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(.28,'rgba(0,0,0,1)');e.addColorStop(.72,'rgba(0,0,0,1)');e.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=e;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'},128,256);
      const waveTex=canvasTexture((c,w,h)=>{c.fillStyle='#bfc4c0';c.fillRect(0,0,w,h);for(let k=0;k<260;k++){const x=Math.random()*w,y=Math.random()*h,l=14+Math.random()*52;c.strokeStyle=k%2?'rgba(250,255,252,.5)':'rgba(40,50,50,.4)';c.lineWidth=.8+Math.random()*2;for(const o of [0,-w]){c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+l/2,y-3-Math.random()*4,x+o+l,y);c.stroke()}}},512,512);
      for(const q of [rockTex,sandTex,waterTex,waveTex]){q.wrapS=q.wrapT=THREE.RepeatWrapping}

      const mist=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(240,248,244,.6)');g.addColorStop(1,'rgba(240,248,244,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
      // ---------- On the way down ----------
      const stairs=[];function part(i){const g=new THREE.Group();group.add(g);onSegment(g,flight(i).z+9);stairs.push(g);return g}
      const slope=(f,z)=>f.y-clamp((z-f.z)/14)*4.8;
      // “hanging like clustered chandeliers from the vaulted roof”: opaque quartz with limpid tears of glass.
      const quartz=new THREE.MeshStandardMaterial({color:0x958c7c,emissive:0x3a332a,emissiveIntensity:.2,roughness:.16,flatShading:true}),m4=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler();
      for(const i of [3,4]){const f=flight(i),g=part(i),N=420,spikes=new THREE.InstancedMesh(new THREE.ConeGeometry(.024,1,5),quartz,N);
        for(let k=0;k<N;k++){const c=Math.floor(k/14),z=f.z+.4+c*.45+rand(-.2,.2),x=f.x+(c%3-1)*1.15+rand(-.28,.28),l=rand(.07,.34)*(k%14<3?1.25:.8);eu.set(Math.PI+rand(-.3,.3),0,rand(-.3,.3));m4.compose(new V(x,slope(f,z)+2.8-l*.42,z),qt.setFromEuler(eu),new V(rand(.7,1.5),l,rand(.7,1.5)));spikes.setMatrixAt(k,m4)}g.add(spikes)}
      // Mica in the gneiss: small hard glints that come and go as the reader walks.
      let glints=null;{const f=flight(8),g=part(8),N=420,p=new Float32Array(N*3);for(let k=0;k<N;k++){const z=f.z+rand(0,14),s=k%2?1:-1;p[k*3]=f.x+s*(f.inset-.02);p[k*3+1]=slope(f,z)+rand(.1,2.8);p[k*3+2]=z}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));glints=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:.018,transparent:true,opacity:.85,depthWrite:false}));g.add(glints)}
      // The Hansbach: out of the west wall of the tenth landing, and down beside the last two flights to the sea.
      const water=new THREE.MeshBasicMaterial({map:waterTex,color:0xa9b9b8,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide});
      const brook=new THREE.MeshBasicMaterial({map:waterTex,color:0x7d7e76,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide});
      const spring=part(9),f10=flight(10),f11=flight(11),y9=f10.y,z9=f10.z-2,xw=f10.x-f10.inset+.2,xe=f11.x-f11.inset+.2;
      {const jet=[];for(let k=0;k<=9;k++){const q=k/9;jet.push([32.2+q*.8,y9+1.35-1.32*q*q,z9-.3+q*.12])}ribbon(jet,.13,water,spring,.6);const across=jet.map(([a,b,c])=>[a,b+.03,c]);ribbon(across,.07,water,spring,.6);
        const hole=add(new THREE.CircleGeometry(.17,14),new THREE.MeshBasicMaterial({color:0x0c0a09}),32.23,y9+1.36,z9-.3,spring);hole.rotation.y=Math.PI/2;
        const pool=add(new THREE.CircleGeometry(.62,20),water,33,y9+.03,z9-.1,spring);pool.rotation.x=-Math.PI/2;
        ribbon([[33,y9+.025,z9],[32.6,y9+.025,z9+.9],[xw,y9+.025,z9+1.6],[xw,y9+.025,z9+2]],[.3,.3,.34,.34],water,spring);
        pick(add(new THREE.BoxGeometry(.9,1.5,.9),clear,32.5,y9+.8,z9-.25,spring),'spring','The Hansbach','Boiling hot, and tasting of iron. Hans found it.','DRINK')}
      const S=f=>{const a=[];for(let k=0;k<=28;k++)a.push([f===f10?xw:xe,slope(f,f.z+k*.5)+.045+(k%2?.02:0),f.z+k*.5]);return a};
      const g10=part(10),g11=part(11),y10=f11.y,z10=f11.z;
      ribbon(S(f10),.34,water,g10);ribbon([[xw,y10+.03,f10.z+14],[xw+.05,y10+.03,z10-.7],[33,y10+.03,z10-.32],[xe-.6,y10+.03,z10-.32],[xe,y10+.03,z10]],.34,water,g10);ribbon(S(f11),.34,water,g11);
      // steam at the spring, thin
      const steam=(()=>{const N=26,p=new Float32Array(N*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const s=new THREE.Points(g,new THREE.PointsMaterial({color:0xcfd6d4,map:mist,size:.6,transparent:true,opacity:.16,depthWrite:false}));s.frustumCulled=false;spring.add(s);return s})();
      // The whispering gallery: a hollow like an ear in the west wall of the eleventh landing.
      {const g=g10,e=add(new THREE.CircleGeometry(.4,28),new THREE.MeshBasicMaterial({color:0x100d0c}),32.27,y10+1.5,z10-2,g);e.rotation.y=Math.PI/2;e.scale.set(.8,1.25,1);
        for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.42+k*.12,.055,7,30),new THREE.MeshStandardMaterial({color:[0x7b6f69,0x6a5f5a,0x5a514d][k],roughness:.8}));r.rotation.y=Math.PI/2;r.position.set(32.27-k*.02,y10+1.5,z10-2);r.scale.set(.8,1.22,1);g.add(r)}
        pick(add(new THREE.BoxGeometry(.5,1.6,1.5),clear,32.3,y10+1.5,z10-2,g),'whisper','A hollow in the rock, like an ear','Someone is breathing in it, a long way off.','SPEAK TO IT')}

      // ---------- The shore ----------
      onSegment(root,240);
      region(9,65,237.99,253,Y);
      // The sky: “vast plains of cloud, shifting and variable vapours”, lit from nowhere, over a level horizon.
      const domeTex=canvasTexture(print((c,w,h)=>{
        const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f282b');g.addColorStop(.4,'#3f4e50');g.addColorStop(.72,'#6f807d');g.addColorStop(.9,'#aebbb2');g.addColorStop(.97,'#cdd6ca');g.addColorStop(1,'#a9b6af');c.fillStyle=g;c.fillRect(0,0,w,h);
        const puff=(x,y,r,f,a,b)=>{for(const o of [0,-w,w]){const q=c.createRadialGradient(x+o,y,0,x+o,y,r);q.addColorStop(0,a);q.addColorStop(1,b);c.save();c.translate(0,y*(1-f));c.scale(1,f);c.fillStyle=q;c.fillRect(x+o-r,y-r,r*2,r*2);c.restore()}};
        // the aurora behind the cloud, then the cloud in fields: each a dark underside with a paler back to it
        for(let k=0;k<20;k++)puff(Math.random()*w,h*(.5+Math.random()*.34),w*(.04+Math.random()*.08),.35,'rgba(226,240,222,.5)','rgba(226,240,222,0)');
        for(let k=0;k<340;k++){const d=Math.pow(k/340,.8),y=h*(.04+.86*d),r=w*(.012+.085*(1-d))*(.6+Math.random()*.8),x=Math.random()*w,f=.16+.2*(1-d);puff(x,y-r*f*.45,r*.95,f,'rgba(196,208,198,.26)','rgba(196,208,198,0)');puff(x,y,r,f*.8,'rgba(30,40,44,.42)','rgba(30,40,44,0)')}
        // “there glided down a ray of unspeakable lustre”
        for(const x of [.09,.2,.27,.46,.71,.9]){const q=c.createLinearGradient(0,h*.4,0,h*.96);q.addColorStop(0,'rgba(248,255,244,0)');q.addColorStop(.3,'rgba(236,246,230,.17)');q.addColorStop(1,'rgba(248,255,244,.05)');c.fillStyle=q;for(let j=0;j<4;j++){c.beginPath();c.moveTo(w*x,h*.4);c.lineTo(w*x+10+j*4,h*.4);c.lineTo(w*(x+.012)+20+j*11,h*.97);c.lineTo(w*(x+.012)-20-j*7,h*.97);c.fill()}}
        // capes going away into the haze
        for(const [a,b,t,f] of [[.0,.17,.052,'#93a6a3'],[.33,.5,.05,'#93a6a3'],[.05,.12,.085,'#768a89'],[.38,.44,.08,'#768a89'],[.2,.24,.018,'#a9bab5']]){c.fillStyle=f;c.beginPath();c.moveTo(w*a,h);for(let x=w*a;x<=w*b;x+=4){const q=(x/w-a)/(b-a);c.lineTo(x,h-h*t*Math.pow(Math.sin(Math.PI*q),.6)*(.8+.2*Math.sin(x*.05)+.12*Math.sin(x*.17)))}c.lineTo(w*b,h);c.fill()}
      },{how:.28,tile:true}),2048,1024);
      const dome=add(new THREE.SphereGeometry(100,48,20,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({map:domeTex,color:0xcfd5d0,side:THREE.BackSide,fog:false,depthWrite:false}),37,Y-1.2,250);dome.renderOrder=-5;dome.frustumCulled=false;
      // The sea: dark at the edge, going to the light.
      {const g=new THREE.PlaneGeometry(200,104,8,26);g.rotateX(-Math.PI/2);const p=g.attributes.position,a=new Float32Array(p.count*3),near=new THREE.Color(0x3c4846),far=new THREE.Color(0xa9b5ac),c=new THREE.Color();for(let i=0;i<p.count;i++){const k=clamp((p.getZ(i)+52)/104);c.copy(near).lerp(far,Math.pow(k,.8));a.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/11,p.getZ(i)/7);
        add(g,new THREE.MeshBasicMaterial({map:waveTex,vertexColors:true,fog:false}),37,Y-.13,304.5)}
      const foamTex=canvasTexture((c,w,h)=>{c.clearRect(0,0,w,h);for(let k=0;k<420;k++){const y=h*(.25+.6*Math.pow(Math.random(),1.6));c.fillStyle=`rgba(252,255,252,${.18+.5*Math.random()})`;c.beginPath();c.ellipse(Math.random()*w,y,2+Math.random()*9,1+Math.random()*2.2,0,0,7);c.fill()}},512,64);foamTex.wrapS=THREE.RepeatWrapping;
      const foams=[0,1,2].map(k=>{const g=new THREE.PlaneGeometry(116,1.3);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*11);const m=add(g,new THREE.MeshBasicMaterial({map:foamTex,transparent:true,opacity:.7,depthWrite:false}),37,Y-.05,255+k*2.4);m.renderOrder=1;return m});
      // The sand, falling away under the water.
      {const g=new THREE.PlaneGeometry(136,20,68,20);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+37,z=p.getZ(i)+247;const edge=253.2+.7*Math.sin(x*.21)+.35*Math.sin(x*.53+1);p.setXYZ(i,x,Y+(z<edge?.004+.03*Math.max(0,noise(x*.4,z*.5)):-.14*(z-edge)),z);uv.setXY(i,x/5,z/5)}
        add(bake(g,0x857f70,{low:.62,mottle:.3}),lit(sandTex))}
      // The wall of cliffs, with the grotto's mouth in it and its spurs running out to the sea at both ends.
      const cliffZ=(x,y)=>{const d=Math.abs(x-37),spur=Math.pow(Math.max(0,d-31)/9,1.35)*8;return 239+.45*noise(x*.33,y*.4)+.3*noise(x*.9+4,y*1.1)-Math.min(.2,.02*y)+spur*(1-.35*clamp(y/40))+clamp((y-3)/5)*(1.5*noise(x*.16,y*.21)+.75*noise(x*.47+2,y*.36))};
      {const NX=150,NY=34,pos=[],uv=[],idx=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=-38+i,h=Math.pow(j/NY,1.35)*46;let yy=h;pos.push(x,Y-.4+yy,Math.max(238.52,cliffZ(x,yy)));uv.push(x/7,yy/7)}
        for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=-38+i+.5,h=Math.pow((j+.5)/NY,1.35)*46-.4;if(x>33.4&&x<40.6&&h<2.9)continue;const a=j*(NX+1)+i;idx.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);add(bake(g,0x77736e,{low:.16,mottle:.5}),lit(rockTex))}
      for(const [x,y,z,r,a,b] of [[32.5,.9,239,1.5,.75,1.2],[32.8,2.9,238.9,1.3,.9,.9],[34.6,3.95,238.9,1.25,1.4,.72],[37,4.15,238.9,1.3,1.5,.7],[39.6,3.95,238.9,1.25,1.4,.72],[41.2,2.8,238.9,1.3,.9,1],[41.6,.8,239,1.5,.75,1.2]])boulder(r,0x65615c,x,Y+y,z,a,b,.62);
      collider(21,238.95,24.4,1.9,'cliff',Y-1,Y+4);collider(53,238.95,24.4,1.9,'cliff',Y-1,Y+4);
      // Waterfalls down the pyramids of rock to the left, and the Hansbach among them, “coming to lose its little volume quietly”.
      const falls=new THREE.MeshBasicMaterial({map:waterTex,color:0xb9c4c0,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
      for(const [x,top,w] of [[47.5,21,.8],[50.2,33,1.5],[69,38,2.4]]){const pos=[],uv=[],idx=[];for(let k=0;k<=24;k++){const h=top*(1-k/24),z=cliffZ(x,h)+.32+.25*(k/24);pos.push(x-w/2*(.7+.5*k/24),Y+h,z,x+w/2*(.7+.5*k/24),Y+h,z);uv.push(0,h/3,w,h/3);if(k){const q=k*2;idx.push(q-2,q-1,q,q-1,q+1,q)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);add(g,falls);
        const s=add(new THREE.PlaneGeometry(w*4,w*3),new THREE.MeshBasicMaterial({map:mist,transparent:true,opacity:.34,depthWrite:false}),x,Y+w*.5,cliffZ(x,0)+.9);s.renderOrder=2;
        if(x<60)ribbon([[x,Y+.05,240],[x+.3,Y+.05,244],[x-.4,Y+.05,249],[x+.2,Y+.02,254.6]],[w,w*.8,w,w*1.5],brook,root)}
      ribbon([[xe,Y+.04,226],[xe+.3,Y+.04,230],[39.4,Y+.04,232],[40.15,Y+.04,236],[39.7,Y+.04,238.6],[40.6,Y+.05,242],[42.6,Y+.05,247],[42.2,Y+.05,251],[43.4,Y+.02,254.8]],[.34,.36,.5,.6,.7,.9,1,1.1,1.7],brook,root);
      // The mushrooms: thirty to forty feet high, “with a cap of equal diameter”.
      const gillTex=canvasTexture((c,w,h)=>{c.fillStyle='#efe9d8';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,104,84,.25)';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,h);for(let k=0;k<160;k++){c.fillStyle=k%2?'rgba(255,253,244,.4)':'rgba(130,112,90,.18)';c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*7,2+Math.random()*4,0,0,7);c.fill()}},512,256);gillTex.wrapS=gillTex.wrapT=THREE.RepeatWrapping;
      const cap=new THREE.LatheGeometry([[0,-.13],[.12,-.12],[.3,-.13],[.47,-.17],[.5,-.15],[.495,-.1],[.45,.01],[.36,.1],[.22,.17],[.08,.195],[0,.2]].map(([a,b])=>new THREE.Vector2(a,b)),36),stalk=new THREE.LatheGeometry([[.075,0],[.062,.05],[.05,.2],[.046,.5],[.05,.78],[.07,.88]].map(([a,b])=>new THREE.Vector2(a,b)),16);
      {const uv=cap.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*4,uv.getY(i));bake(cap,0xb3ab98,{low:.22,mottle:.08,down:.62});bake(stalk,0x9a927f,{low:.3,mottle:.1})}
      const SHROOMS=[[14,243.5,10.2],[20.5,246.6,11.6],[26,241.9,9.3],[11,250,12],[17.6,251.4,9.8],[2.5,245,11.8],[5,251,10.6],[-3.5,250.5,12.1],[-1,256,10],[-9,254,11.4],[8,241.5,11],[-7,247.5,10.4],[23.4,250.8,5.2],[27.6,246.4,3.1],[28.6,243.6,1.6],[15.8,248,2.2]];
      const caps=new THREE.InstancedMesh(cap,lit(gillTex),SHROOMS.length),stalks=new THREE.InstancedMesh(stalk,lit(gillTex),SHROOMS.length),shade=new THREE.InstancedMesh(new THREE.CircleGeometry(.5,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(24,26,26,.72)');g.addColorStop(.7,'rgba(24,26,26,.45)');g.addColorStop(1,'rgba(24,26,26,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128),transparent:true,depthWrite:false}),SHROOMS.length);
      SHROOMS.forEach(([x,z,h],i)=>{const tilt=eu.set(rand(-.05,.05),rand(0,6),rand(-.05,.05));m4.compose(new V(x,Y+h*.83,z),qt.setFromEuler(tilt),new V(h,h,h));caps.setMatrixAt(i,m4);qt.identity();m4.compose(new V(x,Y-.05,z),qt,new V(h,h,h));stalks.setMatrixAt(i,m4);m4.compose(new V(x,Y+.045+i*.0012,z),qt,new V(h*1.15,1,h*1.15));shade.setMatrixAt(i,m4);if(x>9&&z<253)collider(x,z,h*.15,h*.15,'mushroom',Y-1,Y+3)});
      for(const q of [shade,stalks,caps]){q.frustumCulled=false;q.userData.noDetailCull=true;root.add(q)}
      pick(add(new THREE.BoxGeometry(1.8,3,1.8),clear,20.5,Y+1.5,246.6),'mushrooms','A mushroom, thirty-eight feet high','“It is only a forest of mushrooms,” said he.','LOOK UP');
      // “lepidodendra, with cylindrical forked stems”, colourless, on the far side of the forest and by the falls.
      const barkTex=canvasTexture((c,w,h)=>{c.fillStyle='#d7d2c2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(66,60,52,.55)';c.lineWidth=2;for(let a=-h;a<w+h;a+=20){c.beginPath();c.moveTo(a,0);c.lineTo(a+h,h);c.moveTo(a,h);c.lineTo(a+h,0);c.stroke()}},256,256);barkTex.wrapS=barkTex.wrapT=THREE.RepeatWrapping;
      const frond=new THREE.PlaneGeometry(1,.36,6,1);{const p=frond.attributes.position;for(let i=0;i<p.count;i++){const q=p.getX(i)+.5;p.setX(i,q);p.setZ(i,0);p.setY(i,p.getY(i));p.setZ(i,-q*q*.75)}frond.rotateX(-Math.PI/2);bake(frond,0x7f8574,{low:.5})}
      const frondTex=canvasTexture((c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#eef0dd';c.lineCap='round';c.lineWidth=4;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();c.lineWidth=5;for(let x=8;x<w-8;x+=9){const l=h*.46*(1-Math.pow(x/w,2.2));c.beginPath();c.moveTo(x,h/2);c.lineTo(x+14,h/2-l);c.moveTo(x,h/2);c.lineTo(x+14,h/2+l);c.stroke()}},256,96);
      const TREES=[[5.5,241,8],[31,241.6,3.4],[62.4,241.6,7.5],[66,246,10],[70,251,8.5],[73,247,11.5],[-14,258,11],[45,240.9,2.6]],fronds=new THREE.InstancedMesh(frond,new THREE.MeshBasicMaterial({map:frondTex,vertexColors:true,alphaTest:.4,side:THREE.DoubleSide}),TREES.length*22);let fi=0;
      for(const [x,z,h] of TREES){const g=new THREE.CylinderGeometry(h*.022,h*.042,h,10,4),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*h/1.5);add(bake(g,0x75726a,{low:.4}),lit(barkTex),x,Y+h/2,z);
        for(let k=0;k<22;k++){const a=k*2.4,l=h*rand(.3,.44);eu.set(0,a,rand(.05,.6)-(k%3)*.2,'YXZ');m4.compose(new V(x,Y+h*(1-.006*(k%5)),z),qt.setFromEuler(eu),new V(l,l,l));fronds.setMatrixAt(fi++,m4)}if(x>9&&x<65)collider(x,z,.6,.6,'tree fern',Y-1,Y+3)}
      fronds.frustumCulled=false;fronds.userData.noDetailCull=true;root.add(fronds);
      // Bones, “scattered about like decayed trunks of trees”.
      const bone=0x6f6856;{const thigh=new THREE.LatheGeometry([[0,-1.1],[.2,-1.08],[.27,-.95],[.2,-.8],[.12,-.5],[.105,0],[.13,.5],[.22,.8],[.3,.96],[.2,1.1],[0,1.12]].map(([a,b])=>new THREE.Vector2(a,b)),14);thigh.rotateZ(1.5);thigh.rotateY(.5);add(bake(thigh,bone,{low:.28}),lit(null),29.4,Y+.2,249);
        for(let k=0;k<6;k++){const r=.95-Math.abs(k-2.4)*.12,g=new THREE.TorusGeometry(r,.055,6,16,Math.PI*.86);g.rotateY(1.2);add(bake(g,bone,{low:.28}),lit(null),24.9+k*.5,Y-.1,247.6+k*.16)}
        const jaw=new THREE.TorusGeometry(.62,.14,7,20,Math.PI);jaw.rotateX(-Math.PI/2);jaw.scale(1,1.2,1.35);add(bake(jaw,bone,{low:.28}),lit(null),31.6,Y+.12,247.7);for(let k=0;k<8;k++){const a=Math.PI*(.08+.84*k/7);boulder(.1,0x7d755f,31.6+Math.cos(a)*.62,Y+.33,247.7-Math.sin(a)*.84,1,1.3,1)}
        collider(26.2,248,2.6,1,'ribs',Y-1,Y+2);pick(add(new THREE.BoxGeometry(3,1.3,2),clear,30.4,Y+.6,248.4),'bones','Bones','The lower jaw of a mastodon, and part of something larger.','LOOK')}
      // A few stones along the strand.
      for(let k=0;k<30;k++){const x=rand(10,64),z=k%3?rand(253.4,256):rand(240.3,241.2);if(Math.abs(x-46)<3.4||x>33&&x<42)continue;boulder(rand(.16,.6),0x67635e,x,Y+.05,z,1.3,.8,1)}

      // ---------- The books, on a slab by the stream ----------
      boulder(1.6,0x6f6a64,34.3,Y+.2,244.5,1.2,.8,.72,root,.42);boulder(1.5,0x67625c,31.6,Y+.2,244.4,1.15,.84,.8,root,.42);collider(33.2,244.35,5.6,1.7,'slab of rock',Y-1,Y+2);
      const books=[];function shelve(id,x,y,z,turn,scale=.62){const b=findBook(id);if(!b)return null;const m=new THREE.Mesh(new THREE.BoxGeometry(1.25*scale,1.65*scale,.2*scale),bookMaterial(b));m.position.set(x,y,z);m.rotation.set(-1.36,turn,0,'YXZ');root.add(m);m.userData={type:'book',book:b,loaded:false,noDetailCull:true,home:{parent:root,position:m.position.clone(),quaternion:m.quaternion.clone()}};interactables.push(m);onShow(m);books.push(m);return m}
      (arrivals.shore||[]).slice(0,4).forEach((id,i)=>shelve(id,31.1+i*1.32,Y+.84,244.5,[.12,-.06,.05,-.14][i]));

      // ---------- The dagger, the slab and the tunnel ----------
      const iron=new THREE.MeshBasicMaterial({color:0x6e4630}),hilt=new THREE.MeshBasicMaterial({color:0x4d3a26});const dagger=new THREE.Group();dagger.position.set(52.6,Y+.07,249.4);dagger.rotation.y=.7;root.add(dagger);
      {const b=new THREE.Mesh(new THREE.ConeGeometry(.045,.62,4),iron);b.rotation.z=-Math.PI/2;b.scale.z=.5;b.position.x=.3;const g=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.26),iron),h=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,.22,8),hilt);h.rotation.z=Math.PI/2;h.position.x=-.13;dagger.add(b,g,h);dagger.traverse(q=>q.userData.noDetailCull=true)}
      const daggerPick=pick(pane(1.1,.7,1.1,52.6,Y+.3,249.4),'dagger','Something rusty in the sand','It is not yours, and it was never the hunter’s.','PICK IT UP');root.add(daggerPick);
      const TUN={x:58.4,z:240.3};boulder(1.9,0x6b6661,55.6,Y+1.4,240.2,.75,1.5,1.15);boulder(2,0x6b6661,61.4,Y+1.5,240.2,.8,1.55,1.2);boulder(1.6,0x6b6661,58.4,Y+4.6,240,2,.65,1);
      const pit=add(new THREE.CircleGeometry(1.7,26),new THREE.MeshBasicMaterial({color:0x080707}),TUN.x,Y+1.7,240.15);pit.scale.set(1,1.25,1);
      const plug=[boulder(1.35,0x57524e,57.7,Y+1,240.5,.85,1.15,.6),boulder(1.3,0x5b5652,59.2,Y+1.1,240.55,.8,1.2,.6),boulder(1,0x534f4b,58.4,Y+2.6,240.4,1.3,.8,.6)];
      collider(58.4,240.3,8.6,2.2,'fallen rock',Y-1,Y+4);
      const runeTex=canvasTexture((c,w,h)=>{c.fillStyle='#b5aca0';c.fillRect(0,0,w,h);for(let k=0;k<1500;k++){c.fillStyle=['rgba(60,52,48,.35)','rgba(236,230,220,.4)','rgba(130,96,86,.3)'][k%3];c.fillRect(Math.random()*w,Math.random()*h,2,2)}
        const cut=(k,x,y,s)=>{for(const [o,f] of [[2.5,'rgba(244,238,226,.7)'],[0,'#2c2521']]){c.strokeStyle=f;c.lineWidth=11;c.lineCap='round';c.beginPath();const X=x+o,Yy=y+o;if(k){c.moveTo(X,Yy-s);c.lineTo(X,Yy+s);c.moveTo(X,Yy-s*.75);c.lineTo(X+s*.55,Yy-s*.3);c.moveTo(X,Yy-s*.25);c.lineTo(X+s*.55,Yy+s*.2)}else{c.moveTo(X+s*.3,Yy-s);c.lineTo(X-s*.3,Yy-s*.2);c.lineTo(X+s*.3,Yy+s*.2);c.lineTo(X-s*.3,Yy+s)}c.stroke()}};
        cut(1,w*.28,h*.5,h*.3);cut(0,w*.7,h*.5,h*.3);c.fillStyle='rgba(176,168,156,.75)';for(let k=0;k<20;k++){c.beginPath();c.ellipse(Math.random()*w,h*(.2+.6*Math.random()),5+Math.random()*12,3+Math.random()*7,Math.random()*3,0,7);c.fill()}},384,256);
      const slab=add(new THREE.BoxGeometry(1.7,1.15,.24),[0,1,2,3,4,5].map(i=>i===4?new THREE.MeshBasicMaterial({map:runeTex,color:0x8d8780}):new THREE.MeshBasicMaterial({color:0x6d655d})),54.6,Y+1.3,243.1);slab.rotation.set(-.16,.16,0);boulder(1,0x64605b,54.6,Y+.3,242.8,1.1,.75,.7);collider(54.6,243,2,1.1,'granite slab',Y-1,Y+3);
      pick(slab,'slab','A granite slab','Two letters are cut in it, half eaten away.','READ');
      let dagged=shown||seen(FOUND),held=dagged,smoky=null;
      function leave(){if(!smoky&&arrivals.dagger?.[0])smoky=shelve(arrivals.dagger[0],54.7,Y+.2,244.25,.2)}
      if(dagged){leave();dagger.visible=false}

      // ---------- The raft ----------
      const raft=new THREE.Group();raft.position.set(46,Y+.02,254.6);root.add(raft);
      const plankTex=canvasTexture(print((c,w,h)=>{c.fillStyle='#8d7d66';c.fillRect(0,0,w,h);for(let k=0;k<6;k++){c.fillStyle=['#93846c','#7f705a','#9a8b72'][k%3];c.fillRect(k*w/6+2,0,w/6-4,h);c.fillStyle='rgba(30,22,16,.7)';c.fillRect(k*w/6-1,0,3,h)}for(let k=0;k<200;k++){c.fillStyle='rgba(50,38,26,.25)';c.fillRect(Math.random()*w,Math.random()*h,1.4,14+Math.random()*50)}c.strokeStyle='#cbb98f';c.lineWidth=6;for(const y of [.12,.5,.88]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke()}},{how:.3}),256,512);
      const paint=h=>new THREE.MeshBasicMaterial({color:h}),deck=new THREE.Mesh(new THREE.BoxGeometry(1.52,.2,3.05),[paint(0x3d3529),paint(0x3d3529),new THREE.MeshBasicMaterial({map:plankTex}),paint(0x2c251d),paint(0x3d3529),paint(0x3d3529)]);deck.position.y=.1;raft.add(deck);
      const pole=(r,l,x,y,z,rx=0,rz=0,h=0x6d5a42)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,l,8),paint(h));m.position.set(x,y,z);m.rotation.set(rx,0,rz);raft.add(m);return m};
      pole(.045,2.5,0,1.4,.55);pole(.036,1.8,.05,3.3,.55);pole(.03,1.9,0,4,.6,0,Math.PI/2);for(const y of [2.45,2.6])pole(.075,.05,.02,y,.55,0,0,0xcbb98f);
      const sailTex=canvasTexture(print((c,w,h)=>{c.fillStyle='#b8a888';c.fillRect(0,0,w,h);for(const y of [.1,.15,.82,.87]){c.fillStyle='#7c4c3c';c.fillRect(0,h*y,w,h*.025)}c.strokeStyle='rgba(80,64,46,.18)';for(let k=0;k<w;k+=4){c.beginPath();c.moveTo(k,0);c.lineTo(k,h);c.stroke()}},{how:.3}),256,256);
      const sailGeo=new THREE.PlaneGeometry(1.7,1.75,8,8);{const p=sailGeo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.24*Math.cos(p.getX(i)*1.7)*Math.cos((p.getY(i)-.2)*1.5))}const sail=new THREE.Mesh(sailGeo,new THREE.MeshBasicMaterial({map:sailTex,side:THREE.DoubleSide}));sail.position.set(0,3.1,.66);raft.add(sail);
      for(const [w,h,d,x,z,c] of [[.4,.3,.5,.45,.95,0x5f4a34],[.34,.26,.34,-.5,.95,0x77603f],[.3,.2,.6,-.5,.35,0x59604c]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),paint(c));m.position.set(x,.2+h/2,z);raft.add(m)}
      pole(.03,1.5,.12,.55,-1.75,1,0);for(const s of [-1,1])pole(.008,3.4,s*.4,2,1,.27,s*.22,0xcbb98f);
      raft.traverse(q=>q.userData.noDetailCull=true);const raftHome=raft.position.clone();
      const raftPick=pick(pane(2.2,1.8,2.4,46,Y+.9,253.5),'raft','The raft','Ten feet by five, of fossil wood. Hans is ready to cast off.','GO ABOARD');root.add(raftPick);

      // ---------- The monsters ----------
      const beasts=new THREE.Group();beasts.visible=false;root.add(beasts);
      const hide=canvasTexture((c,w,h)=>{c.fillStyle='#c6c2b2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(38,40,38,.55)';for(let y=0;y<h;y+=14)for(let x=(y/14%2)*8;x<w;x+=16){c.beginPath();c.arc(x,y,8,0,Math.PI);c.stroke()}},256,256);hide.wrapS=hide.wrapT=THREE.RepeatWrapping;
      // A long body as rings round a line; `bend` says where the line goes at a moment.
      function body(rings,round,hex,radius){const g=new THREE.BufferGeometry(),pos=new Float32Array((rings+1)*(round+1)*3),col=new Float32Array(pos.length),uv=[],idx=[],c=new THREE.Color(hex);for(let i=0;i<=rings;i++)for(let j=0;j<=round;j++){const k=i*(round+1)+j,l=.42+.58*clamp(.5+.6*Math.sin(j/round*Math.PI*2));col.set([c.r*l,c.g*l,c.b*l],k*3);uv.push(j/round*3,i/rings*9);if(i&&j)idx.push(k,k-1,k-round-1,k-1,k-round-2,k-round-1)}
        g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:hide,vertexColors:true,side:THREE.DoubleSide}));m.frustumCulled=false;m.userData.noDetailCull=true;beasts.add(m);
        const at=new V(),next=new V(),dir=new V(),side=new V(),up=new V();return {m,set(line){const p=g.attributes.position;for(let i=0;i<=rings;i++){const q=i/rings;line(q,at);line(Math.min(1,q+.02),next);if(q>.98){line(q-.02,dir);next.copy(at).multiplyScalar(2).sub(dir)}dir.copy(next).sub(at).normalize();side.set(0,0,1).cross(dir);if(side.lengthSq()<.01)side.set(1,0,0);side.normalize();up.copy(dir).cross(side);const r=radius(q);for(let j=0;j<=round;j++){const a=j/round*Math.PI*2,s=Math.cos(a)*r,u=Math.sin(a)*r;p.setXYZ(i*(round+1)+j,at.x+up.x*s+side.x*u,at.y+up.y*s+side.y*u,at.z+up.z*s+side.z*u)}}p.needsUpdate=true}}}
      // the plesiosaur: “its neck, as flexible as a swan's, rises thirty feet above the waves”
      const swan=body(44,10,0x7d8a80,q=>q<.42?.3+3*Math.pow(Math.sin(Math.PI*q/.84),1.2)*.6:q>.94?.5*Math.sqrt(Math.max(0,1-Math.pow((q-.955)/.046,2))):.62-.34*((q-.42)/.52)+Math.max(0,1.35-(q-.42)*11));
      const lizard=body(40,12,0x5e6a6c,q=>q<.6?.12+2.3*Math.sin(Math.PI*.5*q/.6):q<.8?2.42-1*(q-.6)/.2:Math.max(.05,1.42-1.32*(q-.8)/.2));
      const fin=add(bake(new THREE.ConeGeometry(1,2.6,5),0x4a5350,{low:.4}),lit(null),0,0,0,beasts);fin.scale.z=.25;
      const eyes=[-1,1].map(()=>add(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:0xb8412a}),0,0,0,beasts));// “glowing like a red-hot coal”
      const jawTop=add(bake(new THREE.ConeGeometry(.62,4.6,8).rotateZ(-Math.PI/2),0x66726f,{low:.5}),lit(null),0,0,0,beasts),jawLow=add(bake(new THREE.ConeGeometry(.5,4.3,8).rotateZ(-Math.PI/2),0x7d867e,{low:.5}),lit(null),0,0,0,beasts);
      const splash=[0,1,2,3,4].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mist,transparent:true,opacity:0,depthWrite:false}));s.raycast=()=>{};beasts.add(s);return s});
      // At the end both go under and leave a whirlpool; the plesiosaur's head comes up alone, lashes, droops and lies still.
      const whirlTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(12,28,30,.95)');g.addColorStop(.35,'rgba(30,60,60,.7)');g.addColorStop(1,'rgba(70,110,108,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(222,236,228,.5)';for(let a=0;a<5;a++){c.lineWidth=3;c.beginPath();for(let k=0;k<60;k++){const q=k/60,r=w*(.05+.4*q),b=a*1.257+q*5;c.lineTo(w/2+Math.cos(b)*r,h/2+Math.sin(b)*r)}c.stroke()}},256,256);
      const whirl=new THREE.Mesh(new THREE.CircleGeometry(12,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:whirlTex,transparent:true,depthWrite:false}));whirl.position.set(42,Y+.1,312);whirl.visible=false;root.add(whirl);
      function fight(t,f){const k=f.lizard;beasts.visible=k>.01||f.swan>.01;whirl.visible=f.whirl>.01;whirl.rotation.y=t*2.2;whirl.scale.set(.4+.6*f.whirl,1,.4+.6*f.whirl);whirl.material.opacity=f.whirl;if(!beasts.visible&&!whirl.visible)return;const W=Y-.1-(1-k)*9,S=Y-.1-(1-f.swan)*9,cx=43,cz=314,d=f.droop,alone=t>=T.death,lash=alone?1-d:0,s=Math.sin(t*(alone?3.1:.9))*(1-d),w=Math.sin(t*(alone?4.3:1.7))*(1-d);for(const m of [lizard.m,fin,...eyes,jawTop,jawLow])m.visible=k>.01;swan.m.visible=f.swan>.01;
        swan.set((q,v)=>{if(q<.42)v.set(cx+15-q*20,S-.9-.7*d+1.5*Math.sin(q*7.5),cz+3*Math.sin(q*3));else{const n=(q-.42)/.58;v.set(cx+6.6-n*(4.4+(2.6+2.4*lash)*s+7*d)-1.9*(1-.5*d)*Math.sin(n*Math.PI*1.5+t*.8*(1-d)),S+9.4*(1-.94*d)*Math.sin(n*Math.PI*.62)*(.86+(.14+.3*lash)*w)-(n>.85?(n-.85)*9*(1-d):0),cz+(1.6+2.2*lash)*Math.sin(n*3+t*(alone?3:1)*(1-d)))}});
        const X=cx-3.2+1.6*s,U=W+1.5+.9*w;lizard.set((q,v)=>v.set(X-21*(1-q),U-1.3-2.2*Math.pow(1-q,1.4)+1.1*Math.sin(q*5+t*1.2),cz+1.4*Math.sin(q*4-t*.8)));
        const end=.95+.35*Math.sin(t*2.1),hy=U-1.3+1.1*Math.sin(5+t*1.2),hz=cz+1.4*Math.sin(4-t*.8);jawTop.position.set(X+1.6,hy+.45,hz);jawTop.rotation.z=.12+.17*end;jawLow.position.set(X+1.5,hy-.35,hz);jawLow.rotation.z=-.1-.13*end;
        fin.position.set(X-8.4,U+1.1+1.1*Math.sin(3+t*1.2),cz+1.4*Math.sin(2.4-t*.8));eyes.forEach((e,i)=>e.position.set(X-1.5,hy+.42,hz+(i?.86:-.86)));
        splash.forEach((p,i)=>{const q=(t*.55+i*.21)%1;p.position.set(cx+[-9,-3,2,6,11][i],W+.6+q*3,cz-3);p.scale.setScalar(3+q*7);p.material.opacity=Math.max(k,f.whirl,f.swan*(1-d))*.75*Math.sin(Math.PI*q)})}

      // ---------- The chimney and Stromboli ----------
      const away=new THREE.Group();away.visible=false;group.add(away);
      const wellTex=canvasTexture(print((c,w,h)=>{c.fillStyle='#4a3229';c.fillRect(0,0,w,h);for(let k=0;k<240;k++){const x=Math.random()*w,y=Math.random()*h,q=6+Math.random()*34;c.fillStyle=['rgba(22,14,12,.45)','rgba(140,84,56,.28)','rgba(80,52,42,.5)'][k%3];for(const o of [0,-h,h]){c.beginPath();c.ellipse(x,y+o,q,q*.55,Math.random()*.6,0,7);c.fill()}}
        for(let k=0;k<7;k++){let x=Math.random()*w;c.beginPath();c.moveTo(x,0);const x0=x;for(let j=1;j<=8;j++){const X=x;x=j===8?x0:x+(Math.random()-.5)*46;c.bezierCurveTo(X,(j-.6)*h/8,x,(j-.4)*h/8,x,j*h/8)}c.strokeStyle='rgba(150,66,34,.3)';c.lineWidth=12;c.stroke();c.strokeStyle='rgba(206,132,72,.75)';c.lineWidth=1.6;c.stroke()}},{how:.22,tile:true}),512,512);wellTex.wrapS=wellTex.wrapT=THREE.RepeatWrapping;
      const wellMat=new THREE.MeshBasicMaterial({map:wellTex,side:THREE.BackSide,fog:false}),well=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.4,70,20,1,true),wellMat);{const uv=well.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*8)}well.position.y=28;well.frustumCulled=false;away.add(well);
      const mouth=new THREE.Mesh(new THREE.CircleGeometry(3.2,26),new THREE.MeshBasicMaterial({color:0xe9d9b8,fog:false}));mouth.rotation.x=Math.PI/2;mouth.position.y=60;away.add(mouth);
      const surge=new THREE.Mesh(new THREE.CircleGeometry(5.4,26),new THREE.MeshBasicMaterial({color:0x8a4a2c,map:waterTex,fog:false}));surge.rotation.x=-Math.PI/2;surge.position.y=-.1;away.add(surge);
      const strombTex=canvasTexture(print((c,w,h)=>{// “a wide, blue expanse of sea”, islets, the smoke, and olives, figs and vines in front
        const S=h*.497,g=c.createLinearGradient(0,0,0,S);g.addColorStop(0,'#6d95b0');g.addColorStop(1,'#e6dcc0');c.fillStyle=g;c.fillRect(0,0,w,S);const q=c.createLinearGradient(0,S,0,h);q.addColorStop(0,'#7fa3b0');q.addColorStop(.25,'#3f7189');q.addColorStop(1,'#3a6478');c.fillStyle=q;c.fillRect(0,S,w,h-S);
        c.strokeStyle='rgba(240,244,236,.35)';for(let k=0;k<300;k++){const y=S+Math.pow(Math.random(),1.7)*h*.2,x=Math.random()*w;c.beginPath();c.moveTo(x,y);c.lineTo(x+8+Math.random()*20,y);c.stroke()}
        for(let k=0;k<90;k++){const y=S*(.35+.62*Math.random()),x=Math.random()*w,q=30+Math.random()*120;c.fillStyle=`rgba(252,246,230,${.05+.1*Math.random()})`;for(const o of [-w,0,w]){c.beginPath();c.ellipse(x+o,y,q,q*.09,0,0,7);c.fill()}}
        const hill=(x,b,t,f)=>{const sh=c.createLinearGradient(x-b,0,x+b,0);sh.addColorStop(0,'#c3bfb0');sh.addColorStop(.45,f);sh.addColorStop(1,'#4e5f68');c.fillStyle=sh;c.beginPath();c.moveTo(x-b,S+1);c.quadraticCurveTo(x-b*.35,S-t*.5,x-b*.08,S-t);c.lineTo(x+b*.08,S-t);c.quadraticCurveTo(x+b*.35,S-t*.5,x+b,S+1);c.fill()};
        c.fillStyle='#93a7b4';c.beginPath();c.moveTo(w*.55,S);for(let x=w*.55;x<w*.86;x+=8)c.lineTo(x,S-h*.05*Math.sin(Math.PI*(x/w-.55)/.31)*(1+.25*Math.sin(x*.02)));c.lineTo(w*.86,S);c.fill();hill(w*.2,w*.06,h*.12,'#a2aeb4');for(let k=0;k<4;k++){c.fillStyle='rgba(250,248,240,.5)';c.beginPath();c.ellipse(w*(.2+k*.012),S-h*(.135+k*.018),w*(.008+k*.005),h*.012,0,0,7);c.fill()}
        for(const [x,b] of [[.3,.018],[.36,.026],[.42,.015],[.47,.022],[.92,.02],[.97,.014]])hill(w*x,w*b,h*b*1.6,'#6f8790');
        // the cone behind, with its smoke
        c.fillStyle='#6b5a4e';c.beginPath();c.moveTo(0,h*.62);c.lineTo(0,h*.3);c.lineTo(w*.02,h*.29);c.lineTo(w*.14,h*.6);c.fill();c.beginPath();c.moveTo(w,h*.62);c.lineTo(w,h*.3);c.lineTo(w*.98,h*.29);c.lineTo(w*.86,h*.6);c.fill();for(let k=0;k<26;k++)for(const o of [0,w]){c.fillStyle=k%4?'rgba(96,88,84,.3)':'rgba(214,132,78,.35)';c.beginPath();c.ellipse(o+Math.sin(k*2)*w*.012+(k*.0012*w),h*(.29-k*.011),w*(.012+k*.0012),h*.022,0,0,7);c.fill()}
        // the slope the reader stands on, green, with olive trees and vines
        c.fillStyle='#7d7a4e';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,h*(.575+.025*Math.sin(x/w*Math.PI*4)+.006*Math.sin(x*.03)));c.lineTo(w,h);c.fill();
        for(let k=0;k<330;k++){const y=.585+.3*Math.pow(k/330,1.3),x=Math.random()*w,r=h*(.008+(y-.575)*.16);c.fillStyle='rgba(50,46,30,.35)';c.beginPath();c.ellipse(x,h*y+r*.9,r*1.2,r*.3,0,0,7);c.fill();c.strokeStyle='#54442f';c.lineWidth=r*.2;c.beginPath();c.moveTo(x,h*y+r*.9);c.lineTo(x+r*.1,h*y);c.stroke();for(let j=0;j<12;j++){c.fillStyle=['#6f7a55','#8b946c','#56633f','#a3a981'][j%4];c.beginPath();c.ellipse(x+(Math.random()-.5)*r*1.7,h*y-r*.2+(Math.random()-.5)*r,r*.5,r*.32,Math.random()*3,0,7);c.fill()}}
      },{how:.6,tile:true}),2048,1024);
      const day=new THREE.Mesh(new THREE.SphereGeometry(40,40,24),new THREE.MeshBasicMaterial({map:strombTex,color:0xb0aca4,side:THREE.BackSide,fog:false}));day.frustumCulled=false;away.add(day);
      const dark=new THREE.Mesh(new THREE.SphereGeometry(6,12,8),new THREE.MeshBasicMaterial({color:0x040303,side:THREE.BackSide,fog:false}));away.add(dark);

      // ---------- The blast ----------
      // The fuse, a spark along the sand to the rock; a flash, dust and flying stone; and then the pit it opens, into which the sea and the raft both go.
      const PIT={x:57.4,y:Y+2.4,z:242.6},sparkMap=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,244,214,1)');g.addColorStop(.2,'rgba(255,206,130,.85)');g.addColorStop(1,'rgba(240,150,70,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128);
      const sprite=(map,color=0xffffff)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,fog:false}));m.raycast=()=>{};m.visible=false;root.add(m);return m};
      const spark=sprite(sparkMap),flash=sprite(sparkMap),dust=Array.from({length:9},()=>sprite(mist,0x8d8577));flash.renderOrder=6;
      const pitTex=canvasTexture((c,w,h)=>{c.clearRect?.(0,0,w,h);for(const [q,a] of [[1,.25],[.94,.5],[.88,1]]){c.fillStyle=`rgba(5,5,6,${a})`;c.beginPath();[[.5,0],[.56,.12],[.52,.2],[.66,.3],[.74,.27],[.8,.42],[.97,.55],[.84,.62],[.9,.8],[.72,.86],[.66,1],[.4,.94],[.3,1],[.2,.84],[.04,.78],[.18,.6],[.1,.46],[.27,.38],[.3,.22],[.42,.2]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](w*(.5+(x-.5)*q),h*(.5+(y-.5)*q)));c.closePath();c.fill()}},256,256);
      const abyss=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:pitTex,transparent:true,depthWrite:false,depthTest:false,fog:false}));abyss.renderOrder=5;abyss.position.set(PIT.x,PIT.y,PIT.z);abyss.visible=false;root.add(abyss);
      function burst(t,p){
        const f=p.fuse,b=t-T.blast,on=f>0&&b<0;spark.visible=on;if(on){spark.position.set(48+f*9.4,Y+.45,249-f*7.6);const q=1.5+.5*Math.sin(t*31);spark.scale.set(q,q,1);spark.material.opacity=1}
        flash.visible=b>=0&&b<1.1;if(flash.visible){flash.position.set(PIT.x,PIT.y,PIT.z+1);const q=calm?18:8+b*46;flash.scale.set(q,q,1);flash.material.opacity=(calm?.55:1)*(1-b/1.1)}
        dust.forEach((m,i)=>{const q=(b-.12*(i%3))/4.2;m.visible=q>0&&q<1;if(!m.visible)return;const a=i*.7;m.position.set(PIT.x+Math.cos(a)*(2+q*13),PIT.y+Math.abs(Math.sin(a*1.3))*(1+q*12),PIT.z+1.5+Math.sin(a)*3);const z=5+q*15;m.scale.set(z,z,1);m.material.opacity=.85*(1-q)*Math.min(1,q*9)});
        const g=span(b,.7,4.1);abyss.visible=g>0;if(abyss.visible){const q=2+11*g*g;abyss.scale.set(q*.85,q*1.3,1);abyss.material.opacity=Math.min(1,g*5)}
      }

      let ride=null,calm=false,whisper=null,drunk=false;const shake=new V();
      function cast(){if(ride)return;ride={t:0,said:0,from:{x:player.pos.x,z:player.pos.z}};hold();sound(150,.5,'triangle',.08);track('Verne Raft')}
      const SAY=[[.6,()=>'Hans takes the tiller. The sail is a blanket from your own bedding. (E goes on to the next part of the voyage.)'],[T.fight+.6,()=>'“Tva,” says Hans. There are two of them.'],[T.fight+5.2,()=>'One is '+Q.monsters.replace(/^/,'“')+'.” The other has a neck like a swan’s.'],[T.dive+.4,()=>`Both of them “${Q.whirl}.”`],[T.death+.5,()=>`“${Q.head}.” It is the plesiosaurus, and it has lost.`],[T.death+5.2,()=>`As for the other: “${Q.cavern}” Nobody aboard is anxious to know.`],[T.turn+1.4,()=>'Behind you, on the shore, a fuse is burning. “Five minutes more!” he said. “Four! Three!”'],[T.blast-1.6,()=>`“${Q.count}”`],[T.blast+1.2,()=>`The rocks: “${Q.blast}”. And the sea goes in after them.`],[T.dark+1.2,()=>'You are falling. So is the sea.'],[T.chimney+1.4,()=>`Now you are going up. “${Q.chimney}”`],[T.day+1.4,()=>`“STROMBOLI,” ${Q.home}, and ran off through the olive trees.`]];
      function settle(){raft.position.copy(raftHome);raft.rotation.set(0,0,0);root.add(raft);root.visible=true;away.visible=false;for(const s of stairs)s.visible=true;beasts.visible=false;plug.forEach(p=>{p.visible=true;p.position.copy(p.userData.at)});raft.visible=sail.visible=true;whirl.visible=abyss.visible=spark.visible=flash.visible=false;for(const m of dust)m.visible=false;surge.position.y=-.1;surge.material.color.setHex(0x8a4a2c);fade(0)}
      plug.forEach(p=>p.userData.at=p.position.clone());
      function cancel(){if(!ride)return;ride=null;settle()}
      function skip(){if(!ride||ride.t<1.5)return;const next=[T.fight,T.dive,T.turn,T.blast-1.8,T.dark,T.chimney,T.day,T.home].find(x=>x>ride.t+.4);if(next){ride.t=next;while(ride.said<SAY.length&&SAY[ride.said][0]<next)ride.said++}}
      function sailOn(dt){
        ride.t+=dt;const t=ride.t,p=pose(t,calm);while(ride.said<SAY.length&&t>=SAY[ride.said][0]){notice(SAY[ride.said][1](),4.6);ride.said++}
        if(!ride.boomed&&t>=T.blast){ride.boomed=true;boom()}
        fade(p.veil);
        if(t>=T.end){ride=null;settle();player.pos.set(ride?0:46,Y,251.5);home();return}
        const inside=p.scene!=='sea';root.visible=!inside;away.visible=inside;const bob=calm?0:Math.sin(t*1.6)*.07;
        if(!inside){if(raft.parent!==root)root.add(raft);const go=calm?0:p.rush;raft.position.set(46-9*ease(span(t,0,16))+20.4*go,Y+.02+bob+(calm?0:p.rise),p.z-44*go);raft.rotation.set(calm?0:Math.sin(t*1.3)*.02+p.split*.05,0,p.roll);fight(t,p);burst(t,p);
          plug.forEach((q,i)=>{const a=q.userData.at;q.position.set(a.x+(i-1||.3)*3.4*p.split,a.y-2.4*p.split*p.split,a.z+2*p.split);q.visible=p.split<.98})}
        else{away.position.set(37,Y+30,330);if(raft.parent!==away)away.add(raft);raft.position.set(0,bob-.2,0);raft.rotation.set(0,p.scene==='day'?.5:0,p.roll);
          const falling=p.scene==='dark';dark.visible=false;well.visible=surge.visible=p.scene!=='day';mouth.visible=p.scene==='chimney';surge.position.y=falling?-6.4:-.1;surge.material.color.setHex(falling?0x000000:0x8a4a2c);
          // The fall: the shaft's own walls going up past the lamp.
          if(falling){const q=t-T.dark;wellTex.offset.y=1-((calm?q*.5:q*1.1+q*q*.22)%1);wellMat.color.setRGB(.15,.21,.25);if(!calm)raft.rotation.set(.3+.06*Math.sin(t*3),.1*Math.sin(t*1.4),.09*Math.sin(t*2.2))}
          day.visible=p.scene==='day';raft.visible=p.scene!=='day';
          if(p.scene==='chimney'){wellTex.offset.y=(p.climb*(calm?4:11))%1;wellMat.color.setRGB(.42+.55*p.climb,.36+.36*p.climb,.34+.26*p.climb);mouth.position.y=62-34*ease(p.climb);}}
        sail.visible=p.scene==='sea';
        const b=new V();raft.updateWorldMatrix(true,false);raft.getWorldPosition(b);const look=Math.PI+(p.scene==='sea'?-p.turn*(Math.PI+.36)+p.rush*.3:p.scene==='day'?(calm?0:-.35+.07*(t-T.day)):p.scene==='chimney'?0:0);
        camera.position.set(b.x,b.y+(p.scene==='sea'?1.72:1.55),b.z-.95);camera.position.x+=p.scene==='day'?0:p.scene==='sea'?.6:.3;{const j=calm?0:p.scene==='dark'?.03:t>T.blast?.16*(1-span(t,T.blast,T.blast+2.4))+.05*p.rush:0;if(j){camera.position.x+=Math.sin(t*47)*j;camera.position.y+=Math.sin(t*59)*j}}camera.rotation.set(p.pitch,look,p.roll*.5,'YXZ');camera.updateMatrixWorld();
      }
      function show(key){const c=CARDS[key];if(!c)return;card({kicker:'Journey to the Centre of the Earth',title:c[0],text:c[1].replace('%',Q[key]),label:'Open the book at the place',go:()=>openBook(3748,Q[key])})}
      function interact(m){
        const key=m?.userData?.type==='verne-sea'?m.userData.key:null;if(!key)return false;
        if(key==='spring'){if(!drunk){drunk=true;m.userData.action='LOOK';notice('Hot, and it tastes of ink. “It is highly impregnated with iron,” the Professor says, delighted.',5);sound(520,.25,'sine',.05)}else show(key);return true}
        if(key==='whisper'){if(m.userData.action==='LOOK'){show(key);return true}if(!whisper)whisper={t:0,i:0,m};return true}
        if(key==='dagger'){if(!held){held=true;dagger.visible=false;daggerPick.position.y=Y-6;notice(`“${Q.dagger}” Whoever carried it must have used it on something. Try the rocks to the east.`,8);sound(1250,.18,'triangle',.05)}return true}
        if(key==='slab'){if(held&&!dagged){dagged=true;keep(FOUND);leave();track('Secret Found',{secret:'verne-dagger'});notice('The dagger fits the cuts exactly. “Arne Saknussemm everywhere!” Someone has left a book at the foot of the slab, by a man who said he had been here too.',8);sound(330,.7,'triangle',.08);return true}show(key);return true}
        if(key==='raft'){if(isHolding()){notice('You will want both hands for this.',4);return true}cast();return true}
        show(key);return true}
      let level=0,arrived=false;
      function update(t,dt,reduced){
        calm=!!reduced;const down=player.pos.y<Y+4.5,k=down?clamp((player.pos.z-226)/10):0;level=ride?1:k;
        if(whisper){whisper.t+=dt;while(whisper.i<WHISPER.length&&whisper.t>=WHISPER[whisper.i][0]){notice(WHISPER[whisper.i][1],4.6);if(whisper.i)sound(210,.5,'sine',.03);whisper.i++}if(whisper.i>=WHISPER.length){whisper.m.userData.action='LOOK';whisper=null}}
        if(player.pos.y<-40){const f=calm?.25:1;waterTex.offset.y=(t*.55*f)%1;if(steam.parent.visible){const p=steam.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=(t*.16*f+i*.137)%1;p.setXYZ(i,32.5+.8*Math.sin(i*2.1)*(.4+q),y9+.2+q*2.4,z9-.2+.7*Math.cos(i*3.3)*(.4+q))}p.needsUpdate=true}}
        if(level>0){waveTex.offset.y=-(t*.012*(calm?.4:1))%1;waveTex.offset.x=Math.sin(t*.05)*.02;foams.forEach((m,i)=>{const q=((t*.085*(calm?.4:1)+i/3)%1);m.position.z=257.4-4*ease(q);m.material.opacity=.75*Math.sin(Math.PI*q)});if(!ride)raft.position.y=raftHome.y+(calm?0:Math.sin(t*1.2)*.035);domeTex.offset.x=calm?0:(t*.00025)%1;
          if(!ride&&!arrived&&player.pos.z>238.6){arrived=true;notice('“The sea!” The Liedenbrock Sea, under a light that has no sun in it. The raft is at the water’s edge.',6.5);track('Verne Shore')}}
        if(glints&&glints.parent.visible)glints.material.opacity=calm?.7:.55+.35*Math.sin(t*3.1)*Math.sin(t*1.7);
        if(ride)sailOn(dt)}
      return {update,interact,cancel,skip,cast,picks,books,floors:1,root,raft,fight,get level(){return level},get travelling(){return !!ride},get ride(){return ride},get surfaced(){return !!ride&&ride.t>=T.day},get found(){return dagged}};
    };
  };
  Object.assign(window.createVerneUnderworld,{Q,CARDS,WHISPER,T,pose});
})();
