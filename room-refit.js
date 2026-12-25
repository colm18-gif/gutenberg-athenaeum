// The older rooms refitted (25 December 2026, the owner's wish: the banned books room and some others still had the old
// textures and colours). The Grand Hall, its wings and the newer rooms had been given quieter floors, patterned ceilings and
// lighter woods; these still had orange boards, maroon rugs, a drawn brick and a black lid for a ceiling. One set of
// materials does for all of them, each made once and shared: walnut boards, three ceilings, and the hall's own woods.
// A room calls `dress(root or parts, {...})` when it is built; nothing here is a light, a file or a new mesh.
(function(){
  'use strict';
  const CEILINGS={
    // ivory plaster between walnut ribs, as in the hall and the wings
    coffers:{unit:[2.4,2.4],size:[384,384],glow:.13,draw(c,W,H){c.fillStyle='#d9cfb4';c.fillRect(0,0,W,H);const R=W*.075;
      c.strokeStyle='#b5a783';c.lineWidth=W*.026;c.strokeRect(W*.17,H*.17,W*.66,H*.66);c.lineWidth=W*.007;c.strokeRect(W*.225,H*.225,W*.55,H*.55);
      c.save();c.translate(W/2,H/2);for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(W*.095,0,W*.082,W*.032,0,0,7);c.fillStyle='#cabd99';c.fill();c.stroke()}c.beginPath();c.arc(0,0,W*.034,0,7);c.fillStyle='#b5a783';c.fill();c.restore();
      c.fillStyle='#5d4a34';for(const [x,y,w,h] of [[0,0,W,R],[0,H-R,W,R],[0,0,R,H],[W-R,0,R,H]])c.fillRect(x,y,w,h);
      c.fillStyle='rgba(30,20,12,.4)';for(const [x,y,w,h] of [[R,R,W-2*R,W*.014],[R,R,W*.014,H-2*R]])c.fillRect(x,y,w,h)}},
    // painted tongue and groove under a beam
    boards:{unit:[2.4,2.4],size:[384,384],glow:.11,draw(c,W,H){for(let i=0;i<12;i++){c.fillStyle=['#c3c4b4','#bcbeae','#c8c7b6','#b8bbac'][i*5%4];c.fillRect(i*W/12,0,W/12+1,H);c.fillStyle='rgba(54,48,38,.5)';c.fillRect(i*W/12,0,1.6,H);c.fillStyle='rgba(255,252,236,.2)';c.fillRect(i*W/12+2,0,1.4,H)}
      c.fillStyle='#6a5a45';c.fillRect(0,0,W,H*.1);c.fillStyle='rgba(28,20,12,.4)';c.fillRect(0,H*.1,W,H*.018);c.fillStyle='rgba(255,240,210,.14)';c.fillRect(0,0,W,H*.012)}},
    // limewash, cracked and a little smoked
    lime:{unit:[5,5],size:[512,512],glow:.1,draw(c,W,H){c.fillStyle='#c4bca6';c.fillRect(0,0,W,H);let q=1559;const r=()=>(q=q*16807%2147483647)/2147483647;
      for(let i=0;i<46;i++){const x=r()*W,y=r()*H,t=24+r()*70;for(const dx of [-W,0,W])for(const dy of [-H,0,H]){const g=c.createRadialGradient(x+dx,y+dy,1,x+dx,y+dy,t);g.addColorStop(0,i%3?'rgba(84,74,58,.13)':'rgba(240,234,214,.2)');g.addColorStop(1,'rgba(84,74,58,0)');c.fillStyle=g;c.fillRect(x+dx-t,y+dy-t,t*2,t*2)}}
      c.strokeStyle='rgba(70,58,44,.42)';c.lineWidth=1.1;for(let i=0;i<9;i++){let x=W*(.15+.7*r()),y=H*(.15+.7*r());c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*44;y+=(r()-.5)*44;c.lineTo(x,y)}c.stroke()}}}
  };
  // What each room's walls are, light by channel over the library's sandstone (which is warm, and so are the lamps: the
  // blue is higher than the wall looks), and its ceiling. The Room of the Day's walls change with its kind.
  const LOOKS={
    contested:{wall:[.36,.54,.9],ceiling:'lime'},restricted:{wall:[.2,.38,.47],ceiling:'coffers'},
    chart:{wall:[.27,.5,.82],ceiling:'boards'},study:{wall:[.62,.9,1.12],ceiling:'lime'},verne:{wall:[.3,.52,.78],ceiling:'coffers'},
    haggard:{wall:[.74,.82,.8],ceiling:'boards'},doyle:{wall:[.2,.34,.31],ceiling:'lime'},
    sorting:{wall:[.55,.95,1.3],ceiling:'boards'},departures:{wall:[.26,.54,1.1],ceiling:'coffers'},office:{wall:[.24,.5,.5],ceiling:'coffers'},
    naturalist:{wall:[.42,.8,.72],ceiling:'boards'},food:{wall:[.72,1.2,1.62],ceiling:'coffers'},daily:{wall:[.4,.7,1],ceiling:'coffers'},
    irish:{wall:[.52,.84,.88],ceiling:'lime'},
    corridor:{wall:[.62,.86,1.08],ceiling:'coffers'},
    hub:{wall:[.42,.72,1.2],ceiling:'coffers'},ukrainian:{wall:[1.15,1.5,1.95],ceiling:'boards'}
  };
  window.createRoomRefit=function({THREE,canvasTexture,parquet,woods=()=>null,wallFor=()=>null,finishWalls=null}){
    const PERIOD=window.ATHENAEUM_PERIOD,made={};
    const once=(key,make)=>made[key]||(made[key]=make());
    // Shared by every room that wears them, so a room that is freed must not take them with it.
    const keep=m=>{m.dispose=()=>{};if(m.map)m.map.dispose=()=>{};return m};
    const boards=()=>once('boards',()=>{const m=parquet.clone();m.color.set(0x86958f);return keep(m)});
    const ceilingMaterial=kind=>once('ceiling-'+kind,()=>{const C=CEILINGS[kind],map=canvasTexture(PERIOD?PERIOD.print(C.draw,{tile:true}):C.draw,...C.size);map.wrapS=map.wrapT=THREE.RepeatWrapping;return keep(new THREE.MeshStandardMaterial({map,roughness:.92,emissive:0xffffff,emissiveMap:map,emissiveIntensity:C.glow}))});
    // A slab's own coordinates in metres, from the middle of the room, so that one drawing fits a room of any size.
    function lay(m,ux,uz){const g=m.geometry=m.geometry.clone(),p=g.attributes.position,uv=g.attributes.uv;if(!p||!uv?.setXY)return;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/ux+.5,p.getZ(i)/uz+.5);uv.needsUpdate=true}
    function ceiling(m,kind){if(!m)return;const C=CEILINGS[kind];lay(m,...C.unit);m.material=ceilingMaterial(kind);return m}
    function floor(m){if(!m)return;if(m.geometry.parameters?.depth!==undefined)lay(m,37.8,61.8);m.material=boards();return m}
    const eachMesh=(what,go)=>{for(const o of Array.isArray(what)?what:[what])o?.traverse?.(m=>{if(m.isMesh)go(m)})};
    // A wall is laid out in metres the first time; after that only its colour changes.
    function walls(meshes,tint){const material=wallFor(tint),list=[];if(!material)return;for(const m of meshes){m.material=material;m.userData.wall=true;/* or game.js hides it, as a plain piece that hugs a dressed door */const p=m.geometry.parameters||{};if(m.userData.refitted||p.depth===undefined)continue;m.userData.refitted=true;m.geometry=m.geometry.clone();list.push([m,p.width,p.height,p.depth])}
      if(list.length)try{finishWalls?.(list)}catch(e){console.warn('room refit',e)}}
    // `size`: the room's [width, depth], by which its floor and ceiling slabs are known. `walls`: the materials its walls had.
    function dress(what,key,{size=null,walls:old=[]}={}){
      const look=LOOKS[key]||{},list=[],wood=woods();
      eachMesh(what,m=>{if(m.isInstancedMesh&&!wood)return;const p=m.geometry?.parameters||{};
        if(size&&!m.isInstancedMesh&&p.width===size[0]&&p.depth===size[1]&&p.height<.6){if(m.position.y>1){if(look.ceiling)ceiling(m,look.ceiling)}else floor(m);return}
        if(m.material===parquet){m.material=boards();return}
        if(old.includes(m.material)){list.push(m);return}
        if(!wood)return;if(Array.isArray(m.material))m.material=m.material.map(q=>wood.get(q)||q);else m.material=wood.get(m.material)||m.material});
      if(list.length&&look.wall)walls(list,look.wall);
    }
    return {dress,walls,ceiling,floor,boards,LOOKS}
  };
  Object.assign(window.createRoomRefit,{CEILINGS,LOOKS});
})();
