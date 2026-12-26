// Curious doors: four new thresholds in the Grand Hall, each with its own mechanism, each
// opening onto a small themed room built on demand in otherwise empty space.
//   - a round clockwork door that must be wound       → The Horologist's Study
//   - a stained-glass lancet door, faintly green-lit   → The Night Conservatory
//   - a bookcase near the hearth with one volume proud  → The Ghost-Story Parlour (secret)
//   - a small painted nursery door that wants a knock   → The Children's Attic
(function(){
  'use strict';

  window.createCuriousDoors=function(options){
    const {THREE,scene,MAT,player,camera,interactables,books,bookMaterial,canvasTexture,showNotice,playSample,sound,purr,move,registerSeat,doorKit,furnish,rugTexture,isLowBandwidth=()=>false,isReducedMotion=()=>false,analytics}=options;
    const KEEP_WARM_SECONDS=25,PRELOAD_DISTANCE=9,TAU=Math.PI*2;
    const rooms={
      horologist:{key:'horologist',cx:-240,cz:-60,w:18,d:14,h:5.4,title:'The Horologist’s Study',door:{x:-18.72,z:22.9,yaw:Math.PI/2}},
      conservatory:{key:'conservatory',cx:-240,cz:-20,w:20,d:16,h:6.4,title:'The Night Conservatory',door:{x:18.72,z:-28,yaw:-Math.PI/2}},
      parlour:{key:'parlour',cx:-240,cz:20,w:16,d:13,h:4.8,title:'The Ghost-Story Parlour',door:{x:-18.72,z:-28,yaw:Math.PI/2}},
      attic:{key:'attic',cx:-240,cz:60,w:16,d:13,h:4.6,title:'The Children’s Attic',door:{x:18.72,z:-13.5,yaw:-Math.PI/2}}
    };
    const blockers=[],animated=[],doors={};let time=0;
    // The attic's slide, against the east wall: six painted steps climb north to a little platform, and the chute runs on
    // north down to the floor. u is the distance along it from the foot of the steps; its steps and chute are the floor there.
    const SLIDE={x:rooms.attic.cx+6.75,z0:rooms.attic.cz+5.6,half:.42,step:.27,rise:.27,steps:6,deck:.8,chute:3};
    SLIDE.top=SLIDE.steps*SLIDE.rise;SLIDE.uDeck=SLIDE.steps*SLIDE.step;SLIDE.uChute=SLIDE.uDeck+SLIDE.deck;SLIDE.uEnd=SLIDE.uChute+SLIDE.chute;
    function slideHeight(x,z){const u=SLIDE.z0-z;if(Math.abs(x-SLIDE.x)>SLIDE.half||u<0||u>SLIDE.uEnd)return null;
      if(u<SLIDE.uDeck)return (Math.floor(u/SLIDE.step)+1)*SLIDE.rise;if(u<SLIDE.uChute)return SLIDE.top;return SLIDE.top*(1-(u-SLIDE.uChute)/SLIDE.chute)}
    let slideRide=null,attic=null;
    const store={get:key=>{try{return localStorage.getItem(key)}catch(e){return null}},set:(key,value)=>{try{localStorage.setItem(key,value)}catch(e){}}};

    // ---------- small builders ----------
    const add=(geometry,material,x,y,z,parent)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=false;parent.add(m);return m};
    const box=(w,h,d,material,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
    const cyl=(rt,rb,h,seg,material,x,y,z,parent)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),material,x,y,z,parent);
    const sphere=(r,material,x,y,z,parent,seg=16)=>add(new THREE.SphereGeometry(r,seg,Math.max(8,seg>>1)),material,x,y,z,parent);
    const mark=(object,data)=>{object.userData=data;interactables.push(object);return object};
    const detail=(object,title,author,action='EXAMINE')=>mark(object,{type:'curious-detail',title,author,action});
    const block=(room,x,z,w,d)=>blockers.push({room:room.key,minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    // A frond, tapered at both ends and folded along its rib, standing on its middle as the cones it replaced did.
    const blade=(l,w)=>{const g=new THREE.PlaneGeometry(w,l,2,8),p=g.attributes?.position;if(p?.count)for(let i=0;i<p.count;i++){const u=p.getY(i)/l+.5,k=Math.sin(Math.PI*Math.pow(Math.max(0,Math.min(1,u)),.75));p.setX(i,p.getX(i)*Math.max(.04,k));p.setZ(i,(p.getX(i)===0?0:.12*w)-.28*l*u*u)}g.computeVertexNormals?.();return g};
    const std=(color,extra={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.8},extra));
    const glow=(color,intensity=1.6)=>new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.6});
    function light(parent,color,intensity,distance,x,y,z){const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);l.castShadow=false;parent.add(l);return l}
    function plaqueTexture(title,subtitle,{bg='#1f1510',ink='#e5c98f',rule='#b88a4e'}={}){return canvasTexture((c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=rule;c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);c.fillStyle=ink;c.textAlign='center';c.font='bold 36px Georgia';c.fillText(title,w/2,h*.47);if(subtitle){c.font='italic 21px Georgia';c.fillText(subtitle,w/2,h*.78)}},640,120)}
    function plaque(parent,title,subtitle,x,y,z,width=2.4,rotY=0,colors){const m=add(new THREE.PlaneGeometry(width,width*120/640),new THREE.MeshStandardMaterial({map:plaqueTexture(title,subtitle,colors),roughness:.8}),x,y,z,parent);m.rotation.y=rotY;return m}
    function clockFaceTexture(roman=true,tint='#efe2c0'){return canvasTexture((c,w,h)=>{const r=w/2;c.fillStyle=tint;c.beginPath();c.arc(r,r,r-2,0,TAU);c.fill();c.strokeStyle='#5b4526';c.lineWidth=w*.03;c.beginPath();c.arc(r,r,r*.93,0,TAU);c.stroke();c.fillStyle='#2b2016';c.textAlign='center';c.textBaseline='middle';c.font=`${w*.1}px Georgia`;const numerals=roman?['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']:['12','1','2','3','4','5','6','7','8','9','10','11'];numerals.forEach((n,i)=>{const a=i/12*TAU-Math.PI/2;c.fillText(n,r+Math.cos(a)*r*.74,r+Math.sin(a)*r*.74)});for(let i=0;i<60;i++){const a=i/60*TAU;c.fillRect(r+Math.cos(a)*r*.86-1,r+Math.sin(a)*r*.86-1,i%5?2:5,i%5?2:5)}},256,256)}
    // A clock face with two hands on a pivot; returns the hands so they can be animated.
    function clock(parent,radius,x,y,z,rotY=0,roman=true,tint){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;parent.add(g);const rim=add(new THREE.TorusGeometry(radius,radius*.08,8,28),MAT.brass,0,0,0,g);const face=add(new THREE.CircleGeometry(radius,28),new THREE.MeshStandardMaterial({map:clockFaceTexture(roman,tint),roughness:.7}),0,0,.01,g);const hour=new THREE.Group(),minute=new THREE.Group();hour.position.z=minute.position.z=.03;g.add(hour,minute);box(radius*.07,radius*.52,.015,MAT.black,0,radius*.24,0,hour);box(radius*.045,radius*.8,.015,MAT.black,0,radius*.38,.01,minute);sphere(radius*.06,MAT.brass,0,0,.05,g,8);return {group:g,hour,minute,face,rim}}
    function gear(parent,radius,teeth,material,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);const disc=add(new THREE.CylinderGeometry(radius,radius,.08,Math.max(12,teeth)),material,0,0,0,g);disc.rotation.x=Math.PI/2;const toothGeometry=new THREE.BoxGeometry(radius*.22,radius*.22,.08);for(let i=0;i<teeth;i++){const a=i/teeth*TAU,t=add(toothGeometry,material,Math.cos(a)*radius,Math.sin(a)*radius,0,g);t.rotation.z=a}const hub=add(new THREE.CylinderGeometry(radius*.25,radius*.25,.14,10),MAT.darkWood,0,0,0,g);hub.rotation.x=Math.PI/2;return g}

    // Face-out display of a room's books on a ledge: covers visible, each one a real, readable volume.
    const displayGeometry=new THREE.BoxGeometry(.72,1.02,.12);
    // Picture covers for the Children's Attic's own copies: a scene from each book under its title, drawn here (no image
    // files). The game's real-cover swap leaves them be (userData.pictureCover).
    function atticCoverArt(c,W,H,id){
      const ell=(x,y,rx,ry,f,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x*W,y*H,rx*W,ry*H,a,0,TAU);c.fill()};
      const poly=(pts,f)=>{c.fillStyle=f;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.fill()};
      const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x*W,y*H,w*W,h*H)};
      const line=(pts,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.stroke()};
      const sky=(a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
      const stars=(n=24)=>{for(let i=0;i<n;i++)ell((i*37%97)/97,(i*23%53)/120,.006,.005,'#fff8dc')};
      const moon=(x,y,r)=>{ell(x,y,r,r*W/H,'#fff3c8')};
      const ground=(col,y=.86)=>ell(.5,1,.8,1-y+.06,col);
      const rabbit=(x,y,s,fur,jacket)=>{ell(x,y,.12*s,.15*s,fur);ell(x,y-.17*s,.08*s,.08*s,fur);ell(x-.035*s,y-.3*s,.022*s,.08*s,fur,-.15);ell(x+.035*s,y-.3*s,.022*s,.08*s,fur,.15);
        ell(x-.03*s,y-.18*s,.01*s,.01*s,'#222');ell(x+.03*s,y-.18*s,.01*s,.01*s,'#222');ell(x,y-.14*s,.012*s,.009*s,'#e89aa6');if(jacket)poly([[x-.12*s,y-.05*s],[x+.12*s,y-.05*s],[x+.1*s,y+.08*s],[x-.1*s,y+.08*s]],jacket);ell(x+.11*s,y+.1*s,.035*s,.03*s,'#fff')};
      const kitten=(x,y,s,fur,coat)=>{ell(x,y,.09*s,.1*s,coat||fur);ell(x,y-.13*s,.07*s,.065*s,fur);poly([[x-.065*s,y-.15*s],[x-.05*s,y-.24*s],[x-.02*s,y-.18*s]],fur);poly([[x+.065*s,y-.15*s],[x+.05*s,y-.24*s],[x+.02*s,y-.18*s]],fur);
        ell(x-.025*s,y-.14*s,.01*s,.012*s,'#2a3a1a');ell(x+.025*s,y-.14*s,.01*s,.012*s,'#2a3a1a')};
      switch(id){
        case 2781:// Just So Stories: how the Leopard got his spots.
          sky('#f6c25a','#e08a2a');ground('#c9a04a');ell(.5,.62,.28,.12,'#e8b84a');ell(.22,.52,.1,.09,'#e8b84a');line([[.76,.6],[.92,.5],[.95,.4]],'#e8b84a',7);
          for(const [x,y] of [[.36,.58],[.46,.55],[.56,.6],[.66,.57],[.42,.66],[.54,.68],[.62,.64],[.2,.5],[.26,.55]])ell(x,y,.02,.018,'#5a3a1a');
          for(const x of [.32,.4,.6,.68])rect(x,.68,.035,.14,'#e8b84a');ell(.19,.5,.012,.012,'#222');break;
        case 503:// The Blue Fairy Book: a castle in the moonlight.
          sky('#1d3a7a','#4a72c0');stars();moon(.78,.16,.06);ground('#1f3f5a',.82);rect(.3,.42,.4,.4,'#c8d4ea');
          for(const x of [.24,.62])rect(x,.32,.14,.5,'#dbe4f4');for(const x of [.24,.62])poly([[x-.01,.33],[x+.07,.16],[x+.15,.33]],'#2d4f9a');
          rect(.45,.62,.1,.2,'#2d3d5a');for(const x of [.29,.67])rect(x,.42,.04,.06,'#ffd57a');break;
        case 11757:// The Velveteen Rabbit, with his pink bow, in the nursery.
          sky('#bcd8ee','#eadfc8');rect(0,.78,1,.22,'#c99a6a');rabbit(.5,.6,1.7,'#c9a27a');poly([[.43,.5],[.5,.47],[.57,.5],[.5,.53]],'#f08aa6');break;
        case 14838:// Peter Rabbit in his blue jacket, among Mr. McGregor's lettuces.
          sky('#cfe6f5','#a8d08a');ground('#6aa64a',.78);for(let i=0;i<5;i++)ell(.1+i*.2,.86,.07,.05,'#8fd06a');rabbit(.5,.6,1.5,'#a8794a','#3a6ad0');break;
        case 708:// The Princess and the Goblin: the mountain, and the thread that leads through the dark.
          sky('#0f1a35','#2a3a5a');stars(16);poly([[0,.9],[.45,.2],[1,.9]],'#3a3f4a');ell(.45,.7,.1,.12,'#0a0c12');
          line([[.12,.95],[.3,.82],[.4,.74],[.45,.7]],'#e8eef8',2);ell(.8,.2,.05,.04,'#ffe9a8');ell(.8,.2,.1,.08,'rgba(255,233,168,.25)');break;
        case 778:// Five Children and It: the Psammead in the gravel pit.
          sky('#bfe0f5','#f4e2b0');ground('#d9b86a',.7);ell(.5,.62,.18,.14,'#8a6a3a');ell(.36,.48,.05,.08,'#8a6a3a',-.5);ell(.64,.48,.05,.08,'#8a6a3a',.5);
          line([[.45,.54],[.42,.42]],'#5a4a2a',4);line([[.55,.54],[.58,.42]],'#5a4a2a',4);ell(.42,.4,.03,.025,'#222');ell(.58,.4,.03,.025,'#222');ell(.5,.66,.04,.02,'#5a3a1a');break;
        case 225:// At the Back of the North Wind: Diamond carried through the night in her hair.
          sky('#0c1636','#2d4a8a');stars(30);for(let i=0;i<6;i++)line([[.05,.25+i*.08],[.4,.2+i*.09],[.7,.32+i*.07],[1,.24+i*.08]],`rgba(200,215,255,${.25+i*.08})`,6);
          ell(.55,.44,.035,.035,'#f1d3b3');poly([[.51,.47],[.59,.47],[.58,.58],[.52,.58]],'#3a5a9a');break;
        case 289:// The Wind in the Willows: messing about in boats.
          sky('#d6ecf5','#a8d0c0');rect(0,.6,1,.4,'#4a8ab0');for(const x of [.08,.9]){rect(x-.01,.25,.03,.38,'#5a4a2a');ell(x,.3,.12,.16,'#7ab05a')}
          poly([[.3,.62],[.7,.62],[.64,.72],[.36,.72]],'#b3352a');ell(.42,.58,.035,.045,'#5a4a3a');ell(.58,.58,.035,.045,'#3a3a3a');line([[.6,.62],[.8,.76]],'#8a6a3a',3);
          for(let i=0;i<6;i++)line([[.1+i*.15,.82],[.18+i*.15,.82]],'#d6ecf5',2);break;
        case 10607:// The Real Mother Goose: the cow jumped over the moon.
          sky('#16244a','#3a5a9a');stars();moon(.5,.62,.13);ell(.5,.62,.11,.12,'#16244a');ell(.62,.56,.13,.13,'#fff3c8');
          ell(.42,.3,.14,.07,'#fbfbf6');ell(.29,.25,.05,.045,'#fbfbf6');ell(.45,.29,.04,.03,'#2a2a2a');ell(.36,.32,.03,.025,'#2a2a2a');
          line([[.34,.34],[.28,.42]],'#fbfbf6',4);line([[.52,.34],[.6,.4]],'#fbfbf6',4);line([[.36,.25],[.25,.18]],'#fbfbf6',4);line([[.5,.25],[.6,.17]],'#fbfbf6',4);break;
        case 14407:// Benjamin Bunny: Peter's jacket and shoes on the scarecrow, and the two cousins.
          sky('#d6ecf5','#b8d890');ground('#7aa64a',.8);line([[.68,.85],[.68,.25]],'#6a4a2a',5);line([[.56,.38],[.8,.38]],'#6a4a2a',4);
          poly([[.6,.36],[.76,.36],[.74,.56],[.62,.56]],'#3a6ad0');ell(.68,.24,.06,.03,'#c86a3a');rabbit(.3,.68,1.1,'#a8794a');rabbit(.46,.72,.8,'#8a6a42');break;
        case 14837:// Tom Kitten: three kittens in their best clothes on the garden wall.
          sky('#d6ecf5','#c8e0a0');rect(0,.58,1,.42,'#b8705a');for(let r=0;r<4;r++)for(let i=0;i<6;i++)rect(i*.18+(r%2)*.09-.05,.6+r*.1,.16,.008,'#8a4a3a');
          kitten(.25,.5,1,'#c8a07a','#4a6ad0');kitten(.5,.48,1.1,'#9a9a92','#e8e0f0');kitten(.75,.5,1,'#d0a070','#d07090');break;
        case 14814:// Jemima Puddle-Duck in her bonnet and shawl, among the foxgloves.
          sky('#e0eef5','#b8d890');ground('#7aa64a',.84);for(const x of [.12,.86]){line([[x,.85],[x,.4]],'#4a7a3a',3);for(let i=0;i<5;i++)ell(x+.02,.45+i*.08,.025,.035,'#c86aa6')}
          ell(.5,.64,.18,.13,'#fbfbf6');ell(.44,.42,.07,.07,'#fbfbf6');poly([[.38,.43],[.3,.46],[.38,.47]],'#e8a02a');poly([[.38,.4],[.5,.33],[.53,.44],[.42,.47]],'#5a8ad0');
          poly([[.36,.58],[.64,.56],[.58,.7],[.42,.7]],'#e08aa6');break;
        case 902:// The Happy Prince, on his tall column above the city, with the swallow.
          sky('#2a3060','#e0a060');for(let i=0;i<8;i++)rect(i*.13,.72-((i*5)%3)*.06,.11,.4,'#3a2a3a');rect(.46,.42,.08,.4,'#b8a888');
          ell(.5,.32,.05,.1,'#f2c230');ell(.5,.2,.035,.035,'#f2c230');ell(.5,.12,.03,.012,'#f2c230');ell(.5,.2,.008,.008,'#c62a1f');
          poly([[.6,.24],[.68,.21],[.64,.27]],'#1a1a2a');poly([[.63,.24],[.7,.18],[.66,.24]],'#1a1a2a');break;
        case 540:// The Red Fairy Book: Jack's beanstalk, up to the giant's castle in the clouds.
          sky('#b3202a','#f08a6a');ell(.66,.2,.24,.08,'#fff4ea');rect(.6,.08,.14,.1,'#e8dcc8');for(const x of [.58,.73])rect(x,.04,.04,.14,'#e8dcc8');
          line([[.4,1],[.48,.8],[.38,.6],[.5,.42],[.44,.28],[.56,.2]],'#3f8a2a',8);for(let i=0;i<6;i++)ell(.44+(i%2?.05:-.04),.86-i*.12,.04,.025,'#5ab03a',i%2?.6:-.6);break;
        case 55:// The Wonderful Wizard of Oz: the yellow brick road to the Emerald City.
          sky('#c8e8f5','#e8f0c0');ground('#6ab04a',.6);poly([[.42,.55],[.58,.55],[.9,1],[.1,1]],'#f2c230');for(let i=0;i<6;i++)line([[.42-i*.06,.58+i*.08],[.58+i*.06,.58+i*.08]],'#c89a1a',1.5);
          for(const [x,h] of [[.4,.2],[.46,.32],[.52,.26],[.58,.18]])poly([[x-.03,.55],[x,.55-h],[x+.03,.55]],'#2a9a5a');for(const x of [.12,.2,.8,.88])ell(x,.75,.025,.02,'#d02a2a');break;
        case 236:// The Jungle Book: a wolf under the moon, among the leaves.
          sky('#16302a','#3a6a4a');moon(.72,.2,.08);poly([[.3,.85],[.42,.4],[.5,.36],[.56,.42],[.6,.85]],'#8a8a92');poly([[.44,.42],[.46,.28],[.5,.38]],'#8a8a92');poly([[.52,.4],[.56,.27],[.58,.42]],'#8a8a92');
          poly([[.5,.36],[.36,.32],[.48,.42]],'#7a7a82');ell(.49,.38,.01,.01,'#f2c230');for(let i=0;i<5;i++)ell(i*.25,.95,.16,.12,'#2a5a2a',i);break;
        case 16:// Peter Pan: over the roofs of London, second to the right and straight on till morning.
          sky('#0c1438','#2a3a7a');stars(30);ell(.78,.16,.025,.02,'#fffbe0');ell(.78,.16,.06,.05,'rgba(255,251,224,.25)');
          for(let i=0;i<7;i++){rect(i*.15,.7+(i%3)*.04,.13,.4,'#141a2a');rect(i*.15+.03,.64+(i%3)*.04,.03,.08,'#141a2a')}rect(.7,.4,.08,.6,'#141a2a');ell(.74,.46,.025,.02,'#fff3c8');
          ell(.4,.42,.03,.03,'#f1d3b3');poly([[.37,.45],[.5,.47],[.48,.52],[.36,.5]],'#3a8a3a');ell(.52,.36,.01,.01,'#fff59a');break;
        case 500:// Pinocchio: the wooden puppet in his pointed cap.
          sky('#f5e0b0','#e0a860');ell(.42,.55,.17,.17,'#e0b07a');poly([[.52,.52],[.92,.5],[.52,.58]],'#d09a62');poly([[.28,.44],[.42,.08],[.58,.42]],'#c62a1f');
          ell(.38,.5,.022,.022,'#222');ell(.47,.5,.022,.022,'#222');line([[.35,.64],[.42,.67],[.48,.64]],'#8a3a2a',3);ell(.31,.58,.03,.02,'#e88a7a');break;
        case 1874:// The Railway Children: the train coming round the cutting, and the red flags.
          sky('#cfe6f5','#d8ecc0');ground('#7aa64a',.62);line([[0,.8],[1,.74]],'#5a4a3a',3);line([[0,.86],[1,.8]],'#5a4a3a',3);
          rect(.4,.6,.3,.14,'#2a5a3a');rect(.62,.5,.1,.24,'#2a5a3a');rect(.44,.5,.04,.1,'#1a1a1a');ell(.47,.42,.05,.04,'#e8e8f0');ell(.42,.32,.07,.05,'#f0f0f5');
          for(const x of [.48,.62])ell(x,.76,.03,.03,'#1a1a1a');for(const x of [.12,.22]){line([[x,.82],[x,.6]],'#6a4a2a',2);poly([[x,.6],[x+.07,.63],[x,.66]],'#d02a2a')}break;
        case 770:// The Story of the Treasure Seekers: a spade, and a hole dug for treasure.
          sky('#d6ecf5','#c8e0a0');ground('#6aa64a',.62);ell(.45,.74,.24,.08,'#5a3a1a');ell(.45,.72,.2,.05,'#3a2410');ell(.48,.72,.025,.015,'#f2c230');
          line([[.72,.8],[.82,.3]],'#8a6a3a',5);poly([[.68,.78],[.78,.82],[.74,.96],[.64,.92]],'#9aa0a8');line([[.79,.3],[.86,.31]],'#8a6a3a',5);for(const x of [.15,.25])ell(x,.66,.05,.04,'#5a3a1a');break;
        case 113:// The Secret Garden: the door in the ivied wall, the key, and the robin.
          sky('#d6ecf5','#c8e0b0');rect(0,.3,1,.7,'#b8705a');for(let r=0;r<7;r++)for(let i=0;i<7;i++)rect(i*.16+(r%2)*.08-.05,.33+r*.1,.15,.008,'#8a4a3a');
          rect(.38,.4,.24,.6,'#2a6a3a');ell(.5,.4,.12,.06,'#2a6a3a');ell(.58,.68,.012,.012,'#f2c230');for(let i=0;i<14;i++)ell((i*.29)%1,.32+(i*.13)%.4,.07,.05,'#3f7a33');
          ell(.78,.26,.05,.04,'#8a5a3a');ell(.8,.28,.03,.025,'#e0582a');ell(.75,.23,.007,.007,'#111');break;
        case 146:// A Little Princess: Sara's attic, with Emily in her chair and the window over the snowy roofs.
          sky('#5a4a3a','#3a2a20');rect(.12,.12,.4,.32,'#1d2a50');for(let i=0;i<10;i++)ell(.14+(i*.37)%.36,.14+(i*.23)%.28,.006,.005,'#fff');rect(.12,.36,.4,.08,'#e8eef5');
          line([[.32,.12],[.32,.44]],'#3a2a20',4);line([[.12,.28],[.52,.28]],'#3a2a20',4);rect(.58,.62,.24,.04,'#8a5a3a');rect(.6,.4,.04,.3,'#8a5a3a');rect(.76,.66,.03,.22,'#8a5a3a');
          ell(.68,.54,.06,.08,'#c86a8a');ell(.68,.42,.04,.04,'#f1d3b3');ell(.68,.39,.045,.03,'#e8c050');rect(0,.82,1,.18,'#6a4a32');break;
        default:sky('#1b2440','#c9a45c')}
    }
    const ATTIC_FRAMES=['#1b2440','#7a2a2a','#2a5a3a','#3a3a6a','#6a4a1a','#1f4f6a'],atticCoverCache=new Map();
    function atticCoverMaterial(book){
      if(!atticCoverCache.has(book.id)){const frame=ATTIC_FRAMES[book.id%ATTIC_FRAMES.length];atticCoverCache.set(book.id,new THREE.MeshStandardMaterial({roughness:.7,map:canvasTexture((c,W,H)=>{
        c.fillStyle=frame;c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(12,12,W-24,H*.66);c.clip();c.translate(12,12);atticCoverArt(c,W-24,H*.66,book.id);c.restore();
        c.strokeStyle='#e9c46a';c.lineWidth=4;c.strokeRect(12,12,W-24,H*.66);c.fillStyle='#fff8e8';c.textAlign='center';
        const words=book.title.replace(/, and Other Tales$/,'').split(' '),lines=[];let line='';c.font=`bold ${Math.round(H*.058)}px Georgia`;
        for(const word of words){const t=line?line+' '+word:word;if(c.measureText(t).width>W-28&&line){lines.push(line);line=word}else line=t}lines.push(line);
        lines.slice(0,3).forEach((l,i)=>c.fillText(l,W/2,H*.76+i*H*.062));c.font=`italic ${Math.round(H*.042)}px Georgia`;c.fillStyle='#e9c46a';c.fillText(book.author.replace(/ \((ed|ill)\.\)$/,''),W/2,H*.96)},256,352)}))}
      return atticCoverCache.get(book.id);
    }
    // A room's books are listed in data/curious-rooms-books.js. Many are also on other shelves, where the library already has
    // them, so each is looked up by its id among the library's books and this room shows its own copy.
    function roomBooks(room,shelf){
      const records=window.ATHENAEUM_CURIOUS_BOOKS||books;
      return records.filter(record=>record.room===room.key&&(record.shelf||'')===(shelf||'')).map(record=>books.find(book=>book.id===record.id)).filter(Boolean);
    }
    // Lays books out in a row along x (or along z, for a case on a side wall), each one a real, readable volume.
    function displayBooks(room,parent,x0,y,z,spacing=.95,rotY=0,{list=roomBooks(room),alongZ=false,geometry=displayGeometry,picture=room.key==='attic'}={}){
      list.forEach((book,i)=>{const mesh=add(geometry,picture?atticCoverMaterial(book):bookMaterial(book),alongZ?x0:x0+i*spacing,y,alongZ?z+i*spacing:z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=rotY;mesh.rotation.x=-.12;mesh.rotation.z=Math.sin(book.id)*.03;mesh.userData={type:'book',book,loaded:false,pictureCover:picture,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};interactables.push(mesh)});
      return list.length;
    }
    function armchair(room,parent,x,z,yaw,fabric,title,author){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;parent.add(g);
      const seat=box(1.2,.42,1.1,fabric,0,.52,0,g),back=box(1.2,1.25,.26,fabric,0,1.2,-.46,g),arms=[box(.22,.62,1.1,fabric,-.62,.78,0,g),box(.22,.62,1.1,fabric,.62,.78,0,g)];
      for(const [lx,lz] of [[-.5,-.45],[.5,-.45],[-.5,.45],[.5,.45]])box(.1,.32,.1,MAT.darkWood,lx,.16,lz,g);
      registerSeat?.([seat,back,...arms],g,new THREE.Vector3(0,1.45,.05),yaw+Math.PI,{title,author});
      const s=Math.abs(Math.sin(yaw)),c=Math.abs(Math.cos(yaw));block(room,x,z,1.5*c+1.3*s,1.3*c+1.5*s);return g;
    }

    // ---------- room shell ----------
    function shell(room,{floor,wall,ceiling,exitTitle,exitAuthor,trim=MAT.darkWood}){
      const r=room.root,{cx,cz,w,d,h}=room;
      // Kept for whoever furnishes the room (curious-rooms.js).
      room.shell={floor:box(w,.3,d,floor,cx,-.15,cz,r),
        walls:[box(w,h,.3,wall,cx,h/2,cz-d/2,r),box(.3,h,d,wall,cx-w/2,h/2,cz,r),box(.3,h,d,wall,cx+w/2,h/2,cz,r),box(w,h,.3,wall,cx,h/2,cz+d/2,r)],
        ceiling:ceiling?box(w,.25,d,ceiling,cx,h+.12,cz,r):null};
      room.shell.walls[3].userData.wall=true;// game.js hides plain pieces that hug a dressed door: not the wall itself
      // Skirting and a picture rail give every room the same joinery as the Grand Hall.
      for(const [x,z,sw,sd] of [[cx,cz-d/2+.17,w-.4,.05],[cx,cz+d/2-.17,w-.4,.05],[cx-w/2+.17,cz,.05,d-.4],[cx+w/2-.17,cz,.05,d-.4]]){box(sw,.22,sd,trim,x,.11,z,r)}
      const exitData={type:'curious-exit',room:room.key,title:exitTitle||'Back to the Grand Hall',author:exitAuthor||'The door remembers which way the lamps are.',action:'RETURN'};
      const exit=mark(box(1.9,3.1,.16,MAT.darkWood,cx,1.55,cz+d/2-.2,r),exitData);
      for(const px of [-1.05,1.05])box(.16,3.35,.24,MAT.brass,cx+px,1.68,cz+d/2-.22,r);box(2.3,.16,.24,MAT.brass,cx,3.3,cz+d/2-.22,r);
      const knob=sphere(.08,MAT.brass,cx+.65,1.45,cz+d/2-.32,r,10);knob.userData=exitData;interactables.push(knob);
      return exit;
    }

    // ---------- 1. The Horologist's Study ----------
    function buildHorologist(room){
      const r=room.root,{cx,cz,w,d,h}=room,walnut=std(0x2d1c12,{roughness:.62}),panel=std(0x3a2618,{roughness:.7});
      shell(room,{floor:MAT.wood,wall:walnut,ceiling:std(0x1d140e),exitTitle:'The door back to the hall',exitAuthor:'Its clock insists you have been gone no time at all.'});
      plaque(r,'THE HOROLOGIST’S STUDY','time, other dimensions, and the long sleep',cx,4.3,cz-d/2+.17,4.2);
      // Wall of clocks, each keeping a different, private hour. Two run backwards.
      const specs=[[-6.5,3,.7,1],[-4.2,3.6,.45,-1.6],[-2.2,2.9,.55,2.4],[2.2,2.9,.55,.7],[4.2,3.6,.45,-3],[6.5,3,.7,1.3],[-7.4,1.9,.35,5]];
      for(const [dx,y,radius,speed] of specs){const c=clock(r,radius,cx+dx,y,cz-d/2+.2,0,speed>0,speed<0?'#d9ccb0':'#efe2c0');animated.push({kind:'clock',room,hands:c,speed,phase:dx})}
      // Long display shelf for the room's books under the clocks.
      box(12.4,.12,.62,MAT.darkWood,cx,1.18,cz-d/2+.5,r);box(12.4,.06,.12,MAT.brass,cx,1.26,cz-d/2+.78,r);block(room,cx,cz-d/2+.5,12.6,.9);
      const count=displayBooks(room,r,cx-(roomBooks(room).length-1)*1.1/2,1.75,cz-d/2+.5,1.1);
      // Grandfather clock with a real swinging pendulum.
      const gx=cx+w/2-1.1,gz=cz-d/2+1.1;box(1.05,4.1,.7,panel,gx,2.05,gz,r);const gc=clock(r,.38,gx-.53,3.4,gz,-Math.PI/2);animated.push({kind:'clock',room,hands:gc,speed:.5,phase:0});
      const pendulum=new THREE.Group();pendulum.position.set(gx-.37,2.95,gz);r.add(pendulum);box(.03,1.3,.03,MAT.brass,0,-.65,0,pendulum);const bob=cyl(.16,.16,.04,16,MAT.gold||MAT.brass,0,-1.32,0,pendulum);bob.rotation.z=Math.PI/2;animated.push({kind:'pendulum',room,object:pendulum,phase:0});
      box(.02,1.7,.5,new THREE.MeshStandardMaterial({color:0x9fb0b4,transparent:true,opacity:.18,roughness:.05}),gx-.54,2.2,gz,r);block(room,gx,gz,1.3,1);
      detail(box(1.05,4.1,.72,new THREE.MeshBasicMaterial({visible:false}),gx,2.05,gz,r),'A long-case clock','Its pendulum keeps perfect time for a day that has not happened yet.');
      // The orrery: brass planets turning about a lamp-bright sun.
      const tx=cx,tz=cz+.4;cyl(1.2,1.25,.1,24,MAT.darkWood,tx,1.02,tz,r);cyl(.22,.34,1,12,MAT.darkWood,tx,.5,tz,r);block(room,tx,tz,2.7,2.7);
      const sun=sphere(.24,glow(0xffc46b,2.2),tx,1.62,tz,r);detail(sun,'An orrery','The planets keep their courses. One tiny moon is labelled, in ink, “the Library”.');cyl(.03,.03,.5,6,MAT.brass,tx,1.3,tz,r);
      const planets=[[.55,.07,0x857b70,1.6],[.8,.1,0xa88c62,1.1],[1.05,.11,0x5a7280,.8],[1.3,.09,0x8a5642,.55]].map(([radius,size,color,speed],i)=>{const arm=new THREE.Group();arm.position.set(tx,1.62,tz);r.add(arm);box(radius,.015,.015,MAT.brass,radius/2,0,0,arm);sphere(size,std(color,{roughness:.9}),radius,0,0,arm,12);arm.rotation.y=i*1.7;return {arm,speed}});
      animated.push({kind:'orrery',room,planets,sun:sun.material,lamps:[[light(r,0xfff0dc,15,17,tx,2.4,tz),15],[light(r,0xffecd2,9,15,cx-5,3.8,cz-2),9]]});
      // Workbench of loose gears.
      const bx=cx-w/2+1.1;box(1.1,1,3,panel,bx,.5,cz+1,r);block(room,bx,cz+1,1.3,3.2);for(let i=0;i<5;i++){const g=gear(r,.12+i%3*.07,10+i*2,MAT.brass,bx+(i%2?.15:-.2),1.06,cz-.2+i*.55);g.rotation.x=-Math.PI/2;animated.push({kind:'spin',room,object:g,speed:(i%2?1:-1)*(.3+i*.1),axis:'z'})}
      detail(box(1.1,.05,3,new THREE.MeshBasicMaterial({visible:false}),bx,1.05,cz+1,r),'A horologist’s bench','Escapements, a jeweller’s loupe, and a gear with a tooth missing for every year it has been lost.');
      armchair(room,r,cx+4.2,cz+2.6,Math.PI+.35,std(0x3f5a5e,{roughness:.9}),'A wing chair by the orrery','Sit and read while the little planets go round.');
      return count;
    }

    // ---------- 2. The Night Conservatory ----------
    function buildConservatory(room){
      const r=room.root,{cx,cz,w,d,h}=room,iron=std(0x37463f,{metalness:.35,roughness:.6}),marble=std(0xbdbbac,{roughness:.75}),glass=new THREE.MeshStandardMaterial({color:0x6f93a0,transparent:true,opacity:.16,roughness:.08,metalness:0,depthWrite:false});
      // Glass walls and a pitched glass roof on iron ribs, with the night sky beyond.
      for(const [x,z,gw,gd] of [[cx,cz-d/2,w,.06],[cx-w/2,cz,.06,d],[cx+w/2,cz,.06,d]])box(gw,h,gd,glass,x,h/2,z,r);
      box(w,h,.3,std(0x66745f),cx,h/2,cz+d/2,r).userData.wall=true;
      for(let i=0;i<=10;i++){const x=cx-w/2+i*w/10;box(.12,h,.12,iron,x,h/2,cz-d/2,r)}for(let i=0;i<=8;i++){const z=cz-d/2+i*d/8;box(.12,h,.12,iron,cx-w/2,h/2,z,r);box(.12,h,.12,iron,cx+w/2,h/2,z,r)}
      for(const side of [-1,1]){const roof=box(w,.05,d*.56,glass,cx,h+1.1,cz+side*d*.24,r);roof.rotation.x=side*.28;for(let i=0;i<=10;i++){const rib=box(.1,.1,d*.56,iron,cx-w/2+i*w/10,h+1.1,cz+side*d*.24,r);rib.rotation.x=side*.28}}
      box(w,.1,.1,iron,cx,h+2.25,cz,r);
      const sky=add(new THREE.SphereGeometry(30,24,12),new THREE.MeshBasicMaterial({color:0x07101d,side:THREE.BackSide,fog:false}),cx,0,cz,r);sky.renderOrder=-1;
      sphere(1.3,new THREE.MeshBasicMaterial({color:0xe9efe4,fog:false}),cx+9,17,cz-17,r);
      const starGeo=new THREE.BufferGeometry(),starPos=new Float32Array(300*3);for(let i=0;i<300;i++){const a=Math.random()*TAU,e=.15+Math.random()*1.2;starPos.set([cx+Math.cos(a)*27*Math.cos(e),Math.sin(e)*27,cz+Math.sin(a)*27*Math.cos(e)],i*3)}starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));r.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xdfe8ff,size:.11,fog:false})));
      const moonLight=new THREE.DirectionalLight(0x9fb8e0,1.4);moonLight.position.set(cx+9,17,cz-17);moonLight.target.position.set(cx,0,cz);r.add(moonLight,moonLight.target);
      shell(room,{floor:MAT.stone,wall:new THREE.MeshBasicMaterial({visible:false}),exitTitle:'The garden door',exitAuthor:'Beyond it, the Grand Hall smells faintly of paper again.',trim:iron});
      plaque(r,'THE NIGHT CONSERVATORY','gardens, green things, and what grows in the dark',cx,5.3,cz+d/2-.18,4.4,Math.PI,{bg:'#12211a',ink:'#cfe3bd',rule:'#6f8f5a'});
      // Fountain at the centre, water rippling.
      const fx=cx,fz=cz-1;cyl(1.9,2.1,.6,32,marble,fx,.3,fz,r);const water=add(new THREE.CircleGeometry(1.75,32),new THREE.MeshStandardMaterial({color:0x4f7478,emissive:0x1c3f48,emissiveIntensity:.6,metalness:.2,roughness:.08}),fx,.612,fz,r);water.rotation.x=-Math.PI/2;cyl(.18,.28,1.5,12,marble,fx,1.2,fz,r);const basin=cyl(.7,.35,.25,20,marble,fx,1.95,fz,r);
      const jet=cyl(.03,.05,.6,6,new THREE.MeshStandardMaterial({color:0xa9d4e0,transparent:true,opacity:.55,emissive:0x2a5561,emissiveIntensity:.5}),fx,2.35,fz,r);animated.push({kind:'water',room,water,jet});block(room,fx,fz,4.4,4.4);
      detail(basin,'A moonlit fountain','Someone has dropped a bookmark into the water. The ink has not run.');
      // Planters of ferns, palms and night-flowering vines.
      const leaf=std(0x5d7a50,{roughness:.75,side:THREE.DoubleSide}),leafDark=std(0x46644a,{roughness:.8,side:THREE.DoubleSide}),blossom=glow(0xf2f0d8,.9),pot=std(0x9a7058,{roughness:.9});
      const plant=(x,z,scale=1,flowers=false)=>{cyl(.45*scale,.35*scale,.7*scale,14,pot,x,.35*scale,z,r);for(let i=0;i<7;i++){const a=i/7*TAU,frond=add(blade(1.4*scale,.34*scale),i%2?leaf:leafDark,x+Math.cos(a)*.35*scale,1.1*scale,z+Math.sin(a)*.35*scale,r);frond.rotation.z=Math.cos(a)*.9;frond.rotation.x=-Math.sin(a)*.9;animated.push({kind:'sway',room,object:frond,base:frond.rotation.z,phase:x+z+i})}if(flowers)for(let i=0;i<5;i++)sphere(.07*scale,blossom,x+Math.cos(i*1.3)*.5*scale,1.55*scale+i%2*.2,z+Math.sin(i*1.3)*.5*scale,r,8);block(room,x,z,1*scale,1*scale)};
      for(const [x,z,s,f] of [[-8,-6,1.2,true],[-8,4,1,false],[8,-6,1.3,false],[8,4,1.1,true],[-4.5,-6.5,.8,true],[4.5,-6.5,.9,false],[-8.5,-1,.8,true],[8.5,-1,.85,true]])plant(cx+x,cz+z,s,f);
      const palm=(x,z)=>{cyl(.13,.2,3.4,8,std(0x5b4631),x,1.7,z,r);for(let i=0;i<14;i++){const a=i/14*TAU,f=add(blade(2.4,.55),leaf,x+Math.cos(a)*.8,3.3,z+Math.sin(a)*.8,r);f.rotation.z=Math.cos(a)*1.25;f.rotation.x=-Math.sin(a)*1.25;animated.push({kind:'sway',room,object:f,base:f.rotation.z,phase:i})}block(room,x,z,.6,.6)};palm(cx-6,cz+5.2);palm(cx+6,cz+5.2);
      // Fireflies drift between the leaves.
      const count=60,flyGeo=new THREE.BufferGeometry(),flyPos=new Float32Array(count*3),seeds=[];for(let i=0;i<count;i++){seeds.push([Math.random()*TAU,Math.random()*TAU,.5+Math.random()]);flyPos.set([cx,1,cz],i*3)}flyGeo.setAttribute('position',new THREE.BufferAttribute(flyPos,3));const spark=canvasTexture((k,W,H)=>{const g=k.createRadialGradient(W/2,H/2,1,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=g;k.fillRect(0,0,W,H)},32,32),flies=new THREE.Points(flyGeo,new THREE.PointsMaterial({map:spark,color:0xe2e8a0,size:.13,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));r.add(flies);animated.push({kind:'fireflies',room,points:flies,seeds});
      // Potting bench display of the room's books, and an iron bench to read on.
      box(9,.1,.8,std(0x4a3a2a),cx,1.02,cz-d/2+.8,r);for(const x of [-4.2,0,4.2])box(.1,1,.7,iron,cx+x,.5,cz-d/2+.8,r);block(room,cx,cz-d/2+.8,9.2,1);
      const n=roomBooks(room).length,shown=displayBooks(room,r,cx-(n-1)*1.3/2,1.6,cz-d/2+.8,1.3);
      const benchG=new THREE.Group();benchG.position.set(cx+3.2,0,cz+3.4);benchG.rotation.y=Math.PI;r.add(benchG);const seat=box(2.2,.1,.7,iron,0,.55,0,benchG),back=box(2.2,.7,.08,iron,0,1,-.33,benchG);for(const x of [-1,1])box(.08,.55,.6,iron,x,.27,0,benchG);registerSeat?.([seat,back],benchG,new THREE.Vector3(0,1.4,.1),0,{title:'A wrought-iron garden bench',author:'Cold at first, then pleasant. Sit and read by moonlight.'});block(room,cx+3.2,cz+3.4,2.4,.9);
      light(r,0xe6f0e2,17,18,cx,4.2,cz+.6);light(r,0xffe4bc,6,11,cx,2.4,cz-d/2+1.8);
      return shown;
    }

    // ---------- 3. The Ghost-Story Parlour ----------
    function buildParlour(room){
      const r=room.root,{cx,cz,w,d,h}=room;
      const damask=canvasTexture((c,cw,ch)=>{c.fillStyle='#2a1a1f';c.fillRect(0,0,cw,ch);c.fillStyle='rgba(120,78,70,.35)';for(let y=0;y<4;y++)for(let x=0;x<4;x++){const px=x*64+(y%2)*32,py=y*64;c.beginPath();c.ellipse(px+32,py+32,14,24,0,0,TAU);c.fill();c.beginPath();c.moveTo(px+32,py+2);c.lineTo(px+40,py+32);c.lineTo(px+32,py+62);c.lineTo(px+24,py+32);c.closePath();c.fill()}},256,256);damask.wrapS=damask.wrapT=THREE.RepeatWrapping;damask.repeat.set(5,2);
      shell(room,{floor:MAT.darkWood,wall:new THREE.MeshStandardMaterial({map:damask,roughness:.9}),ceiling:std(0x1a1214),exitTitle:'The back of the bookcase',exitAuthor:'From this side it is simply a door. From the other, it is a shelf of books.'});
      plaque(r,'THE GHOST-STORY PARLOUR','told by the fire, with the lamps turned low',cx-3.8,3.95,cz-d/2+.17,3.6,0,{bg:'#1c1012',ink:'#e2c7b4',rule:'#8a5a4a'});
      // Fireplace with a low, living fire.
      const fx=cx+2.2,fz=cz-d/2+.55;box(3.2,2.3,.8,MAT.stone,fx,1.15,fz,r);box(3.6,.18,1,MAT.darkWood,fx,2.35,fz+.05,r);box(1.9,1.3,.5,MAT.black,fx,.85,fz+.2,r);block(room,fx,fz,3.8,1.4);
      const flameMats=[glow(0xff8a2a,2.4),glow(0xffc25c,2.8)];const flames=[];for(let i=0;i<5;i++){const f=add(new THREE.ConeGeometry(.16+i%2*.06,.55+i%3*.15,8),flameMats[i%2],fx-.5+i*.25,.62,fz+.32,r);flames.push(f)}
      const fire=light(r,0xff8c3c,9,11,fx,1.1,fz+1);animated.push({kind:'fire',room,flames,light:fire});
      const mantelCount=roomBooks(room).length,shown=displayBooks(room,r,fx-(mantelCount-1)*.8/2,2.93,fz-.05,.8);
      const rug=add(new THREE.PlaneGeometry(7.5,5.2),new THREE.MeshStandardMaterial({map:rugTexture?rugTexture('#3a4c55'):canvasTexture((c,cw,ch)=>{c.fillStyle='#4a1a1e';c.fillRect(0,0,cw,ch);c.strokeStyle='#a0713e';c.lineWidth=10;c.strokeRect(14,14,cw-28,ch-28);c.lineWidth=3;c.strokeRect(34,34,cw-68,ch-68);c.fillStyle='#6b2a2c';for(let i=0;i<6;i++){c.beginPath();c.ellipse(cw/2,ch/2,40+i*28,24+i*18,0,0,TAU);c.stroke()}},512,356),roughness:1}),fx,.012,fz+3,r);rug.rotation.x=-Math.PI/2;
      // A tall looking-glass that shows a little more of the room than is there.
      const mirror=add(new THREE.PlaneGeometry(1.2,2.4),new THREE.MeshStandardMaterial({color:0x9aa4a8,metalness:1,roughness:.04}),cx-w/2+.2,1.9,cz-1.5,r);mirror.rotation.y=Math.PI/2;box(.08,2.6,1.4,MAT.gold||MAT.brass,cx-w/2+.17,1.9,cz-1.5,r);detail(mirror,'A tall looking-glass','For a moment the reflection shows an extra chair by the fire. There is no extra chair.');
      // Dust-sheeted furniture, and two chairs drawn up to the hearth.
      const sheet=std(0xcfc8bb,{roughness:1});for(const [x,z,sw,sh,sd] of [[-5,3.5,2.2,1.1,1],[-5.6,-2.4,1.1,1.5,1.1],[5.4,3.7,1.4,.9,1.4]]){const m=box(sw,sh,sd,sheet,cx+x,sh/2,cz+z,r);m.rotation.y=(x+z)*.1;(room.sheets||(room.sheets=[])).push(m);detail(m,'Furniture under a dust sheet','The sheet has settled into the shape of someone sitting very still.');block(room,cx+x,cz+z,sw+.3,sd+.3)}
      armchair(room,r,fx-1.6,fz+2.6,Math.PI*.82,std(0x6a5a3c,{roughness:.9}),'A fireside chair','Its cushion is warm, as if someone has only just stood up.');
      armchair(room,r,fx+1.7,fz+2.6,-Math.PI*.82,std(0x2c3a2c,{roughness:.9}),'A second fireside chair','Sit and read. Stories are always better with the chair beside you empty.');
      // Candles that gutter now and then.
      const wax=std(0xe9e0c8),candleFlame=glow(0xffc46b,3);const candles=[];for(const [x,z] of [[-6.8,-5.6],[-6.8,5.6],[6.8,5.6]]){cyl(.06,.06,.4,8,wax,cx+x,1.4,cz+z,r);box(.3,1.2,.3,MAT.darkWood,cx+x,.6,cz+z,r);block(room,cx+x,cz+z,.5,.5);candles.push(add(new THREE.ConeGeometry(.04,.12,6),candleFlame,cx+x,1.66,cz+z,r))}
      animated.push({kind:'candles',room,candles});light(r,0xffeed6,13,16,cx-2.6,3.6,cz+1);
      return shown;
    }

    // ---------- 4. The Children's Attic ----------
    function buildAttic(room){
      const r=room.root,{cx,cz,w,d,h}=room,boards=std(0x6b4a30,{roughness:.85}),plaster=std(0x8c7a64,{roughness:.95}),beam=std(0x3b2818,{roughness:.8});
      shell(room,{floor:boards,wall:plaster,exitTitle:'The little door',exitAuthor:'Mind your head on the way out.'});
      // Pitched roof on heavy rafters.
      for(const side of [-1,1]){const roof=box(w,.12,d*.62,plaster,cx,h+.9,cz+side*d*.27,r);roof.rotation.x=side*.42}
      for(let i=0;i<7;i++){const x=cx-w/2+1+i*(w-2)/6;for(const side of [-1,1]){const rafter=box(.22,.22,d*.62,beam,x,h+.75,cz+side*d*.27,r);rafter.rotation.x=side*.42}}box(w,.22,.22,beam,cx,h+2.1,cz,r);for(const side of [-1,1])box(.3,2.5,d,plaster,cx+side*w/2,h+1.25,cz,r);
      plaque(r,'THE CHILDREN’S ATTIC','fairy tales, talking animals and toys that become real',cx,3.95,cz+d/2-.18,4.1,Math.PI,{bg:'#1b2440',ink:'#f1dfae',rule:'#c9a45c'});
      // Round window with the moon, and a window seat beneath it full of books.
      const win=add(new THREE.CircleGeometry(1.1,32),new THREE.MeshBasicMaterial({map:canvasTexture((c,cw,ch)=>{const g=c.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#0c1532');g.addColorStop(1,'#1f2f5c');c.fillStyle=g;c.fillRect(0,0,cw,ch);for(let i=0;i<60;i++){c.fillStyle=`rgba(255,250,220,${.4+Math.random()*.6})`;c.fillRect(Math.random()*cw,Math.random()*ch*.8,2,2)}c.fillStyle='#f6efcf';c.beginPath();c.arc(cw*.68,ch*.32,26,0,TAU);c.fill();c.fillStyle='#16224a';c.beginPath();c.arc(cw*.63,ch*.29,24,0,TAU);c.fill()},256,256)}),cx,3.2,cz-d/2+.17,r);
      add(new THREE.TorusGeometry(1.12,.09,8,32),beam,cx,3.2,cz-d/2+.2,r);box(.08,2.2,.06,beam,cx,3.2,cz-d/2+.22,r);box(2.2,.08,.06,beam,cx,3.2,cz-d/2+.22,r);detail(win,'A round attic window','The moon is the kind drawn in picture books: exactly crescent, faintly smiling.','LOOK');
      const seatBase=box(7.2,.55,1.2,std(0x6e3b2e),cx,.28,cz-d/2+.75,r),seatCushion=box(7.2,.18,1.1,std(0x2d4b6e,{roughness:.95}),cx,.64,cz-d/2+.8,r);block(room,cx,cz-d/2+.8,7.4,1.5);
      const n=roomBooks(room).length;box(n*.82+.4,.08,.34,beam,cx,1.05,cz-d/2+.3,r);let shown=displayBooks(room,r,cx-(n-1)*.82/2,1.58,cz-d/2+.32,.82);
      const seatGroup=new THREE.Group();seatGroup.position.set(cx,0,cz-d/2+.9);r.add(seatGroup);registerSeat?.([seatBase,seatCushion],seatGroup,new THREE.Vector3(0,1.35,.2),Math.PI,{title:'The window seat',author:'Plump cushions and a view of the moon. Sit and read a story.'});
      // Rocking horse that rocks when you pass.
      const hx=cx-4.8,hz=cz+1.5,horse=new THREE.Group();horse.position.set(hx,0,hz);horse.rotation.y=.6;r.add(horse);const dapple=std(0xe8e0d0,{roughness:.8}),red=std(0x8c2a22);
      const rocker=add(new THREE.TorusGeometry(1.4,.06,6,24,1.3),red,0,1.45,0,horse);rocker.rotation.z=Math.PI+(Math.PI-1.3)/2;rocker.rotation.y=Math.PI/2;box(.5,.5,1.3,dapple,0,1.05,0,horse);box(.36,.6,.36,dapple,0,1.5,.62,horse);box(.3,.3,.55,dapple,0,1.72,.9,horse);box(.08,.5,.3,std(0x3a2418),0,1.7,.5,horse);for(const [x,z] of [[-.2,-.45],[.2,-.45],[-.2,.45],[.2,.45]])box(.1,.6,.1,dapple,x,.62,z,horse);
      detail(box(.6,.9,1.5,new THREE.MeshBasicMaterial({visible:false}),0,1.2,.1,horse),'A dappled rocking horse','Its name, painted under the saddle, is “Dobbin (Real)”.','ROCK');animated.push({kind:'rock',room,object:horse});block(room,hx,hz,1.6,1.6);
      // Alphabet blocks and a doll's house.
      const letters='ABCDEFGH';for(let i=0;i<8;i++){const t=canvasTexture((c,cw,ch)=>{c.fillStyle=['#c0392b','#2e6fa7','#d4a017','#3a8a4f'][i%4];c.fillRect(0,0,cw,ch);c.fillStyle='#fff7e0';c.font='bold 90px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(letters[i],cw/2,ch/2+4)},128,128);const b=box(.32,.32,.32,new THREE.MeshStandardMaterial({map:t,roughness:.7}),cx+2.2+(i%4)*.36,.16+Math.floor(i/4)*.32,cz+2.4+(i%2)*.05,r);b.rotation.y=(i*.37)%.6}
      const dh=new THREE.Group();dh.position.set(cx+5.4,0,cz-1.6);r.add(dh);box(1.6,1.3,.9,std(0xc9b089),0,.65,0,dh);const roofL=box(1.7,.08,.62,red,0,1.5,-.2,dh);roofL.rotation.x=.75;const roofR=box(1.7,.08,.62,red,0,1.5,.2,dh);roofR.rotation.x=-.75;for(const [x,y] of [[-.45,.4],[.45,.4],[-.45,.95],[.45,.95]])box(.28,.28,.02,glow(0xffd28a,1.2),x,y,.46,dh);detail(box(1.6,1.7,.9,new THREE.MeshBasicMaterial({visible:false}),0,.85,0,dh),'A doll’s house','A light is on in the smallest bedroom. The dolls downstairs are all facing the stairs.');block(room,cx+5.4,cz-1.6,1.9,1.2);
      // A clockwork train that circles the rug all night.
      const rug=add(new THREE.CircleGeometry(2.3,40),new THREE.MeshStandardMaterial({color:0x6a2f3a,roughness:1}),cx,.012,cz+1.2,r);rug.rotation.x=-Math.PI/2;const track=add(new THREE.TorusGeometry(1.7,.03,6,48),MAT.brass,cx,.03,cz+1.2,r);track.rotation.x=Math.PI/2;
      const train=new THREE.Group();r.add(train);const loco=new THREE.Group();train.add(loco);box(.34,.22,.2,std(0x1f5a3a,{metalness:.3,roughness:.5}),0,.14,0,loco);cyl(.07,.07,.14,8,MAT.black,.1,.3,0,loco);for(let i=1;i<=3;i++){const car=box(.3,.18,.18,std([0x8c2a22,0x2e6fa7,0xd4a017][i-1]),-.4*i,.12,0,train);car.userData.offset=i}animated.push({kind:'train',room,train,cx,cz:cz+1.2});
      detail(box(.4,.3,.3,new THREE.MeshBasicMaterial({visible:false}),0,.15,0,loco),'A clockwork train','Nobody has wound it for years. It goes round anyway.');
      // A painted bookcase on the west wall: picture books and rhymes on the top tier, stories to grow into below.
      {const paint=std(0x37597d,{roughness:.7}),cream=std(0xe8dcc0,{roughness:.8}),caseBooks=roomBooks(room,'case'),perTier=Math.ceil(caseBooks.length/2),gap=.66,len=perTier*gap+.3,bx=cx-w/2+.36,bz=cz-2.1;
        box(.04,2.4,len,paint,cx-w/2+.17,1.2,bz,r);for(const sz of [-1,1])box(.42,2.46,.06,paint,bx,1.23,bz+sz*len/2,r);
        for(const y of [.05,.3,1.32,2.4])box(.42,y===.05?.1:.06,len,y===.05||y===2.4?paint:cream,bx,y,bz,r);
        const bookGeometry=new THREE.BoxGeometry(.56,.8,.1),z0=bz-(perTier-1)*gap/2;
        shown+=displayBooks(room,r,bx+.06,1.77,z0,gap,Math.PI/2,{list:caseBooks.slice(0,perTier),alongZ:true,geometry:bookGeometry});
        shown+=displayBooks(room,r,bx+.06,.75,z0,gap,Math.PI/2,{list:caseBooks.slice(perTier),alongZ:true,geometry:bookGeometry});
        plaque(r,'THE NURSERY BOOKCASE','picture books, rhymes and stories to grow into',cx-w/2+.2,2.95,bz,2.6,Math.PI/2,{bg:'#1b2440',ink:'#f1dfae',rule:'#c9a45c'});
        block(room,bx,bz,.42,len)}
      // The slide (see SLIDE): red steps between yellow rails, a blue platform and a yellow chute, with a cushion at the bottom.
      // Climb the steps; at the top, the slide (or anything on it) sends the reader down the chute.
      {const red=std(0xb8352a,{roughness:.6}),yellow=std(0xe9b934,{roughness:.4}),blue=std(0x2d5a96,{roughness:.6});
        const g=new THREE.Group();g.position.set(SLIDE.x,0,SLIDE.z0);g.rotation.y=Math.PI/2;r.add(g);const parts=[];
        const card={type:'curious-slide',room:room.key,title:'A painted wooden slide',author:'Up the steps, and down the slide. The cushion at the bottom has seen a great deal of use.',action:'SLIDE DOWN'};
        for(let i=0;i<SLIDE.steps;i++)parts.push(box(SLIDE.step,.06,SLIDE.half*2,red,(i+.5)*SLIDE.step,(i+1)*SLIDE.rise-.03,0,g));
        parts.push(box(SLIDE.deck,.1,SLIDE.half*2+.1,blue,SLIDE.uDeck+SLIDE.deck/2,SLIDE.top-.05,0,g));
        for(const sz of [-1,1]){const z=sz*(SLIDE.half+.05);
          const rail=box(Math.hypot(SLIDE.uDeck,SLIDE.top),.06,.06,yellow,SLIDE.uDeck/2,SLIDE.top/2+.6,z,g);rail.rotation.z=Math.atan2(SLIDE.top,SLIDE.uDeck);const stringer=box(Math.hypot(SLIDE.uDeck,SLIDE.top)+.1,.16,.04,blue,SLIDE.uDeck/2,SLIDE.top/2-.04,sz*(SLIDE.half+.02),g);stringer.rotation.z=Math.atan2(SLIDE.top,SLIDE.uDeck);
          for(const u of [.05,SLIDE.uDeck,SLIDE.uChute]){const ph=u===.05?.7:SLIDE.top+.7;box(.08,ph,.08,blue,u,ph/2,z,g)}
          box(SLIDE.deck,.06,.06,yellow,SLIDE.uDeck+SLIDE.deck/2,SLIDE.top+.65,z,g);
          const side=box(Math.hypot(SLIDE.chute,SLIDE.top),.22,.05,red,(SLIDE.uChute+SLIDE.uEnd)/2,SLIDE.top/2+.08,z,g);side.rotation.z=-Math.atan2(SLIDE.top,SLIDE.chute);parts.push(side)}
        const chute=box(Math.hypot(SLIDE.chute,SLIDE.top),.06,SLIDE.half*2,yellow,(SLIDE.uChute+SLIDE.uEnd)/2,SLIDE.top/2,0,g);chute.rotation.z=-Math.atan2(SLIDE.top,SLIDE.chute);parts.push(chute);
        box(.9,.1,1,std(0x8c2a22,{roughness:1}),SLIDE.uEnd+.45,.05,0,g);
        for(const part of parts)mark(part,card)}
      // Marmalade, the attic's ginger kitten. She pads round her haunts (the nursery bookcase, the window seat, the clockwork
      // train, the foot of the slide, her saucer of milk) and every fifth stop curls up in her basket for a while. The tin of
      // treats on the stool brings her at a run (three times in five minutes, as Clio's does), the ball of yarn rolls away
      // for her to chase, and stroked she purrs (game.js's own purr). No light; one small group.
      {const ginger=std(0xd9863a,{roughness:.9}),white=std(0xf4ede2,{roughness:.9}),pink=std(0xe8a0a8),dark=std(0x1a1a1a,{roughness:.4}),green=std(0x6fae4a,{roughness:.4});
        const bed={x:cx-6.6,z:cz+5.3},saucer={x:cx-5.7,z:cz+5.65},tin={x:cx-4.6,z:cz+6.05};
        // The basket bed, with a quilt and a cushion.
        const wicker=std(0xb08850,{roughness:.95}),bedParts=[];
        const rim=add(new THREE.CylinderGeometry(.42,.36,.24,20,1,true),wicker,bed.x,.12,bed.z,r);rim.material.side=THREE.DoubleSide;bedParts.push(rim);
        bedParts.push(add(new THREE.TorusGeometry(.42,.04,6,24),wicker,bed.x,.24,bed.z,r));bedParts[1].rotation.x=Math.PI/2;
        const cushion=add(new THREE.CylinderGeometry(.36,.36,.08,20),std(0x2d4b6e,{roughness:1}),bed.x,.06,bed.z,r);bedParts.push(cushion);
        const quilt=box(.4,.03,.3,std(0xc0392b,{roughness:1}),bed.x+.12,.12,bed.z+.1,r);quilt.rotation.y=.5;bedParts.push(quilt);
        const bedCard={type:'curious-detail',title:'Marmalade’s basket',author:'A wicker basket with a cushion and a patchwork quilt, the warmest place in the attic. Every so often the kitten curls up in it.',action:'LOOK'};
        for(const part of bedParts)mark(part,bedCard);block(room,bed.x,bed.z,.9,.9);
        // Her saucer of milk.
        add(new THREE.CylinderGeometry(.13,.09,.03,18),white,saucer.x,.015,saucer.z,r);const milk=add(new THREE.CylinderGeometry(.11,.11,.005,18),std(0xfbfbf6,{roughness:.3}),saucer.x,.033,saucer.z,r);
        mark(milk,{type:'curious-detail',title:'A saucer of milk',author:'Somebody keeps it filled. Nobody admits to it.',action:'LOOK'});
        // The tin of treats on a little painted stool.
        box(.36,.34,.36,std(0x2e6fa7,{roughness:.7}),tin.x,.17,tin.z,r);const tinBody=cyl(.07,.07,.12,16,std(0xd4a017,{roughness:.35,metalness:.4}),tin.x,.4,tin.z,r);cyl(.072,.072,.02,16,MAT.brass,tin.x,.47,tin.z,r);
        mark(tinBody,{type:'attic-treats',title:'A tin of kitten treats',author:'It rattles. Give it a shake and see who comes.',action:'SHAKE'});block(room,tin.x,tin.z,.45,.45);
        // A ball of red yarn, with a trailing end.
        const yarn=new THREE.Group();r.add(yarn);const ball=sphere(.09,std(0xc0392b,{roughness:1}),0,.09,0,yarn,12);const strand=box(.3,.01,.012,std(0xc0392b,{roughness:1}),.18,.01,.05,yarn);strand.rotation.y=.4;
        mark(ball,{type:'attic-yarn',title:'A ball of yarn',author:'Red wool, a little unravelled. Somebody has been playing with it.',action:'ROLL'});
        const YARN=[[cx-2.6,cz+3.6],[cx-1.8,cz-2.8],[cx+2.2,cz-3.2],[cx+3.6,cz+4.2],[cx-3.4,cz-.4]];yarn.position.set(YARN[0][0],0,YARN[0][1]);
        // The kitten: ginger with a white chest and paws.
        const cat=new THREE.Group();r.add(cat);
        const body=sphere(.13,ginger,0,.14,0,cat,14);body.scale.set(1,.85,1.5);const chest=sphere(.08,white,0,.14,.13,cat,10);
        const head=new THREE.Group();head.position.set(0,.25,.2);cat.add(head);const headParts=[sphere(.09,ginger,0,0,0,head,14),sphere(.045,white,0,-.03,.06,head,10)];
        for(const sx of [-1,1]){const ear=add(new THREE.ConeGeometry(.035,.07,6),ginger,sx*.05,.08,-.01,head);ear.rotation.z=-sx*.25;const inner=add(new THREE.ConeGeometry(.02,.04,6),pink,sx*.05,.075,.005,head);inner.rotation.z=-sx*.25;
          headParts.push(ear,inner,sphere(.016,green,sx*.035,.018,.075,head,8),sphere(.008,dark,sx*.035,.018,.09,head,6))}
        headParts.push(sphere(.012,pink,0,-.012,.09,head,6));
        const legs=[];for(const [lx,lz] of [[-.06,.12],[.06,.12],[-.06,-.12],[.06,-.12]])legs.push(cyl(.025,.025,.1,6,white,lx,.05,lz,cat));
        const tail=cyl(.018,.012,.28,6,ginger,0,.22,-.26,cat);tail.rotation.x=-.9;
        const awake={type:'attic-kitten',title:'Marmalade, the attic kitten',author:'A ginger kitten with white socks, who lives in the attic and knows exactly where the treats are kept.',action:'STROKE'};
        const asleep={type:'attic-kitten',title:'Marmalade is asleep',author:'Curled up in her basket, nose under her tail. Shh!',action:'LOOK'};
        const withClio={type:'attic-kitten',title:'Marmalade is asleep against Clio',author:'The attic kitten, curled up in the warm lee of the library cat. Clio is pretending not to have noticed.',action:'LOOK'};
        const catParts=[body,chest,...headParts,...legs,tail];for(const part of catParts)mark(part,awake);const setCard=card=>{for(const part of catParts)part.userData=card};
        const SPOTS=[[cx-6.8,cz-2],[cx+1.5,cz-4.4],[cx+.5,cz+4],[cx+5.4,cz+4.6],[cx+.5,cz+4],[saucer.x+.32,saucer.z]],MILK=5;
        const kitten={x:cx+.5,z:cz+4,yaw:0,goal:0,wait:2,sleep:0,since:0,head:0,treats:[],purred:false};cat.position.set(kitten.x,0,kitten.z);
        const figure=options.kitten?.('ginger',{cat,head,body,tail,legs});// residents.js draws her over these shapes, posed from where they are put
        const pose=sleeping=>{if(sleeping){body.scale.set(1.25,.62,1.25);head.position.set(.14,.12,.12);head.rotation.set(.5,0,0);tail.rotation.set(-1.5,0,.9)}else{body.scale.set(1,.85,1.5);head.position.set(0,.25,.2);head.rotation.set(0,0,0);tail.rotation.set(-.9,0,0)}for(const l of legs)l.visible=!sleeping;setCard(sleeping?asleep:awake)};
        const wake=()=>{if(kitten.sleep>0){kitten.sleep=0;pose(false);kitten.goal=0;kitten.wait=.5}};
        attic={kitten,figure,bed,saucer,tin,yarn,spots:SPOTS,yarnSpots:YARN,
          get asleep(){return kitten.sleep>0},
          stroke(){if(kitten.sleep>0){purr?.(2.5,.12);showNotice('She stretches one paw in her sleep, and purrs.',4);return}kitten.wait=Math.max(kitten.wait,3.5);purr?.(3.2,.26);showNotice('Marmalade leans into your hand and purrs like a little engine.',4)},
          shake(){[1320,1180,1320].forEach((f,i)=>setTimeout(()=>sound?.(f,.04,'square',.02),i*70));while(kitten.treats.length&&time-kitten.treats[0]>300)kitten.treats.shift();
            if(kitten.treats.length>=3){showNotice('Marmalade looks at the tin, then at you, and stays where she is. She has had enough treats for now.',5);return false}
            kitten.treats.push(time);wake();kitten.goal=-2;kitten.wait=0;showNotice('A rattle of the tin, and the patter of small paws.',4);return true},
          // Clio, come up from the Grand Hall to sleep in the attic: the kitten trots over and curls up against her.
          meet(x,z){if(kitten.sleep>0){kitten.sleep=0;pose(false)}kitten.meet={x,z};kitten.goal=-4;kitten.wait=0},
          roll(){const i=(YARN.findIndex(([x,z])=>Math.hypot(yarn.position.x-x,yarn.position.z-z)<.3)+1)%YARN.length;attic.rolling={from:yarn.position.clone(),to:new THREE.Vector3(YARN[i][0],0,YARN[i][1]),t:0};
            if(kitten.sleep<=0){kitten.goal=-3;kitten.wait=.4;showNotice('The yarn rolls away across the boards, and Marmalade is after it.',4)}else showNotice('The yarn rolls away. In her basket, one ear twitches.',4)},
          update(t,dt){
            if(attic.rolling){const k=Math.min(1,(attic.rolling.t+=dt)/1.2),e=1-(1-k)*(1-k);yarn.position.lerpVectors(attic.rolling.from,attic.rolling.to,e);ball.rotation.x+=dt*8*(1-k);if(k>=1)attic.rolling=null}
            if(kitten.sleep>0){kitten.sleep-=dt;body.scale.y=.62+.03*Math.sin(t*1.6);
              if(!kitten.purred&&Math.hypot(player.pos.x-bed.x,player.pos.z-bed.z)<1.8){kitten.purred=true;purr?.(2.5,.1)}
              if(kitten.sleep<=0){pose(false);kitten.goal=0;kitten.wait=1.5}return}
            if(kitten.wait>0){kitten.wait-=dt;tail.rotation.z=Math.sin(t*2.2)*.35;if(kitten.head>0){kitten.head-=dt;head.rotation.x=.6+Math.sin(t*12)*.05;if(kitten.head<=0)head.rotation.x=0}return}
            const target=kitten.goal===-1?bed:kitten.goal===-2?{x:tin.x-.05,z:tin.z-.5}:kitten.goal===-3?{x:yarn.position.x-.18,z:yarn.position.z-.1}:kitten.goal===-4?kitten.meet:{x:SPOTS[kitten.goal][0],z:SPOTS[kitten.goal][1]};
            const dx=target.x-kitten.x,dz=target.z-kitten.z,dist=Math.hypot(dx,dz);
            if(dist<.06){
              if(kitten.goal===-1){kitten.sleep=45;kitten.purred=false;kitten.x=bed.x;kitten.z=bed.z;cat.position.set(bed.x,.1,bed.z);pose(true);return}
              if(kitten.goal===-2){kitten.wait=4;kitten.head=4;cat.rotation.y=0;purr?.(3,.22);kitten.goal=0;return}
              if(kitten.goal===-4){kitten.sleep=40;kitten.purred=false;kitten.goal=0;cat.position.set(kitten.x,.02,kitten.z);pose(true);setCard(withClio);return}
              if(kitten.goal===-3){if(attic.rolling)return;kitten.wait=3;kitten.goal=0;// she bats it a little further
                attic.rolling={from:yarn.position.clone(),to:yarn.position.clone().add(new THREE.Vector3(Math.sin(kitten.yaw)*.35,0,Math.cos(kitten.yaw)*.35)),t:0};return}
              if(kitten.goal===MILK){kitten.head=4;cat.rotation.y=-Math.PI/2}
              kitten.since++;kitten.wait=2+((kitten.since*7)%5);kitten.goal=kitten.since%5===0?-1:(kitten.goal+1)%SPOTS.length;return}
            const step=Math.min(dist,(kitten.goal===-2||kitten.goal===-3?1.4:kitten.goal===-4?1:.45)*dt);kitten.x+=dx/dist*step;kitten.z+=dz/dist*step;kitten.yaw=Math.atan2(dx,dz);
            cat.position.set(kitten.x,Math.abs(Math.sin(t*9))*.012,kitten.z);cat.rotation.y=kitten.yaw;legs.forEach((l,i)=>{l.rotation.x=Math.sin(t*9+(i%3?Math.PI:0))*.5});tail.rotation.z=Math.sin(t*4)*.2}}}
      // Toys about the floor, each in open floor clear of the kitten's rounds, and each does something when touched: a teddy
      // bear on the window seat, a jack-in-the-box, a spinning top, a drum, ninepins and a Noah's ark. No lights.
      {const paint=c=>std(c,{roughness:.6}),red=paint(0xc0392b),yellow=paint(0xe9b934),blue=paint(0x2e6fa7),greenP=paint(0x3a8a4f),cream=paint(0xf1e6cc),wood=paint(0xb07a48),brown=std(0x8a5a32,{roughness:1}),darkB=MAT.black;
        const toy=(key,title,author,action)=>({type:'attic-toy',toy:key,title,author,action});const state={};const at=(x,z)=>[cx+x,cz+z];
        // The teddy bear, sitting on the window seat.
        {const [x,z]=at(-2.6,-5.55),g=new THREE.Group();g.position.set(x,.73,z);r.add(g);const fur=std(0xa8743f,{roughness:1}),muzzle=std(0xe0c090,{roughness:1});
          const parts=[sphere(.17,fur,0,.18,0,g,12),sphere(.12,fur,0,.42,.02,g,12),sphere(.05,muzzle,0,.4,.12,g,8),sphere(.045,fur,-.09,.52,0,g,8),sphere(.045,std(0x8a5a2a,{roughness:1}),.09,.52,0,g,8),
            sphere(.07,fur,-.17,.2,.06,g,8),sphere(.07,fur,.17,.2,.06,g,8),sphere(.08,fur,-.09,.04,.14,g,8),sphere(.08,fur,.09,.04,.14,g,8),sphere(.016,darkB,-.04,.46,.11,g,6),sphere(.016,darkB,.04,.46,.11,g,6),sphere(.018,darkB,0,.41,.17,g,6)];
          parts[0].scale.set(1,1.15,.9);const bow=box(.14,.05,.03,red,0,.32,.11,g);parts.push(bow);
          for(const part of parts)mark(part,toy('teddy','A teddy bear','Worn bald on the tummy from being hugged. One ear has been sewn back on, in a slightly different brown.','HUG'));state.teddy={g}}
        // The jack-in-the-box: wind the crank, it plays, and up he pops.
        {const [x,z]=at(4.4,-5.6),g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-.4;r.add(g);const parts=[box(.42,.42,.42,red,0,.21,0,g)];
          for(const sx of [-1,1])parts.push(box(.02,.3,.3,yellow,sx*.215,.21,0,g));const crank=new THREE.Group();crank.position.set(.24,.24,0);g.add(crank);parts.push(box(.03,.03,.14,MAT.brass,0,0,.06,crank),box(.03,.1,.03,MAT.brass,0,.05,.13,crank));
          const lid=new THREE.Group();lid.position.set(0,.42,-.21);g.add(lid);parts.push(box(.44,.03,.44,blue,0,.015,.22,lid));
          const jack=new THREE.Group();jack.position.set(0,.2,0);g.add(jack);jack.scale.set(1,.01,1);const spring=cyl(.06,.06,.36,8,MAT.brass,0,.18,0,jack);const head=sphere(.1,cream,0,.42,0,jack,12);const hat=add(new THREE.ConeGeometry(.08,.18,10),red,0,.58,0,jack);const nose=sphere(.025,red,0,.42,.1,jack,6);
          parts.push(spring,head,hat,nose);for(const part of parts)mark(part,toy('jack','A jack-in-the-box','A painted box with a brass crank. Everyone knows what is inside, and it is still a surprise.','TURN THE CRANK'));
          block(room,x,z,.6,.6);state.jack={lid,jack,crank,t:-1}}
        // The spinning top.
        {const [x,z]=at(4.4,1.2),g=new THREE.Group();g.position.set(x,0,z);r.add(g);const spin=new THREE.Group();g.add(spin);
          const cone=add(new THREE.ConeGeometry(.16,.2,16),red,0,.12,0,spin);cone.rotation.x=Math.PI;const band=cyl(.162,.162,.05,16,yellow,0,.245,0,spin);const cap=cyl(.12,.16,.04,16,blue,0,.29,0,spin);const handle=cyl(.015,.015,.14,6,wood,0,.37,0,spin);
          for(const part of [cone,band,cap,handle])mark(part,toy('top','A humming top','Tin, painted in stripes, with a plunger on top. Pumped, it spins and sings.','SPIN'));
          g.rotation.z=.35;g.position.y=.03;block(room,x,z,.4,.4);state.top={g,spin,v:0}}
        // The drum, with its sticks.
        {const [x,z]=at(-2.6,6),g=new THREE.Group();g.position.set(x,0,z);r.add(g);const parts=[cyl(.22,.22,.28,18,red,0,.16,0,g),cyl(.225,.225,.03,18,yellow,0,.03,0,g),cyl(.225,.225,.03,18,yellow,0,.29,0,g),cyl(.21,.21,.005,18,cream,0,.305,0,g)];
          for(let i=0;i<8;i++){const a=i/8*TAU,cord=box(.01,.26,.01,cream,Math.cos(a)*.222,.16,Math.sin(a)*.222,g);cord.rotation.z=(i%2?.35:-.35);parts.push(cord)}
          for(const s of [-1,1]){const stick=cyl(.012,.012,.32,6,wood,s*.05,.33,0,g);stick.rotation.z=Math.PI/2;stick.rotation.y=s*.35;parts.push(stick,sphere(.022,cream,s*.05+Math.cos(s*.35)*.16,.33,-Math.sin(s*.35)*.16,g,6))}
          for(const part of parts)mark(part,toy('drum','A toy drum','Red and gold, with its sticks laid across the top. It is not for playing after bedtime.','PLAY'));block(room,x,z,.5,.5);state.drum={g,t:-1}}
        // Ninepins and a wooden ball.
        {const [x,z]=at(6.5,-4.7),pins=[],pinParts=[];let n=0;for(let row=0;row<3;row++)for(let i=0;i<=row;i++){const p=new THREE.Group();p.position.set(x+(i-row/2)*.18,0,z-row*.16);r.add(p);
            pinParts.push(cyl(.035,.05,.22,10,cream,0,.11,0,p),sphere(.04,cream,0,.26,0,p,8),cyl(.041,.041,.02,10,n%2?red:blue,0,.2,0,p));pins.push({p,home:p.position.clone(),tip:0,dir:(n*1.7)%TAU});n++}
          // three rows of 1, 2 and 3, and three more behind (nine pins)
          for(let i=0;i<3;i++){const p=new THREE.Group();p.position.set(x+(i-1)*.18,0,z-.48);r.add(p);pinParts.push(cyl(.035,.05,.22,10,cream,0,.11,0,p),sphere(.04,cream,0,.26,0,p,8),cyl(.041,.041,.02,10,i%2?red:blue,0,.2,0,p));pins.push({p,home:p.position.clone(),tip:0,dir:(i*2.3+1)%TAU})}
          const ball=sphere(.09,greenP,x,.09,z+1.5,r,12);const card=toy('pins','Ninepins','Nine wooden skittles and a ball. Roll it and see how many go down.','BOWL');for(const part of [...pinParts,ball])mark(part,card);
          block(room,x,z-.24,.7,.7);state.pins={pins,ball,start:ball.position.clone(),t:-1}}
        // Noah's ark, with the animals two by two (one giraffe is missing her partner).
        {const [x,z]=at(-5.6,-5.65),g=new THREE.Group();g.position.set(x,0,z);r.add(g);const parts=[box(1.1,.2,.42,wood,0,.14,0,g),box(.9,.06,.36,wood,0,.05,0,g)];
          for(const sx of [-1,1]){const bow=box(.2,.2,.42,wood,sx*.58,.2,0,g);bow.rotation.z=sx*.6;parts.push(bow)}
          parts.push(box(.56,.26,.3,cream,0,.37,0,g),box(.64,.04,.36,red,0,.52,-.09,g),box(.64,.04,.36,red,0,.52,.09,g),box(.08,.12,.01,blue,.12,.36,.152,g),box(.08,.12,.01,blue,-.12,.36,.152,g));
          parts[parts.length-4].rotation.x=.5;parts[parts.length-3].rotation.x=-.5;
          const grey=paint(0x8e8e96),giraffe=paint(0xe0b050),lion=paint(0xd4923a),zebra=paint(0xeeeeee);
          const animal=(dx,dz,col,w,h,l,neck)=>{parts.push(box(l,h,w,col,dx,h/2+.04,dz,g));if(neck)parts.push(box(.03,neck,.03,col,dx+l/2-.02,h+neck/2+.04,dz,g));for(const sx of [-1,1])parts.push(box(.025,.04,.025,col,dx+sx*l*.35,.02,dz,g))};
          animal(-.42,.36,grey,.1,.1,.16);animal(-.2,.36,grey,.1,.1,.16);animal(.04,.36,giraffe,.06,.08,.12,.2);animal(.26,.36,lion,.07,.07,.13);animal(.44,.36,lion,.07,.07,.13);animal(.62,.32,zebra,.07,.07,.13);animal(.62,.44,zebra,.07,.07,.13);
          for(const part of parts)mark(part,toy('ark','Noah’s ark','The animals go in two by two: elephants, lions and zebras. One giraffe has been waiting a long time for the other.','LOOK'));
          block(room,x,z,1.4,.6);block(room,x+.1,z+.36,1.1,.3);state.ark={g}}
        attic.toys=state;attic.toyAt=key=>state[key];
        attic.play=key=>{const t=time;
          if(key==='teddy'){sound?.(90,.5,'sawtooth',.05);setTimeout(()=>sound?.(70,.4,'sawtooth',.04),180);state.teddy.hug=t;showNotice('You give him a squeeze, and somewhere inside the old growler goes “grrrr”.',4)}
          else if(key==='jack'){const j=state.jack;if(j.t>=0)return;j.t=0;[523,523,587,587,659,784,659,523].forEach((f,i)=>setTimeout(()=>sound?.(f,.16,'triangle',.05),i*170));showNotice('Round and round goes the crank, and the tune plays…',4)}
          else if(key==='top'){const tp=state.top;tp.v=34;tp.g.rotation.z=0;tp.g.position.y=0;sound?.(220,2.5,'sine',.035);showNotice('The top spins up, humming, and sways on its point until it runs down.',4)}
          else if(key==='drum'){[0,110,190,260,320,380,520].forEach((ms,i)=>setTimeout(()=>sound?.(i===6?80:120,.09,'triangle',.14),ms));state.drum.t=0;showNotice('Rat-a-tat-tat, tat-tat… BOOM.',3)}
          else if(key==='pins'){const pn=state.pins;if(pn.t>=0)return;pn.t=0;showNotice('The ball trundles down the boards…',3)}
          else if(key==='ark')showNotice('The animals go in two by two: elephants, lions and zebras. One giraffe has been waiting a long time for the other.',6)};
        attic.updateToys=(t,dt,motion)=>{
          const j=state.jack;if(j.t>=0){j.t+=dt;j.crank.rotation.x=-Math.min(j.t,1.4)*8;
            if(j.t>1.4&&!j.popped){j.popped=true;sound?.(880,.08,'square',.05);sound?.(330,.25,'triangle',.08);showNotice('POP! Up he springs, wobbling and grinning.',4)}
            const up=j.t<1.4?0:j.t<7?1:Math.max(0,1-(j.t-7)/.6),since=Math.max(0,j.t-1.4);j.lid.rotation.x=-up*1.9;j.jack.scale.y=Math.max(.01,up*(1+Math.sin(since*14)*.25*Math.exp(-since*1.6)*motion));j.jack.rotation.z=Math.sin(since*6)*.25*Math.exp(-since*.8)*motion;
            if(j.t>7.6){j.t=-1;j.popped=false;j.jack.scale.y=.01;j.lid.rotation.x=0}}
          const tp=state.top;if(tp.v>0){tp.spin.rotation.y+=tp.v*dt;tp.v=Math.max(0,tp.v-dt*4.5);const wob=Math.max(0,1-tp.v/20);tp.g.rotation.x=Math.sin(t*5)*.12*wob*motion;tp.g.rotation.z=Math.cos(t*5)*.12*wob*motion;if(tp.v===0){tp.g.rotation.set(0,0,.35);tp.g.position.y=.03}}
          const dr=state.drum;if(dr.t>=0){dr.t+=dt;dr.g.position.y=Math.abs(Math.sin(dr.t*40))*.01*motion;if(dr.t>.6){dr.t=-1;dr.g.position.y=0}}
          const pn=state.pins;if(pn.t>=0){pn.t+=dt;const k=Math.min(1,pn.t/.9);pn.ball.position.set(pn.start.x,.09,pn.start.z-k*1.95);pn.ball.rotation.x-=dt*12*(1-k);
            if(k>=1&&!pn.down){pn.down=true;for(let i=0;i<5;i++)setTimeout(()=>sound?.(300+i*90,.06,'square',.04),i*60);let fell=0;pn.pins.forEach((pin,i)=>{pin.tip=(i*7+Math.floor(t*10))%10<8?1:0;fell+=pin.tip});showNotice(fell===9?'A strike! All nine go down.':`Clatter! ${fell} of the nine go down.`,4)}
            if(pn.down)for(const pin of pn.pins)if(pin.tip){const e=Math.min(1,(pn.t-.9)/.3);pin.p.rotation.set(Math.cos(pin.dir)*e*1.45,0,Math.sin(pin.dir)*e*1.45)}
            if(pn.t>6.5){pn.t=-1;pn.down=false;pn.ball.position.copy(pn.start);for(const pin of pn.pins){pin.tip=0;pin.p.rotation.set(0,0,0)}}}
          const td=state.teddy;if(td.hug!==undefined){const since=t-td.hug;td.g.scale.setScalar(since<.5?1-.08*Math.sin(since/.5*Math.PI):1)}};}
      light(r,0xffcf8f,5.5,11,cx,3.4,cz+1);light(r,0xa9b9ff,2.5,8,cx,2.6,cz-d/2+1.5);
      return shown;
    }

    // ---------- the doors in the Grand Hall ----------
    // Each opening shows a lamplit passage through a stencil portal (from the shared door kit), so the wall
    // behind the door never shows through; the moving part is drawn after it.
    const noPortal={set(){}};
    function portal(parent,geometry,z,moving){if(!doorKit)return noPortal;const p=doorKit.makePortal(parent,geometry,z);if(moving)doorKit.drawAfterPortal(moving);return p}
    function doorGroup(room){const g=new THREE.Group();g.position.set(room.door.x,0,room.door.z);g.rotation.y=room.door.yaw;scene.add(g);return g}

    function clockDoor(room){
      const g=doorGroup(room),data={type:'curious-door',room:room.key,title:'A round brass door with a clock for a face',author:'A winding key waits in the keyhole at its centre.',action:'WIND THE KEY'};
      const surround=add(new THREE.TorusGeometry(1.58,.2,10,40),MAT.stone,0,1.72,.05,g);const ring=add(new THREE.TorusGeometry(1.42,.09,8,40),MAT.brass,0,1.72,.16,g);
      const clockOpening=new THREE.CircleGeometry(1.38,40);clockOpening.translate(0,1.72,0);
      const disc=new THREE.Group();disc.position.set(0,1.72,.12);g.add(disc);const slab=add(new THREE.CylinderGeometry(1.38,1.38,.14,40),std(0x3a2616,{roughness:.6}),0,0,0,disc);slab.rotation.x=Math.PI/2;
      const face=clock(disc,1.05,0,0,.09,0,true,'#e8d8b0');const key=box(.08,.34,.05,MAT.brass,0,0,.2,disc);
      for(const m of [slab,face.face,key])mark(m,data);
      const gears=[gear(g,.42,14,MAT.brass,-1.55,3.25,.15),gear(g,.3,11,MAT.brass,-1.12,3.62,.18),gear(g,.36,12,MAT.gold||MAT.brass,1.5,3.3,.15)];
      plaque(g,'THE HOROLOGIST','please wind before entering',0,.2,.25,1.7);
      const glowLight=light(g,0xffc27a,0,6,0,1.7,1);
      doors[room.key]={room,group:g,disc,face,gears,glowLight,state:'closed',t:0,kind:'clock',portal:portal(g,clockOpening,.03,disc)};
    }
    function lancetShape(width,height){const s=new THREE.Shape(),hw=width/2,spring=height-width*.9;s.moveTo(-hw,0);s.lineTo(-hw,spring);s.quadraticCurveTo(-hw,spring+width*.62,0,height);s.quadraticCurveTo(hw,spring+width*.62,hw,spring);s.lineTo(hw,0);s.lineTo(-hw,0);return s}
    function uvFromBounds(geometry){geometry.computeBoundingBox();const b=geometry.boundingBox,p=geometry.attributes.position,uv=geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y));uv.needsUpdate=true;return geometry}
    function glassDoor(room){
      const g=doorGroup(room),data={type:'curious-door',room:room.key,title:'A stained-glass door, green with leaves',author:'The glass is warm. Something beyond it is breathing slowly, like a garden at night.',action:'PUSH THE GLASS'};
      const stained=canvasTexture((c,w,h)=>{c.fillStyle='#0d1f16';c.fillRect(0,0,w,h);const cols=['#2f7a45','#4ea35c','#1f5c3d','#c9a441','#6fb3a3','#8fcf6a'];for(let i=0;i<70;i++){const x=Math.random()*w,y=Math.random()*h,rx=18+Math.random()*30,ry=8+Math.random()*14;c.fillStyle=cols[i%cols.length];c.beginPath();c.ellipse(x,y,rx,ry,Math.random()*Math.PI,0,TAU);c.fill()}c.strokeStyle='#15110c';c.lineWidth=5;for(let i=0;i<70;i++){c.beginPath();c.moveTo(Math.random()*w,Math.random()*h);c.lineTo(Math.random()*w,Math.random()*h);c.stroke()}c.strokeStyle='#e8d38a';c.lineWidth=3;c.beginPath();c.moveTo(w/2,h);for(let y=h;y>h*.12;y-=18)c.lineTo(w/2+Math.sin(y*.05)*18,y);c.stroke();for(let i=0;i<9;i++){const y=h*.2+i*h*.08;c.fillStyle='#c9e39a';c.beginPath();c.ellipse(w/2+(i%2?26:-26),y,22,9,i%2?.5:-.5,0,TAU);c.fill()}},256,512);
      const pivot=new THREE.Group();pivot.position.set(-1.05,0,.1);g.add(pivot);const glassPortal=portal(g,uvFromBounds(new THREE.ShapeGeometry(lancetShape(1.93,3.93),12)),.01,pivot);
      const glassMat=new THREE.MeshStandardMaterial({map:stained,emissive:0xffffff,emissiveMap:stained,emissiveIntensity:.55,roughness:.35,side:THREE.DoubleSide});
      const pane=add(uvFromBounds(new THREE.ShapeGeometry(lancetShape(1.9,3.9),12)),glassMat,1.05,0,.02,pivot);mark(pane,data);
      const frameShape=lancetShape(2.5,4.35);frameShape.holes.push(new THREE.Path(lancetShape(1.95,3.95).getPoints(24)));const frame=add(new THREE.ExtrudeGeometry(frameShape,{depth:.22,bevelEnabled:false,curveSegments:16}),std(0x1a2320,{metalness:.55,roughness:.5}),0,0,-.02,g);
      box(.08,3.2,.05,std(0x1a2320,{metalness:.5}),1.05,1.6,.06,pivot);const handle=sphere(.07,MAT.brass,1.8,1.3,.12,pivot,10);mark(handle,data);
      // Ivy climbing the iron frame.
      const ivy=std(0x24502c,{side:THREE.DoubleSide,roughness:.8});for(let i=0;i<46;i++){const t=i/45,a=t*Math.PI,x=Math.cos(a)*1.3*(t<.5?1:1)*(i%2?1:-1),y=t<.5?t*2*3.1:3.1+Math.sin((t-.5)*Math.PI)*1.1,l=add(new THREE.CircleGeometry(.13,5),ivy,(i%2?1:-1)*(1.28-Math.max(0,t-.6)*1.6)+Math.sin(i)*.08,y+Math.cos(i*2.1)*.12,.24,g);l.rotation.z=i}
      plaque(g,'THE NIGHT CONSERVATORY','',0,4.75,.1,1.9,0,{bg:'#12211a',ink:'#cfe3bd',rule:'#6f8f5a'});
      const glowLight=light(g,0x9fe3a8,2.5,6,0,1.9,.9);
      doors[room.key]={room,group:g,pivot,glassMat,glowLight,state:'closed',t:0,kind:'glass',portal:glassPortal};
    }
    function bookcaseDoor(room){
      const g=doorGroup(room),found=store.get('athenaeum-parlour-found')==='1',caseData={type:'curious-detail',title:'A tall bookcase beside the hearth',author:'One black volume on the middle shelf sits a finger’s width proud of the others.',action:'LOOK CLOSER'};
      const swing=new THREE.Group();swing.position.set(-1.75,0,0);g.add(swing);
      const parts=[box(3.5,4.3,.62,MAT.darkWood,1.75,2.15,.2,swing)];parts[0].material=MAT.darkWood;
      for(const y of [.35,1.2,2.05,2.9,3.75])box(3.3,.08,.5,MAT.wood2,1.75,y,.34,swing);
      const spines=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,.66,.4),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),75),dummy=new THREE.Object3D(),palette=[0x3a1a1a,0x1f2e2a,0x40301c,0x28233a,0x4a2323,0x2b2b2b];let n=0;
      for(let row=0;row<5;row++)for(let slot=0;slot<16;slot++){if(row===2&&slot===8)continue;if(n>=75)break;const h=.52+((row*7+slot*3)%5)*.035;dummy.position.set(.28+slot*.2,[.35,1.2,2.05,2.9,3.75][row]+.04+h/2,.38);dummy.scale.set(1,h/.66,1);dummy.rotation.set(0,0,((slot*5+row)%4===0)?.07:0);dummy.updateMatrix();spines.setMatrixAt(n,dummy.matrix);spines.setColorAt(n,new THREE.Color(palette[(row*3+slot)%palette.length]));n++}
      spines.count=n;swing.add(spines);for(const p of parts)mark(p,caseData);
      const lever=box(.18,.64,.42,std(0x0c0c0c,{roughness:.5}),.28+8*.2,2.05+.04+.32,.52,swing);mark(lever,{type:'curious-door',room:room.key,title:found?'The black volume (the Parlour)':'A black volume with no title',author:found?'Tilt it and the bookcase will swing aside.':'Its spine is cold to the touch, colder than the room.',action:'TILT THE VOLUME'});
      const passage=add(new THREE.PlaneGeometry(3.3,4.1),new THREE.MeshBasicMaterial({visible:false}),0,2.05,.03,g);const caseOpening=new THREE.PlaneGeometry(3.3,4.1);caseOpening.translate(0,2.05,0);const passageData={type:'curious-door',room:room.key,title:'A narrow passage behind the shelves',author:'Firelight moves at the far end, and a chair creaks.',action:'ENTER'};mark(passage,passageData);
      // A cold draught: pale motes creep out along the floor at the bookcase's foot.
      const motes=new THREE.BufferGeometry(),pos=new Float32Array(40*3);for(let i=0;i<40;i++)pos.set([(Math.random()-.5)*3.2,Math.random()*.5,.5+Math.random()*1.4],i*3);motes.setAttribute('position',new THREE.BufferAttribute(pos,3));const draught=new THREE.Points(motes,new THREE.PointsMaterial({color:0xc9d6e6,size:.05,transparent:true,opacity:.45,depthWrite:false}));g.add(draught);
      const glowLight=light(g,0xff9a4a,0,5,0,1.6,-.6);
      doors[room.key]={room,group:g,swing,lever,draught,glowLight,caseData,state:'closed',t:0,kind:'bookcase',hinted:false,portal:portal(g,caseOpening,.02,swing)};
    }
    function nurseryDoor(room){
      const g=doorGroup(room),data={type:'curious-door',room:room.key,title:'A small blue door, painted with stars',author:'It is only just tall enough for a grown-up. There is a brass knocker shaped like a hare.',action:'KNOCK'};
      const painted=canvasTexture((c,w,h)=>{c.fillStyle='#2c4a7a';c.fillRect(0,0,w,h);c.strokeStyle='#223a61';c.lineWidth=6;c.strokeRect(22,40,w-44,h*.34);c.strokeRect(22,h*.5,w-44,h*.44);c.fillStyle='#f2d98a';for(let i=0;i<16;i++){const x=20+Math.random()*(w-40),y=20+Math.random()*(h-40),s=4+Math.random()*7;c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,rr=k%2?s*.45:s;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}c.beginPath();c.arc(w*.7,h*.18,18,0,TAU);c.fill();c.fillStyle='#2c4a7a';c.beginPath();c.arc(w*.66,h*.16,16,0,TAU);c.fill()},256,512);
      const frame=canvasTexture((c,w,h)=>{c.fillStyle='#e7dcc4';c.fillRect(0,0,w,h);c.strokeStyle='#5a4a3a';c.fillStyle='#5a4a3a';c.font='14px Georgia';const marks=[['Wendy',.62],['John',.55],['Michael',.44],['Alice',.66]];for(const [name,f] of marks){const y=h*(1-f);c.fillRect(8,y,w*.55,2);c.save();c.translate(w*.62,y+4);c.fillText(name,0,0);c.restore()}},128,512);
      const arch=new THREE.Shape();arch.moveTo(-.68,0);arch.lineTo(-.68,2.05);arch.absarc(0,2.05,.68,Math.PI,0,true);arch.lineTo(.68,0);arch.lineTo(-.68,0);
      const hinge=new THREE.Group();hinge.position.set(-.68,0,.08);g.add(hinge);const leaf=add(uvFromBounds(new THREE.ShapeGeometry(arch,16)),new THREE.MeshStandardMaterial({map:painted,roughness:.7,side:THREE.DoubleSide}),.68,0,0,hinge);mark(leaf,data);
      const porthole=add(new THREE.CircleGeometry(.2,20),glow(0xffd08a,1.6),.68,1.95,.02,hinge);add(new THREE.TorusGeometry(.21,.035,6,20),MAT.brass,.68,1.95,.03,hinge);const knocker=add(new THREE.TorusGeometry(.1,.025,6,16),MAT.brass,.68,1.35,.05,hinge);mark(knocker,data);sphere(.05,MAT.brass,1.2,1.1,.06,hinge,8);
      const nurseryOpening=uvFromBounds(new THREE.ShapeGeometry(arch,16));
      for(const x of [-.82,.82]){const post=box(.2,2.2,.18,new THREE.MeshStandardMaterial({map:frame,roughness:.9}),x,1.1,.1,g);if(x<0)detail(post,'Pencil marks on the door frame','Heights of children, dated across a century: Wendy, John, Michael — and, near the top, Alice.','READ')}
      add(new THREE.TorusGeometry(.8,.1,8,24,Math.PI),std(0xe7dcc4),0,2.05,.1,g);
      // A ball and a tin soldier left outside, as if someone was called in to bed.
      sphere(.16,std(0xc0392b,{roughness:.5}),1.1,.16,.8,g,14);const soldier=new THREE.Group();soldier.position.set(-1.1,0,.6);g.add(soldier);box(.1,.28,.08,std(0xa31d1d),0,.3,0,soldier);box(.08,.16,.07,std(0x1d2a4a),0,.08,0,soldier);cyl(.05,.05,.14,8,MAT.black,0,.52,0,soldier);
      plaque(g,'NURSERY','knock first',0,3.15,.12,1.2,0,{bg:'#1b2440',ink:'#f1dfae',rule:'#c9a45c'});
      const glowLight=light(g,0xffd08a,0,5,0,1.5,.7);
      doors[room.key]={room,group:g,hinge,glowLight,state:'closed',t:0,kind:'nursery',portal:portal(g,nurseryOpening,.03,hinge)};
    }

    // ---------- lifecycle ----------
    function build(room){if(room.built)return;room.built=true;room.root=new THREE.Group();room.root.name='curious-'+room.key;({horologist:buildHorologist,conservatory:buildConservatory,parlour:buildParlour,attic:buildAttic})[room.key](room);scene.add(room.root);room.active=true;room.lastNeeded=time;
      if(furnish&&room.key!=='attic'){room.clocks={at:null,rush:1,eclipse:0};room.fire={level:1};furnish('curious-'+room.key)({root:room.root,room,own:o=>o,mark,block:(x,z,a,b)=>block(room,x,z,a,b),player,...room.shell,sheets:room.sheets,clocks:room.clocks,fire:room.fire,bookMaterial,findBook:id=>books.find(b=>b.id===id)})}}
    function activate(room){build(room);if(!room.active){scene.add(room.root);room.active=true}room.lastNeeded=time}
    function unload(room){if(!room.active)return;room.root.removeFromParent();room.active=false}
    function zoneAt(x,z){for(const room of Object.values(rooms))if(x>room.cx-room.w/2&&x<room.cx+room.w/2&&z>room.cz-room.d/2&&z<room.cz+room.d/2)return room;return null}
    function contains(x,z){return !!zoneAt(x,z)}
    function floorAt(x,z){return contains(x,z)?slideHeight(x,z)??0:null}
    function allowed(x,z){const room=zoneAt(x,z);if(!room)return false;const radius=player.radius||.42;if(x-radius<room.cx-room.w/2+.4||x+radius>room.cx+room.w/2-.4||z-radius<room.cz-room.d/2+.4||z+radius>room.cz+room.d/2-.4)return false;
      // On the attic's slide a change of floor is one step at a time: no climbing on from the side, no stepping off the top.
      if(room.key==='attic'){const here=slideHeight(player.pos.x,player.pos.z)??0,there=slideHeight(x,z)??0;if(Math.abs(there-here)>.45)return false;if(there>0)return true}
      return !blockers.some(b=>b.room===room.key&&x+radius>b.minX&&x-radius<b.maxX&&z+radius>b.minZ&&z-radius<b.maxZ)}

    const ARRIVALS={horologist:'A hundred clocks disagree about the hour. The orrery turns; one tiny moon is labelled “the Library”.',conservatory:'Warm, wet air and moonlight through the glass. Fireflies drift between the palms.',parlour:'The bookcase swings shut behind you. A fire is lit, two chairs are drawn up, and the dust sheets have not moved. Probably.',attic:'“Come in — but mind your head.” Nobody is there. The clockwork train is already going round.'};
    function enter(room){activate(room);move(room.cx,room.cz+room.d/2-1.8,0);showNotice(ARRIVALS[room.key],8);analytics?.track('Room Explored',{room:'curious-'+room.key});if(!store.get('athenaeum-curious-'+room.key)){store.set('athenaeum-curious-'+room.key,'1')}}
    // The parlour's bookcase swings inward, into the passage, so it never swings at the reader; while it stands open,
    // any part of it is also a way in (as the passage behind it is), so a reader need not aim between its shelves.
    function bookcaseWayIn(door,open){const data=door.caseData;if(!data)return;if(open){door.caseClosed||(door.caseClosed={...data});Object.assign(data,{type:'curious-door',room:door.room.key,title:'A narrow passage behind the shelves',author:'Firelight moves at the far end, and a chair creaks.',action:'ENTER'})}else if(door.caseClosed){for(const k of Object.keys(data))delete data[k];Object.assign(data,door.caseClosed)}}
    function openDoor(door){
      if(door.state!=='closed')return;door.state='opening';door.t=0;activate(door.room);
      if(door.kind==='clock'){sound?.(1900,.05,'square',.03);for(let i=1;i<9;i++)setTimeout(()=>sound?.(1500+i*90,.05,'square',.025),i*110);showNotice('You wind the key. The hands race to midnight, the gears catch, and the whole door rolls aside.',4)}
      else if(door.kind==='glass'){playSample?.('doorOpen',.7,1.1);showNotice('The glass door swings inward on a breath of warm, green air.',4)}
      else if(door.kind==='bookcase'){playSample?.('secretDoor',.9,.9);store.set('athenaeum-parlour-found','1');door.lever.userData.title='The black volume (the Parlour)';showNotice('The volume tilts with a click. Somewhere a counterweight drops, and the whole bookcase swings away from the wall.',5)}
      else if(door.kind==='nursery'){for(let i=0;i<3;i++)setTimeout(()=>sound?.(150,.12,'triangle',.14),i*260);showNotice('Knock, knock, knock. A pause — then, from very close, a small voice: “Come in!”',4)}
    }

    function interact(object){
      const data=object?.userData;if(!data)return false;
      if(data.type==='curious-door'){const door=doors[data.room];if(door.kind==='bookcase'&&door.state==='open'){enter(door.room);return true}openDoor(door);return true}
      if(data.type==='curious-exit'){const room=rooms[data.room],door=doors[room.key],back=1.9;move(room.door.x+Math.sin(room.door.yaw)*back,room.door.z+Math.cos(room.door.yaw)*back,room.door.yaw+Math.PI);playSample?.('doorOpen',.8,1);showNotice('The Grand Hall again, and its familiar lamplight.',4);door.state='closing';door.t=0;return true}
      if(data.type==='curious-slide'){slideDown();return true}
      if(data.type==='attic-kitten'){attic?.stroke();return true}
      if(data.type==='attic-treats'){attic?.shake();return true}
      if(data.type==='attic-yarn'){attic?.roll();return true}
      if(data.type==='attic-toy'){attic?.play(data.toy);return true}
      if(data.type==='curious-detail'){showNotice(data.author,7);sound?.(300,.12,'triangle',.035);if(data.title==='A dappled rocking horse'){const horse=animated.find(a=>a.kind==='rock');if(horse)horse.kick=time}return true}
      return false;
    }

    // A ride down the attic's chute: from the platform to the cushion in a little over a second.
    function slideDown(){if(slideRide)return true;
      if((slideHeight(player.pos.x,player.pos.z)??0)<SLIDE.top-.05){showNotice('Up the steps first: the slide only goes one way.',4);return false}
      slideRide={t:0};[784,659,523].forEach((f,i)=>setTimeout(()=>sound?.(f,.18,'triangle',.05),i*120));return true}
    const flyPosition=new THREE.Vector3();
    function update(t,dt,reduced=isReducedMotion()){
      time=t;const motion=reduced?0:1;
      if(slideRide){slideRide.t+=dt;const k=Math.min(1,slideRide.t/1.2),u=SLIDE.uChute-.05+(SLIDE.uEnd+.6-SLIDE.uChute)*k*k;player.pos.x=SLIDE.x;player.pos.z=SLIDE.z0-u;if(k>=1)slideRide=null}
      // Keep rooms warm near their doors; free them when the reader has been away a while.
      for(const room of Object.values(rooms)){const near=Math.hypot(player.pos.x-room.door.x,player.pos.z-room.door.z)<PRELOAD_DISTANCE,inside=zoneAt(player.pos.x,player.pos.z)===room;/* Built as the reader approaches rather than when the door opens, so its shaders are compiled in the background before it is seen. */if(inside||near&&(room.active||window.libraryMayBuild?.()!==false)){activate(room)}else if(room.active&&t-room.lastNeeded>KEEP_WARM_SECONDS)unload(room)}
      // Door mechanisms.
      for(const door of Object.values(doors)){
        const nearDoor=Math.hypot(player.pos.x-door.room.door.x,player.pos.z-door.room.door.z)<14;if(!nearDoor&&door.state==='closed')continue;
        if(door.kind==='clock'){const fast=door.state==='opening'?9:.25;door.gears.forEach((g,i)=>g.rotation.z+=dt*fast*(i%2?-1.4:1)*motion);door.face.minute.rotation.z-=dt*(door.state==='opening'?14:.1);door.face.hour.rotation.z-=dt*(door.state==='opening'?1.2:.008)}
        if(door.kind==='bookcase'&&!reduced){const p=door.draught.geometry.attributes.position;for(let i=0;i<p.count;i++){let z=p.getZ(i)+dt*.18;if(z>2.2)z=.45;p.setZ(i,z);p.setY(i,.05+Math.abs(Math.sin(t*.7+i))*.4)}p.needsUpdate=true;if(!door.hinted&&Math.hypot(player.pos.x-door.room.door.x,player.pos.z-door.room.door.z)<4.5){door.hinted=true;if(store.get('athenaeum-parlour-found')!=='1')showNotice('A cold draught stirs the dust along the foot of the bookcase beside the hearth.',6)}}
        door.portal.set(door.state!=='closed');
        if(door.kind==='glass')door.glassMat.emissiveIntensity=.5+Math.sin(t*1.3)*.08+(door.state==='opening'?.6:0);
        if(door.state==='opening'){door.t+=dt;const k=Math.min(1,door.t/1.3),e=k*k*(3-2*k);door.glowLight.intensity=e*6;
          if(door.kind==='clock'){door.disc.position.x=e*2.9;door.disc.rotation.z=-e*2.1}
          else if(door.kind==='glass')door.pivot.rotation.y=-e*1.35;
          else if(door.kind==='bookcase')door.swing.rotation.y=e*1.15;
          else if(door.kind==='nursery')door.hinge.rotation.y=-e*1.5*Math.min(1,Math.max(0,(door.t-.8)/.5));
          if(door.kind==='nursery'?door.t>2.1:door.t>1.5){if(door.kind==='bookcase'){door.state='open';bookcaseWayIn(door,true);showNotice('Behind the bookcase: a narrow passage, and firelight.',5)}else{door.state='open';enter(door.room)}}
        }else if(door.state==='closing'){door.t+=dt;const k=Math.max(0,1-door.t/1.2),e=k*k*(3-2*k);door.glowLight.intensity=e*6;if(door.kind==='clock'){door.disc.position.x=e*2.9;door.disc.rotation.z=-e*2.1}else if(door.kind==='glass')door.pivot.rotation.y=-e*1.35;else if(door.kind==='bookcase')door.swing.rotation.y=e*1.15;else if(door.kind==='nursery')door.hinge.rotation.y=-e*1.5;if(k===0){door.state='closed';if(door.kind==='bookcase')bookcaseWayIn(door,false)}}
        else if(door.state==='open'&&door.kind!=='bookcase'){door.state='closing';door.t=0}
      }
      // Room life, only for the room the reader is standing in.
      const room=zoneAt(player.pos.x,player.pos.z);if(!room||!room.active)return;room.lastNeeded=t;
      for(const a of animated){if(a.room!==room)continue;
        if(a.kind==='clock'){const hour=room.clocks?.at;a.turn=(a.turn??t*a.speed)+dt*a.speed*(room.clocks?.rush??1);if(hour!=null){a.hands.minute.rotation.z=-(hour%1)*TAU;a.hands.hour.rotation.z=-hour/12*TAU}else{a.hands.minute.rotation.z=-(a.turn*.35+a.phase);a.hands.hour.rotation.z=-(a.turn*.03+a.phase*.3)}}
        else if(a.kind==='pendulum')a.object.rotation.z=Math.sin(t*Math.PI)*.18*(motion||.3);
        else if(a.kind==='orrery'){a.planets.forEach(p=>p.arm.rotation.y+=dt*p.speed*.35);const e=room.clocks?.eclipse||0;a.sun.emissiveIntensity=2.2*(1-.97*e);for(const [l,full] of a.lamps)l.intensity=full*(1-.72*e)}
        else if(a.kind==='spin')a.object.rotation.z+=dt*a.speed*motion;
        else if(a.kind==='sway')a.object.rotation.z=a.base+Math.sin(t*.6+a.phase)*.05*motion;
        else if(a.kind==='water'){a.water.material.emissiveIntensity=.55+Math.sin(t*2)*.08;a.jet.scale.y=1+Math.sin(t*6)*.08*motion}
        else if(a.kind==='fireflies'){const p=a.points.geometry.attributes.position;a.seeds.forEach(([u,v,s],i)=>{p.setXYZ(i,room.cx+Math.sin(t*.13*s+u)*8.2,1.1+Math.sin(t*.4*s+v)*.9+s*.7,room.cz+Math.cos(t*.11*s+v)*6.2)});p.needsUpdate=true;a.points.material.opacity=.55+Math.sin(t*3)*.3}
        else if(a.kind==='fire'){const level=room.fire?.level??1;a.flames.forEach((f,i)=>{const flicker=1+Math.sin(t*9+i*1.7)*.12*(motion||.3);f.scale.set(1/flicker,flicker*level,1/flicker)});a.light.intensity=(8.5+Math.sin(t*7.3)*.9+Math.sin(t*13.1)*.5)*level}
        else if(a.kind==='candles'){a.candles.forEach((c,i)=>{c.scale.y=1+Math.sin(t*8+i*2)*.15*(motion||.3);c.visible=!(Math.sin(t*.37+i*2.1)>.995)})}
        else if(a.kind==='rock'){const since=a.kick!==undefined?t-a.kick:99;a.object.rotation.x=(since<6?Math.sin(since*3.2)*.16*Math.exp(-since*.45):Math.sin(t*.8)*.012)*(motion||.2)}
        else if(a.kind==='train'){const base=t*.45*(motion||.25);a.train.children.forEach((car,i)=>{const ang=base-i*.25;car.position.set(a.cx+Math.cos(ang)*1.7,car.position.y,a.cz+Math.sin(ang)*1.7);car.rotation.y=-ang})}
      }
      if(room.key==='attic'){attic?.update(t,dt);attic?.figure?.tick(t,dt);attic?.updateToys?.(t,dt,motion||.3)}
      if(room.key==='horologist'&&Math.floor(t*2)!==Math.floor((t-dt)*2))sound?.(Math.floor(t*2)%2?2800:2300,.025,'square',.006);
    }

    clockDoor(rooms.horologist);glassDoor(rooms.conservatory);bookcaseDoor(rooms.parlour);nurseryDoor(rooms.attic);
    return {contains,floorAt,allowed,interact,update,zoneAt,rooms,doors,activate,slide:SLIDE,slideHeight,get attic(){return attic},enter:key=>rooms[key]&&enter(rooms[key])};
  };
})();
