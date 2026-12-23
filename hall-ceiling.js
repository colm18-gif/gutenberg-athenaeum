// The Grand Hall's ceiling (11 December 2026, the owner's wish): a coffered ceiling of walnut ribs and gilt rosettes, and
// in its middle, between the four central beams, the night sky over Waterford as it is now. The bright stars and their
// figures are computed for the real time from their catalogue positions (J2000; precession since is under half a
// degree), as if the roof were off and the night clear; the faint dust and the Milky Way are drawn by the library. A few
// coffers over the hall's doors carry that door's sign instead of a rosette, with a card that says where it leads. No
// lights: the sky is self-lit, the coffers take the hall's own lamps with a little glow of their own.
(function(){
  'use strict';
  const LAT=52.26,LON=-7.11,PLACE='Waterford';
  const Y=9.4;
  // Columns and rows of coffers: fifteen across the hall, rows of 2.25 m between the beams (which stand every 9 m).
  const COLS=15,X0=-19,CW=38/COLS,ROW=2.25,Z_FIRST=-29.25,Z_LAST=29.25;
  // The sky: the middle five columns, from beam to beam (z -18 to 18).
  const SKY={x:CW*2.5,z:18};
  // Over the head of the roof stair the coffers stop, so its ribs never crowd a reader climbing it.
  const clearOfStair=(x,z)=>!(x>11.2&&z>26.5);
  // The stars: [name, [[RA hours, Dec degrees, magnitude], ...], [[i,j], ...] lines]. A figure of one star is named for it.
  const FIGURES=[
    ['Orion',[[5.919,7.407,.5],[5.242,-8.202,.1],[5.419,6.350,1.6],[5.533,-.299,2.2],[5.604,-1.202,1.7],[5.679,-1.943,1.8],[5.796,-9.670,2.1],[5.585,9.934,3.4]],
      [[7,0],[7,2],[0,2],[0,5],[2,3],[3,4],[4,5],[5,6],[3,1]]],
    ['The Plough',[[11.062,61.751,1.8],[11.031,56.383,2.4],[11.897,53.695,2.4],[12.257,57.033,3.3],[12.900,55.960,1.8],[13.399,54.925,2.2],[13.792,49.313,1.9]],
      [[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]],
    ['Cassiopeia',[[.153,59.150,2.3],[.675,56.537,2.2],[.945,60.717,2.2],[1.430,60.235,2.7],[1.907,63.670,3.4]],[[0,1],[1,2],[2,3],[3,4]]],
    ['Perseus',[[3.405,49.861,1.8],[3.136,40.956,2.1],[3.715,47.788,3.0],[3.080,53.506,2.9],[3.964,40.010,2.9],[3.902,31.884,2.9]],[[3,0],[0,2],[2,4],[4,5],[0,1]]],
    ['Andromeda',[[.140,29.091,2.1],[.656,30.861,3.3],[1.162,35.621,2.1],[2.065,42.330,2.1]],[[0,1],[1,2],[2,3]]],
    ['The Square of Pegasus',[[23.079,15.205,2.5],[23.063,28.083,2.4],[.221,15.184,2.8],[.140,29.091,2.1]],[[0,1],[1,3],[3,2],[2,0]]],
    ['Auriga',[[5.278,45.998,.1],[5.992,44.948,1.9],[5.995,37.213,2.6],[5.438,28.608,1.7],[4.950,33.166,2.7],[5.033,43.823,3.0]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]],
    ['Taurus',[[4.599,16.509,.9],[4.330,15.628,3.7],[4.383,17.542,3.8],[4.477,19.180,3.5],[4.478,15.871,3.4],[5.627,21.143,3.0],[5.438,28.608,1.7]],[[1,4],[4,0],[0,5],[1,2],[2,3],[3,6]]],
    ['The Pleiades',[[3.791,24.105,2.9],[3.819,24.053,3.6],[3.748,24.113,3.7],[3.764,24.368,3.9],[3.772,23.948,4.2],[3.753,24.467,4.3]],[]],
    ['Gemini',[[7.577,31.888,1.6],[7.755,28.026,1.1],[6.629,16.399,1.9],[6.732,25.131,3.0],[6.383,22.514,2.9],[7.335,21.982,3.5]],[[0,3],[3,4],[1,5],[5,2],[0,1]]],
    ['Leo',[[10.140,11.967,1.4],[10.122,16.763,3.5],[10.333,19.842,2.0],[10.278,23.417,3.4],[9.880,26.007,3.9],[9.764,23.774,3.0],[11.235,20.524,2.6],[11.237,15.430,3.3],[11.818,14.572,2.1]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,8],[8,7],[7,0]]],
    ['Cygnus',[[20.690,45.280,1.3],[20.370,40.257,2.2],[20.770,33.970,2.5],[19.750,45.131,2.9],[19.512,27.960,3.1]],[[0,1],[1,4],[3,1],[1,2]]],
    ['The Little Bear',[[2.530,89.264,2.0],[14.845,74.156,2.1],[15.346,71.834,3.0],[17.537,86.586,4.4],[16.766,82.037,4.2],[15.734,77.795,4.3],[16.292,75.755,5.0]],
      [[0,3],[3,4],[4,5],[5,1],[1,2],[2,6],[6,5]]],
    ['Vega',[[18.616,38.784,0]],[]],['Altair',[[19.846,8.868,.8]],[]],['Arcturus',[[14.261,19.182,0]],[]],
    ['Sirius',[[6.752,-16.716,-1.5]],[]],['Procyon',[[7.655,5.225,.4]],[]]
  ];
  const rad=Math.PI/180;
  // Local sidereal time in degrees, from the Julian date.
  function siderealDeg(date,lon=LON){const jd=date.getTime()/86400000+2440587.5;return ((280.46061837+360.98564736629*(jd-2451545)+lon)%360+360)%360}
  // Altitude and azimuth (from north, through east) of a star, in degrees.
  function altAz(raHours,dec,date,lat=LAT,lon=LON){
    const H=(siderealDeg(date,lon)-raHours*15)*rad,d=dec*rad,p=lat*rad;
    const alt=Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H));
    const az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(p)-Math.cos(d)*Math.cos(H)*Math.sin(p));
    return {alt:alt/rad,az:((az/rad)%360+360)%360};
  }
  // Onto the ceiling, as seen looking up: the zenith in the middle, north towards the hall's north wall (-z), east to
  // the right of a reader facing north (+x); the distance from the middle grows evenly with the angle from the zenith.
  const R=20;
  function onCeiling(alt,az){const r=(90-alt)/90*R;return {x:Math.sin(az*rad)*r,z:-Math.cos(az*rad)*r}}
  const inSky=(p,margin=0)=>Math.abs(p.x)<SKY.x-margin&&Math.abs(p.z)<SKY.z-margin;
  // The hall's doors and what stands over them: [door key in exploration.js, x, z, emblem, title, where it leads].
  const SIGNS=[
    ['irish-room',-8.3,29.6,'harp','The harp','The green door below, gilded IRELAND & SCOTLAND, is the Irish Room.'],
    ['boathouse',-4.5,29.6,'ship','The ship','The planked door below is the Boathouse. Mind the tide.'],
    ['periodicals-room',0,29.6,'book','The open book','The middle door below is the Periodicals Room. The evening papers are in.'],
    ['international-wing',8.6,29.6,'sunflower','The sunflower','The door below, by the sunflowers, is the International Wing, and straight across its lobby the Ukrainian Reading Room.'],
    ['austen-room',-17.8,12.9,'quill','The quill','The door below in the west wall is the Austen Room.'],
    ['within-room',-17.8,7.3,'key','The key','The card catalogue below. Pull more than one drawer.'],
    ['daily-room',-17.8,-14.5,'moon','The moon','The door below at the north end of the west wall is a different room every day.'],
    ['map-room',-17.8,-8.2,'map','The map','The folded map on the wall below opens on the Map Room, a great hall of maps at their real size.'],
    ['clio',-17.8,-20.2,'cat','The cat','Below is Clio’s corner: her basket, her milk, her scratching post and her tin of treats. She is a princess.'],
    ['nights-courtyard',-11.5,-14,'lamp','The lamp','Below, by the fire, a carpet lies rolled and tied. Untie it.'],
    ['mountain',-7.78,-28.3,'mountain','The mountain','The painting below, on the north wall, is of a mountain by moonlight. Look closely.'],
    ['antipodes',0,-19.6,'globe','The globe','Below the stars stands the great globe. Turn it.'],
    ['long-corridor',17.8,-24.25,'compass','The compass','The door below in the east wall is the Long Corridor: the new rooms, the islands and the old libraries.']
  ];
  const nearestCell=(x,z)=>{const i=Math.max(0,Math.min(COLS-1,Math.floor((x-X0)/CW))),j=Math.max(0,Math.min(Math.round((Z_LAST-Z_FIRST)/ROW)-1,Math.round((z-Z_FIRST)/ROW-.5)));return {i,j,x:X0+CW*(i+.5),z:Z_FIRST+ROW*(j+.5)}};

  window.createHallCeiling=function({THREE,scene,interactables,canvasTexture,showNotice,now=()=>new Date(),random=Math.random}){
    const parts=[],mark=o=>{o.userData.hallCeiling=true;return o};
    const add=o=>{mark(o);scene.add(o);parts.push(o);return o};
    const m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),one=new THREE.Vector3(1,1,1),p=new THREE.Vector3();
    // Coffer cells: every row between the first and last ribs, every column, less the sky and the stair head.
    const cells=[];for(let i=0;i<COLS;i++)for(let z=Z_FIRST+ROW/2;z<Z_LAST;z+=ROW){const x=X0+CW*(i+.5);if(Math.abs(x)<SKY.x&&Math.abs(z)<SKY.z)continue;if(!clearOfStair(x,z))continue;cells.push({x,z})}
    const signCells=new Map();for(const s of SIGNS){const c=nearestCell(s[1],s[2]);const cell=cells.find(k=>Math.abs(k.x-c.x)<.01&&Math.abs(k.z-c.z)<.01);if(cell&&!cell.sign){cell.sign=s;signCells.set(s[0],cell)}}
    // Ribs: walnut, with a gilt bead where they meet the panels.
    const rib=new THREE.MeshStandardMaterial({color:0x46352a,roughness:.6,emissive:0x120d09});
    const ribAlongZ=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,.3,ROW),rib,(COLS+1)*Math.ceil((Z_LAST-Z_FIRST)/ROW)),ribAlongX=new THREE.InstancedMesh(new THREE.BoxGeometry(CW,.3,.18),rib,COLS*(Math.round((Z_LAST-Z_FIRST)/ROW)+1));
    let a=0,b=0;const has=new Set(cells.map(k=>`${Math.round(k.x*100)},${Math.round(k.z*100)}`)),cellAt=(x,z)=>has.has(`${Math.round(x*100)},${Math.round(z*100)}`);
    // A rib wherever a coffer lies on either side of it.
    for(let k=0;k<=COLS;k++){const x=X0+CW*k;for(let z=Z_FIRST+ROW/2;z<Z_LAST;z+=ROW)if(cellAt(x-CW/2,z)||cellAt(x+CW/2,z)){m.makeTranslation(x,Y-.15,z);ribAlongZ.setMatrixAt(a++,m)}}
    for(let z=Z_FIRST;z<=Z_LAST+.01;z+=ROW)for(let i=0;i<COLS;i++){const x=X0+CW*(i+.5);if(cellAt(x,z-ROW/2)||cellAt(x,z+ROW/2)){m.makeTranslation(x,Y-.15,z);ribAlongX.setMatrixAt(b++,m)}}
    ribAlongZ.count=a;ribAlongX.count=b;for(const r of [ribAlongZ,ribAlongX]){r.instanceMatrix.needsUpdate=true;r.computeBoundingSphere();add(r)}
    const gilt=new THREE.MeshStandardMaterial({color:0xc9a04a,metalness:.75,roughness:.35,emissive:0x2e2008});
    for(const [w,d,x,z] of [[SKY.x*2+.44,.3,0,-SKY.z],[SKY.x*2+.44,.3,0,SKY.z],[.3,SKY.z*2,-SKY.x,0],[.3,SKY.z*2,SKY.x,0]]){const f=new THREE.Mesh(new THREE.BoxGeometry(w,.36,d),gilt);f.position.set(x,Y-.18,z);add(f)}
    // The rosettes are old, dull gilt on deep blue (23 December 2026): bright, a hundred of them drowned the sky and the signs.
    // The panels: a rosette on a dark ground in each, drawn once and instanced; a little glow of their own so they
    // read from the floor, and the hall's lamps on top.
    const panelTex=canvasTexture((c,W,H)=>{c.fillStyle='#1b2739';c.fillRect(0,0,W,H);c.strokeStyle='#4a4334';c.lineWidth=W*.035;c.strokeRect(W*.08,H*.08,W*.84,H*.84);c.lineWidth=W*.01;c.strokeRect(W*.15,H*.15,W*.7,H*.7);
      c.translate(W/2,H/2);c.fillStyle='#6d6248';for(let k=0;k<8;k++){c.save();c.rotate(k*Math.PI/4);c.beginPath();c.ellipse(0,-W*.13,W*.045,W*.12,0,0,7);c.fill();c.restore()}
      c.fillStyle='#8c7a50';c.beginPath();c.arc(0,0,W*.06,0,7);c.fill();c.strokeStyle='#6d6248';c.lineWidth=W*.012;c.beginPath();c.arc(0,0,W*.26,0,7);c.stroke()},256,256);
    const panelMat=new THREE.MeshStandardMaterial({map:panelTex,emissiveMap:panelTex,emissive:0x363636,roughness:.8});
    const plain=cells.filter(k=>!k.sign),panels=new THREE.InstancedMesh(new THREE.PlaneGeometry(CW-.18,ROW-.18),panelMat,plain.length);
    plain.forEach((k,i)=>{panels.setMatrixAt(i,m.compose(p.set(k.x,Y-.005,k.z),q,one))});panels.instanceMatrix.needsUpdate=true;panels.computeBoundingSphere();add(panels);
    // The signed coffers: each its own mesh, raised to the ceiling from a point lower down, so the hall's focus finds it
    // from the floor (it looks for things within a few metres of their own position).
    const DRAW={
      harp:c=>{c.beginPath();c.moveTo(-60,80);c.lineTo(-60,-70);c.quadraticCurveTo(10,-110,70,-40);c.lineTo(-60,80);c.stroke();for(let k=0;k<6;k++){const x=-45+k*20;c.beginPath();c.moveTo(x,72-k*13);c.lineTo(x,-70+k*12);c.stroke()}},
      ship:c=>{c.beginPath();c.moveTo(-80,30);c.lineTo(80,30);c.lineTo(55,60);c.lineTo(-55,60);c.fill();c.fillRect(-3,-80,6,110);c.beginPath();c.moveTo(6,-75);c.quadraticCurveTo(60,-30,6,20);c.fill();c.beginPath();c.moveTo(-6,-60);c.quadraticCurveTo(-55,-20,-6,20);c.fill()},
      book:c=>{c.beginPath();c.moveTo(0,-40);c.quadraticCurveTo(-45,-60,-85,-45);c.lineTo(-85,50);c.quadraticCurveTo(-45,35,0,55);c.quadraticCurveTo(45,35,85,50);c.lineTo(85,-45);c.quadraticCurveTo(45,-60,0,-40);c.fill();c.strokeStyle='#5b1a1a';c.beginPath();c.moveTo(0,-40);c.lineTo(0,55);c.stroke()},
      sunflower:c=>{for(let k=0;k<16;k++){c.save();c.rotate(k*Math.PI/8);c.beginPath();c.ellipse(0,-52,13,30,0,0,7);c.fill();c.restore()}c.fillStyle='#3a2410';c.beginPath();c.arc(0,0,34,0,7);c.fill()},
      quill:c=>{c.beginPath();c.moveTo(-70,80);c.quadraticCurveTo(10,10,70,-85);c.quadraticCurveTo(40,20,-70,80);c.fill();c.beginPath();c.moveTo(-70,80);c.lineTo(-85,95);c.stroke()},
      key:c=>{c.beginPath();c.arc(-45,0,30,0,7);c.stroke();c.fillRect(-15,-6,100,12);c.fillRect(55,6,10,26);c.fillRect(72,6,10,18)},
      moon:c=>{c.beginPath();c.arc(0,0,70,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(28,-12,62,0,7);c.fill();c.globalCompositeOperation='source-over'},
      cat:c=>{c.beginPath();c.ellipse(0,30,48,45,0,0,7);c.fill();c.beginPath();c.arc(0,-35,30,0,7);c.fill();c.beginPath();c.moveTo(-28,-48);c.lineTo(-22,-80);c.lineTo(-6,-60);c.fill();c.beginPath();c.moveTo(28,-48);c.lineTo(22,-80);c.lineTo(6,-60);c.fill();c.lineWidth=12;c.beginPath();c.moveTo(40,60);c.quadraticCurveTo(95,55,80,0);c.stroke()},
      lamp:c=>{c.beginPath();c.ellipse(0,20,70,28,0,0,7);c.fill();c.beginPath();c.moveTo(60,10);c.lineTo(95,-5);c.lineTo(70,25);c.fill();c.beginPath();c.moveTo(95,-8);c.quadraticCurveTo(85,-50,100,-70);c.quadraticCurveTo(115,-45,95,-8);c.fill();c.fillRect(-70,15,30,8)},
      mountain:c=>{c.beginPath();c.moveTo(-85,60);c.lineTo(-20,-60);c.lineTo(10,-10);c.lineTo(35,-40);c.lineTo(85,60);c.closePath();c.fill();c.fillStyle='#f4ead2';c.beginPath();c.moveTo(-20,-60);c.lineTo(-38,-27);c.lineTo(-2,-27);c.closePath();c.fill()},
      globe:c=>{c.beginPath();c.arc(0,0,72,0,7);c.stroke();for(const e of [25,50]){c.beginPath();c.ellipse(0,0,e,72,0,0,7);c.stroke()}for(const y of [-36,0,36]){const w=Math.sqrt(72*72-y*y);c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.stroke()}},
      map:c=>{c.beginPath();c.moveTo(-85,-55);c.lineTo(-30,-70);c.lineTo(30,-55);c.lineTo(85,-70);c.lineTo(85,55);c.lineTo(30,70);c.lineTo(-30,55);c.lineTo(-85,70);c.closePath();c.stroke();for(const x of [-30,30]){c.beginPath();c.moveTo(x,x<0?-70:-55);c.lineTo(x,x<0?55:70);c.stroke()}for(const [x,y] of [[-65,40],[-52,22],[-38,6],[-22,-4],[-6,-2],[10,6],[25,12],[40,8],[50,-8]]){c.beginPath();c.arc(x,y,4.5,0,7);c.fill()}c.lineWidth=11;c.beginPath();c.moveTo(45,-35);c.lineTo(65,-15);c.moveTo(65,-35);c.lineTo(45,-15);c.stroke()},
      compass:c=>{c.beginPath();c.arc(0,0,72,0,7);c.stroke();for(let k=0;k<4;k++){c.save();c.rotate(k*Math.PI/2);c.beginPath();c.moveTo(0,-70);c.lineTo(14,0);c.lineTo(-14,0);c.fill();c.restore()}}
    };
    const PICK_Y=5,signs=[];
    for(const cell of cells.filter(k=>k.sign)){const [key,,,emblem,title,where]=cell.sign;
      const tex=canvasTexture((c,W,H)=>{c.fillStyle='#1f2a2c';c.fillRect(0,0,W,H);c.strokeStyle='#7a5c2c';c.lineWidth=W*.035;c.strokeRect(W*.08,H*.08,W*.84,H*.84);
        c.translate(W/2,H/2);c.fillStyle='#5a1a1e';c.beginPath();c.arc(0,0,W*.36,0,7);c.fill();c.strokeStyle='#d4ab55';c.lineWidth=W*.03;c.beginPath();c.arc(0,0,W*.36,0,7);c.stroke();
        c.fillStyle='#e8c46e';c.strokeStyle='#e8c46e';c.lineWidth=8;c.lineCap='round';c.scale(W/512*1.3,W/512*1.3);DRAW[emblem](c)},256,256);
      const geo=new THREE.PlaneGeometry(CW-.18,ROW-.18);geo.rotateX(Math.PI/2);geo.translate(0,Y-.006-PICK_Y,0);
      const sign=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0x6a6a6a,roughness:.7}));sign.position.set(cell.x,PICK_Y,cell.z);
      sign.userData={type:'hall-ceiling',title,author:where,action:'LOOK',reach:20,emblem,door:key,act:()=>showNotice?.(`${title}, over the door. ${where}`,7)};
      add(sign);interactables.push(sign);signs.push(sign)}
    // The sky: a deep blue panel, then the stars as points (three sizes), the figures' lines and their names.
    const skyTex=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,10,W/2,H/2,H*.7);g.addColorStop(0,'#1a2a55');g.addColorStop(1,'#0a1230');c.fillStyle=g;c.fillRect(0,0,W,H)},128,320);
    const skyGeo=new THREE.PlaneGeometry(SKY.x*2,SKY.z*2);skyGeo.rotateX(Math.PI/2);const sky=new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({map:skyTex,color:0xa0a0b0,toneMapped:false}));sky.position.set(0,Y-.004,0);add(sky);
    const dot=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,250,235,1)');g.addColorStop(.25,'rgba(255,225,160,.9)');g.addColorStop(1,'rgba(255,210,120,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},64,64);
    const starMat=(size,opacity,color=0xffe2a8)=>new THREE.PointsMaterial({map:dot,size,sizeAttenuation:true,transparent:true,opacity,depthWrite:false,color,blending:THREE.AdditiveBlending,toneMapped:false});
    // Every catalogue star once (the Square of Pegasus shares Alpheratz with Andromeda, Taurus Elnath with Auriga).
    const named=[],seen=new Map();FIGURES.forEach(([name,stars],f)=>stars.forEach(([ra,dec,mag],s)=>{const id=`${ra},${dec}`;if(!seen.has(id)){seen.set(id,named.length);named.push({ra,dec,mag})}}));
    let seed=20261211;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    // The library's dust of faint stars, and the Milky Way along the galactic plane (north pole RA 192.859°, Dec 27.128°;
    // the celestial pole at galactic longitude 122.932°).
    const faint=[];for(let i=0;i<900;i++){const ra=rnd()*24,dec=Math.asin(rnd()*2-1)/rad;faint.push({ra,dec})}
    const milky=[];{const aG=192.859*rad,dG=27.128*rad,lN=122.932*rad;for(let i=0;i<3200;i++){const l=rnd()*Math.PI*2,bb=((rnd()+rnd()+rnd()-1.5)*7)*rad;
      const sd=Math.sin(dG)*Math.sin(bb)+Math.cos(dG)*Math.cos(bb)*Math.cos(lN-l),ra=aG+Math.atan2(Math.cos(bb)*Math.sin(lN-l),Math.cos(dG)*Math.sin(bb)-Math.sin(dG)*Math.cos(bb)*Math.cos(lN-l));
      milky.push({ra:(((ra/rad)%360+360)%360)/15,dec:Math.asin(sd)/rad})}}
    const layer=(list,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(list.length*3),3));const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.raycast=()=>{};add(pts);return {list,g,pts}};
    const bright=named.filter(s=>s.mag<1.5),middle=named.filter(s=>s.mag>=1.5&&s.mag<3),dim=named.filter(s=>s.mag>=3);
    const layers=[layer(bright,starMat(.62,1)),layer(middle,starMat(.42,.95)),layer(dim,starMat(.27,.85)),layer(faint,starMat(.12,.55,0xfff2d8)),layer(milky,starMat(.22,.07,0xc8d4ff))];
    const lineCount=FIGURES.reduce((n,f)=>n+f[2].length,0),lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lineCount*6),3));
    const lines=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:0xd8b060,transparent:true,opacity:.32,depthWrite:false,toneMapped:false}));lines.frustumCulled=false;lines.raycast=()=>{};add(lines);
    const labels=FIGURES.map(([name])=>{const tex=canvasTexture((c,W,H)=>{c.fillStyle='rgba(240,214,140,.95)';c.font=`italic ${Math.round(H*.6)}px Georgia, serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(name,W/2,H/2)},512,64);
      const g=new THREE.PlaneGeometry(name.length>12?4.4:3.1,.42);g.rotateX(Math.PI/2);const l=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));l.raycast=()=>{};l.visible=false;add(l);return l});
    const HIDE=-9999,SKY_Y=Y-.02;
    const overhead=[];
    function place(date){
      for(const {list,g} of layers){const arr=g.attributes.position.array;list.forEach((s,i)=>{const {alt,az}=altAz(s.ra,s.dec,date);const c=onCeiling(alt,az);const ok=alt>0&&inSky(c,.05);arr[i*3]=ok?c.x:0;arr[i*3+1]=ok?SKY_Y:HIDE;arr[i*3+2]=ok?c.z:0});g.attributes.position.needsUpdate=true}
      const la=lineGeo.attributes.position.array;let n=0;overhead.length=0;
      FIGURES.forEach(([name,stars,segs],f)=>{const pos=stars.map(([ra,dec])=>{const {alt,az}=altAz(ra,dec,date);const c=onCeiling(alt,az);return alt>0&&inSky(c,.05)?c:null});
        for(const [i,j] of segs){const A=pos[i],B=pos[j];if(A&&B){la.set([A.x,SKY_Y,A.z,B.x,SKY_Y,B.z],n*6)}else la.set([0,HIDE,0,0,HIDE,0],n*6);n++}
        const shown=pos.filter(Boolean),label=labels[f];
        if(shown.length&&shown.length>=Math.min(2,stars.length)){const cx=shown.reduce((s,c)=>s+c.x,0)/shown.length,cz=Math.max(...shown.map(c=>c.z))+(stars.length>1?.55:.45);
          const half=label.geometry.parameters?label.geometry.parameters.width/2:1.2;label.position.set(Math.max(-SKY.x+half,Math.min(SKY.x-half,cx)),SKY_Y-.005,Math.min(SKY.z-.3,cz));label.visible=true;overhead.push(name)}else label.visible=false});
      lineGeo.attributes.position.needsUpdate=true;
      const list=overhead.length?overhead.slice(0,-1).join(', ')+(overhead.length>1?' and ':'')+overhead[overhead.length-1]:'no figure the library names';
      for(const pick of picks)pick.userData.author=`Overhead now: ${list}.`;
    }
    // The sky answers in four pieces, one a bay, each raised from lower down as the signs are.
    const picks=[];for(const z of [-13.5,-4.5,4.5,13.5]){const g=new THREE.PlaneGeometry(SKY.x*2,9);g.rotateX(Math.PI/2);g.translate(0,Y-.03-PICK_Y,0);
      const pick=new THREE.Mesh(g,new THREE.MeshBasicMaterial({visible:false}));pick.position.set(0,PICK_Y,z);
      pick.userData={type:'hall-ceiling',title:`The stars over ${PLACE}`,author:'',action:'LOOK',reach:20,sky:true,act:()=>showNotice?.(`The middle of the ceiling is the sky over ${PLACE} at this moment, as it would look with the roof off and the night clear: north is the north wall. ${pick.userData.author}`,10)};
      add(pick);interactables.push(pick);picks.push(pick)}
    let last=-Infinity;
    function update(t){const d=now();if(Math.abs(d.getTime()-last)<60000)return;last=d.getTime();place(d)}
    update();
    function interact(focus){if(focus?.userData?.type!=='hall-ceiling')return false;focus.userData.act?.();return true}
    return {update,interact,parts,signs,picks,cells,overhead,place,SKY,Y};
  };
  // The two wings' ceilings (23 December 2026, the owner's wish: painted a plain blue, they looked like open sky). Built
  // like the hall's: walnut beams and ribs under plaster panels, and in the middle of each a painted roundel in a gilt
  // ring, a compass rose for the west wing and an open book in laurel for the east. No lights.
  const WING={y:7.985,x:28,z:-2,w:18,d:24,cols:8,rows:12,round:3.62};
  const L={ground:'#cfc6ae',line:'#877752',leaf:'#a39570',eye:'#74836a',glow:0x3c3c3f};
  window.createWingCeilings=function({THREE,scene,interactables,canvasTexture,showNotice}){
    const {y,w,d,cols,rows,round}=WING,cw=w/cols,row=d/rows,parts=[],roundels=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),flat=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),v=(a,b,c)=>new THREE.Vector3(a,b,c);
    const walnut=new THREE.MeshStandardMaterial({color:0x54483a,roughness:.6,emissive:0x0e0c09}),gilt=new THREE.MeshStandardMaterial({color:0xb8944a,metalness:.7,roughness:.4,emissive:0x2a1e0a});
    const panelTex=canvasTexture((c,W,H)=>{c.fillStyle=L.ground;c.fillRect(0,0,W,H);c.strokeStyle=L.line;c.lineWidth=W*.03;c.strokeRect(W*.09,H*.09,W*.82,H*.82);c.lineWidth=W*.008;c.strokeRect(W*.15,H*.15,W*.7,H*.7);
      for(const [a,b] of [[.21,.21],[.79,.21],[.21,.79],[.79,.79]]){c.fillStyle=L.leaf;c.beginPath();c.arc(W*a,H*b,W*.022,0,7);c.fill()}
      c.translate(W/2,H/2);for(let k=0;k<8;k++){c.save();c.rotate(k*Math.PI/4);c.fillStyle=k%2?L.leaf:L.eye;c.beginPath();c.ellipse(0,-W*.13,W*(k%2?.03:.045),W*.11,0,0,7);c.fill();c.restore()}
      c.fillStyle=L.line;c.beginPath();c.arc(0,0,W*.05,0,7);c.fill()},256,256);
    const panelMat=new THREE.MeshStandardMaterial({map:panelTex,emissiveMap:panelTex,emissive:L.glow,roughness:.9});
    const ringIn=(c,R)=>{c.fillStyle='#23453a';c.beginPath();c.arc(0,0,R,0,7);c.fill();c.fillStyle='#e0d6ba';c.beginPath();c.arc(0,0,R*.84,0,7);c.fill();c.strokeStyle='#c9a04a';for(const [r,t] of [[.97,.012],[.86,.018],[.8,.006]]){c.lineWidth=R*t;c.beginPath();c.arc(0,0,R*r,0,7);c.stroke()}};
    const PAINT={
      compass(c,R){ringIn(c,R);
        for(let k=0;k<32;k++){c.save();c.rotate(k*Math.PI/16);c.fillStyle='#c9a04a';c.fillRect(-R*.004,-R*.95,R*.008,R*(k%4?.04:.08));c.restore()}
        const point=(a,len,wide,dark,pale)=>{c.save();c.rotate(a);for(const s of [-1,1]){c.fillStyle=s<0?dark:pale;c.beginPath();c.moveTo(0,-len);c.lineTo(s*wide,-wide);c.lineTo(0,0);c.closePath();c.fill()}c.restore()};
        for(let k=0;k<8;k++)point((k+.5)*Math.PI/4,R*.5,R*.05,'#8c7a50','#c9b98a');for(let k=0;k<4;k++)point((k+.5)*Math.PI/2,R*.62,R*.1,'#23453a','#7f9a83');for(let k=0;k<4;k++)point(k*Math.PI/2,R*.76,R*.13,'#5a1f22','#c08a5a');
        c.fillStyle='#c9a04a';c.beginPath();c.arc(0,0,R*.07,0,7);c.fill();c.fillStyle='#e8cf8c';c.font=`bold ${Math.round(R*.12)}px Georgia, serif`;c.textAlign='center';c.textBaseline='middle';
        // True overhead: north at the foot of the picture, over the north wall, and east on the right, over the east.
        ['S','E','N','W'].forEach((l,k)=>{c.fillStyle='#23453a';const a=k*Math.PI/2,x=Math.sin(a)*R*.91,z=-Math.cos(a)*R*.91;c.beginPath();c.arc(x,z,R*.085,0,7);c.fill();c.fillStyle='#e8cf8c';c.fillText(l,x,z)})},
      book(c,R){ringIn(c,R);
        for(const s of [-1,1])for(let k=0;k<13;k++){const a=Math.PI-s*(.16+k*.19),x=Math.sin(a)*R*.64,z=-Math.cos(a)*R*.64;for(const o of [-1,1]){c.save();c.translate(x,z);c.rotate(a-s*Math.PI/2+o*.55);c.fillStyle=o<0?'#2f5a45':'#6f8f6a';c.beginPath();c.ellipse(0,-R*.06,R*.026,R*.075,0,0,7);c.fill();c.restore()}}
        c.fillStyle='#5a1f22';c.beginPath();c.moveTo(-R*.45,-R*.2);c.lineTo(R*.45,-R*.2);c.lineTo(R*.45,R*.29);c.lineTo(-R*.45,R*.29);c.fill();
        for(const s of [-1,1]){c.fillStyle='#f3ead0';c.strokeStyle='#8c7a50';c.lineWidth=R*.008;c.beginPath();c.moveTo(0,-R*.17);c.quadraticCurveTo(s*R*.2,-R*.3,s*R*.41,-R*.22);c.lineTo(s*R*.41,R*.22);c.quadraticCurveTo(s*R*.2,R*.14,0,R*.26);c.closePath();c.fill();c.stroke();for(let k=0;k<6;k++){const z=-R*.13+k*R*.055;c.beginPath();c.moveTo(s*R*.07,z);c.quadraticCurveTo(s*R*.2,z-R*.06,s*R*.35,z-R*.03);c.stroke()}}
        c.fillStyle='#c9a04a';c.beginPath();c.arc(0,R*.64,R*.05,0,7);c.fill()}
    };
    const WINGS=[[-1,'compass','The compass rose','The west wing’s ceiling. It is painted true for a reader standing under it: its N is over the north wall, where the Map Room’s door is.'],[1,'book','The open book','The east wing’s ceiling. It has been open at the same page since it was painted, and nobody has got up there to turn it.']];
    for(const [side,paint,title,where] of WINGS){const cx=side*WING.x,cz=WING.z,x0=cx-w/2,z0=cz-d/2,bars=[],beams=[],cells=[];
      const inRound=(i,j)=>i>=2&&i<6&&j>=4&&j<8;
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)if(!inRound(i,j))cells.push([x0+cw*(i+.5),z0+row*(j+.5)]);
      // Four deep beams frame the roundel and cross the wing; lighter ribs between them, stopping at its square.
      for(let i=0;i<=cols;i++){const x=x0+cw*i+(i===0?.1:i===cols?-.1:0);if(i===2||i===6||i===0||i===cols)beams.push([x,cz,.3,d]);else{bars.push([x,z0+row*2,.16,row*4]);bars.push([x,z0+row*10,.16,row*4]);if(i===1||i===7)bars.push([x,cz,.16,row*4])}}
      for(let j=0;j<=rows;j++){const z=z0+row*j+(j===0?.1:j===rows?-.1:0);if(j===4||j===8||j===0||j===rows)beams.push([cx,z,w,.3]);else if(j>4&&j<8){bars.push([x0+cw,z,cw*2,.16]);bars.push([x0+cw*7,z,cw*2,.16])}else bars.push([cx,z,w,.16])}
      const wood=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),walnut,bars.length+beams.length);let n=0;
      for(const [x,z,a,b] of bars)wood.setMatrixAt(n++,m.compose(v(x,y-.1,z),q,v(a,.2,b)));for(const [x,z,a,b] of beams)wood.setMatrixAt(n++,m.compose(v(x,y-(a>b?.165:.17),z),q,v(a,a>b?.33:.34,b)));
      const panels=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),panelMat,cells.length);cells.forEach(([x,z],k)=>panels.setMatrixAt(k,m.compose(v(x,y-.006,z),flat,v(cw-.12,row-.12,1))));
      for(const o of [wood,panels]){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()}
      // The roundel's square is plaster too; the picture is turned to be read by a reader facing the wing's north wall.
      const tex=canvasTexture((c,W,H)=>{c.fillStyle=L.ground;c.fillRect(0,0,W,H);c.strokeStyle=L.line;c.lineWidth=W*.012;c.strokeRect(W*.03,H*.03,W*.94,H*.94);for(const a of [0,1,2,3]){c.save();c.translate(W/2,H/2);c.rotate(a*Math.PI/2);c.translate(-W*.405,-H*.405);c.rotate(-Math.PI/4);for(const o of [-.9,-.45,0,.45,.9]){c.save();c.rotate(o);c.fillStyle=o?L.leaf:L.eye;c.beginPath();c.ellipse(0,-W*.03,W*.012,W*.038,0,0,7);c.fill();c.restore()}c.restore()}c.save();c.translate(W/2,H/2);c.scale(8/9,1);PAINT[paint](c,W*round/8);c.restore()},1024,1024);
      const geo=new THREE.PlaneGeometry(cw*4-.2,row*4-.2);geo.rotateX(Math.PI/2);geo.translate(0,y-.008-5,0);
      const picture=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:L.glow,roughness:.85}));picture.position.set(cx,5,cz);
      picture.userData={type:'hall-ceiling',title,author:where,action:'LOOK',reach:14,noDetailCull:true,act:()=>showNotice?.(`${title}. ${where}`,7)};
      const ring=new THREE.Mesh(new THREE.TorusGeometry(round,.09,8,64),gilt);ring.rotation.x=Math.PI/2;ring.position.set(cx,y-.05,cz);ring.raycast=()=>{};
      for(const o of [wood,panels,picture,ring]){o.userData.wingCeiling=true;scene.add(o);parts.push(o)}interactables.push(picture);roundels.push(picture)}
    return {parts,roundels,WING};
  };
  window.createHallCeiling.altAz=altAz;window.createHallCeiling.onCeiling=onCeiling;window.createHallCeiling.FIGURES=FIGURES;window.createHallCeiling.SIGNS=SIGNS;
  window.createHallCeiling.siderealDeg=siderealDeg;window.createHallCeiling.LAT=LAT;window.createHallCeiling.LON=LON;
})();
