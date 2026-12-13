// The rolling ladder (13 December 2026, the owner's wish): a brass rail runs the length of the Grand Hall's long
// bookcase (the three cases at z −17, x −10.9 to 10.9) in front of its top shelf, and an oak ladder hangs from it on
// two wheels, its feet on casters. RIDE THE LADDER: the reader climbs a few rungs, pushes off and rolls to the far end
// of the rail, which stops the ladder with a squeal, and climbs down there. The ride and the squeal are recordings from
// Commons (`ladderRoll`, `ladderSqueal`, played through game.js's `sample`; its `sound` stands in until they load). While
// riding, walking is locked (`travelling`) and the ladder moves the camera itself, as the book lift does. Its feet are
// solid (`blocks`, wrapped into `allowed` in game.js). No light; the rungs are one InstancedMesh.
(function(){
  const RAIL={x0:-10.55,x1:10.55,y:6.85,z:-16.22},FOOT_Z=-14.72,RUNG_Y=2.7,START_X=-3.65,SPEED=2.6;
  const zAt=y=>FOOT_Z+(RAIL.z-FOOT_Z)*y/RAIL.y;
  window.ATHENAEUM_LADDER={RAIL,FOOT_Z,START_X,zAt};
  window.createLibraryLadder=function({THREE,scene,interactables,sound,showNotice,player,camera,isReducedMotion=()=>false,sample=()=>false,stopSample=()=>{}}={}){
    const brass=new THREE.MeshStandardMaterial({color:0xb08a45,metalness:.75,roughness:.32}),oak=new THREE.MeshStandardMaterial({color:0x6a4526,roughness:.62});
    const root=new THREE.Group();root.userData={ladder:true};scene.add(root);
    // The rail, on brackets from the cases' uprights.
    const len=RAIL.x1-RAIL.x0+.4,rail=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,len,10),brass);rail.rotation.z=Math.PI/2;rail.position.set((RAIL.x0+RAIL.x1)/2,RAIL.y,RAIL.z);rail.userData={ladder:true};root.add(rail);
    const BRACKETS=[-10.6,-7.3,-3.65,0,3.65,7.3,10.6],bracket=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.07,.42),brass,BRACKETS.length),tmp=new THREE.Object3D();
    BRACKETS.forEach((x,i)=>{tmp.position.set(x,RAIL.y,RAIL.z-.2);tmp.rotation.set(0,0,0);tmp.updateMatrix();bracket.setMatrixAt(i,tmp.matrix)});bracket.userData={ladder:true};root.add(bracket);
    for(const x of [RAIL.x0-.2,RAIL.x1+.2]){const stop=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),brass);stop.position.set(x,RAIL.y,RAIL.z);stop.userData={ladder:true};root.add(stop)}
    // The ladder itself, in a group that slides along x.
    const ladder=new THREE.Group();ladder.position.x=START_X;ladder.userData={ladder:true};root.add(ladder);
    const L=Math.hypot(RAIL.y,RAIL.z-FOOT_Z),tilt=Math.atan2(RAIL.z-FOOT_Z,RAIL.y);
    const card={type:'library-ladder',title:'The library ladder',author:'An oak ladder on a brass rail along the top shelves. Climb on and push off.',action:'RIDE THE LADDER'};
    for(const side of [-1,1]){const stile=new THREE.Mesh(new THREE.BoxGeometry(.075,L,.11),oak);stile.position.set(side*.32,RAIL.y/2,(FOOT_Z+RAIL.z)/2);stile.rotation.x=tilt;stile.userData={...card};ladder.add(stile);interactables.push(stile);
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.04,14),brass);wheel.rotation.z=Math.PI/2;wheel.position.set(side*.32,RAIL.y+.06,RAIL.z+.02);wheel.userData={ladder:true};ladder.add(wheel);
      const hook=new THREE.Mesh(new THREE.BoxGeometry(.04,.22,.06),brass);hook.position.set(side*.32,RAIL.y-.02,RAIL.z+.06);hook.userData={ladder:true};ladder.add(hook);
      const caster=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),brass);caster.position.set(side*.32,.07,FOOT_Z);caster.userData={ladder:true};ladder.add(caster)}
    const RUNGS=15,rungs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.026,.026,.64,8),oak,RUNGS);
    for(let i=0;i<RUNGS;i++){const y=.45+i*.45;tmp.position.set(0,y,zAt(y));tmp.rotation.set(0,0,Math.PI/2);tmp.updateMatrix();rungs.setMatrixAt(i,tmp.matrix)}
    rungs.userData={...card};ladder.add(rungs);interactables.push(rungs);
    let ride=null,rollTick=0,recorded=false;
    const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    function squeal(){stopSample('ladderRoll');if(sample('ladderSqueal',1,1))return;[2250,2600,2050,2480,1900].forEach((f,i)=>setTimeout(()=>sound?.(f,.09,'sine',.03),i*55))}
    function start(){if(ride)return true;if(player.pos.y>1){showNotice?.('Down to the floor first: the ladder starts from the bottom rung.',4);return true}
      const x=ladder.position.x,to=Math.abs(RAIL.x1-x)>Math.abs(RAIL.x0-x)?RAIL.x1:RAIL.x0;
      ride={t:0,phase:'climb',from:{x:player.pos.x,y:player.pos.y+1.72,z:player.pos.z,yaw:player.yaw,pitch:player.pitch||0},x0:x,to,dur:Math.abs(to-x)/SPEED+.6};
      player.vel?.set(0,0,0);sound?.(330,.08,'triangle',.04);return true}
    function cam(x,y,z,yaw,pitch,roll=0){camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,roll,'YXZ');camera.updateMatrixWorld()}
    function update(t,dt){if(!ride)return;ride.t+=dt;const reduced=isReducedMotion(),onZ=zAt(RUNG_Y)+.5,eyeY=RUNG_Y+1.72;
      if(ride.phase==='climb'){const k=ease(Math.min(1,ride.t/1.3)),f=ride.from;
        cam(f.x+(ladder.position.x-f.x)*k,f.y+(eyeY-f.y)*k,f.z+(onZ-f.z)*k,f.yaw+(0-f.yaw)*k,f.pitch+(.12-f.pitch)*k);
        if(k>=1){ride.phase='roll';ride.t=0;recorded=sample('ladderRoll',1,1.1)}}
      else if(ride.phase==='roll'){const k=Math.min(1,ride.t/ride.dur),x=ride.x0+(ride.to-ride.x0)*ease(k);ladder.position.x=x;
        rollTick-=dt;if(!recorded&&rollTick<=0&&k<.96){rollTick=.16;sound?.(70+Math.random()*25,.07,'triangle',.025)}
        cam(x,eyeY,onZ,0,.12,reduced?0:Math.sin(ride.t*9)*.004);
        if(k>=1){ride.phase='stop';ride.t=0;squeal()}}
      else if(ride.phase==='stop'){const jolt=reduced?0:Math.sin(ride.t*26)*Math.exp(-ride.t*6)*.05;cam(ladder.position.x+jolt,eyeY,onZ,0,.12-jolt*.4);if(ride.t>1.1){ride.phase='down';ride.t=0}}
      else if(ride.phase==='down'){const k=ease(Math.min(1,ride.t/1.2)),x=ladder.position.x,z=onZ+(FOOT_Z+.55-onZ)*k;cam(x,eyeY+(1.72-eyeY)*k,z,0,.12*(1-k));
        if(k>=1){player.pos.set(x,0,FOOT_Z+.55);player.yaw=0;if('pitch' in player)player.pitch=0;player.vel?.set(0,0,0);ride=null;
          const at=x>0?'east':'west';showNotice?.(`The ladder stops at the ${at} end of the rail with a squeal of brass. Ride it again and it goes back the other way.`,5)}}}
    function interact(focus){if(focus?.userData?.type!=='library-ladder')return false;return start()}
    const blocks=(x,z)=>Math.abs(x-ladder.position.x)<.62&&z>RAIL.z-.3&&z<FOOT_Z+.3;
    return {interact,update,blocks,root,ladder,get travelling(){return !!ride},get x(){return ladder.position.x},cancel(){ride=null;stopSample('ladderRoll')}};
  };
})();
