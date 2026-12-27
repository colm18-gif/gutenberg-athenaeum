// The whole of Pitcairn round the square at Adamstown (pitcairn-island.js), to be walked over: a quarter of its real size, and in its
// true proportions (27 December 2026, the owner's wish). scripts/pitcairn-land.py makes assets/pitcairn from the satellites' survey of its
// heights and OpenStreetMap's tracks, and paints the ground from above with the morning sun in it; this draws it, grows what grows on it
// near the reader, and sets out the places to be found. Nothing here is lit by the library's lamps: the ground carries its own
// light, and what stands on it is lit by `sunny`, so there is no light to add and a phone has less to work out.
//
// Its own metres: x and z from the middle of the square, y from the sea. The square's sea wall faces +z, which is nearly north, so
// east is towards -x.
(function(){
  'use strict';
  const FILES={land:'assets/pitcairn/land.bin.gz?v=1',ground:'assets/pitcairn/ground.jpg?v=1',sky:'assets/pitcairn/sky.jpg?v=1'};
  // What Rosalind Amelia Young says of each (her history, 69363), checked by a test.
  const QUOTES={
    landing:'The ascent from the landing place is very steep, but is made comparatively easy by a very tolerable road leading up the few hundred feet.',
    point:'It rises in bold outline almost perpendicularly from the sea, its rugged, rocky front softened here and there by patches of grass and shrubs.',
    cave:'A cave in the side of this rock, partly hidden by lofty trees, is said to have been the intended retreat of Christian and his companions',
    summit:'The highest part of the island is about one thousand one hundred and nine feet above the sea.',
    rope:'A zigzag path, only wide enough to afford a foothold, now leads down from the high precipice to the water’s edge.',
    carved:'Here, too, are cut in the rocks some of the figures made by the rude artists of those by-gone ages.',
    pool:'Grand old trees, with their varied and changing tints of foliage, render the scenery always beautiful',
    tedside:'They effected a landing on the west side of the island, but, finding that a few yards from the sea the rocks rose perpendicularly to a forbidding height',
    lookout:'to the northwest side of the island, at a place called the Lookout, to fish among the rocks.',
    grave:'A plain white stone marks his resting place, the inscription “In Hope” being placed beneath the simple record of his name, age, and death.',
    banyan:'whose roots, as they hang from the boughs overhead, prove such a strong temptation to the boys and girls to go swinging on them.',
    goats:'wild goats have roamed in herds over certain portions of the island'
  };
  const q=k=>`“${QUOTES[k].replace(/“/g,'‘').replace(/”/g,'’')}”`;
  // The places: name on the signposts, what is said on finding it, and its card.
  const PLACES={
    landing:['Bounty Bay','The landing in Bounty Bay, and its boat shed.',`The one place where people and goods come ashore. The Bounty was burned just off it in January 1790. ${q('landing')} That road is the Hill of Difficulty.`],
    point:['Ship-landing Point','The top of Ship-landing Point, straight above Bounty Bay.',`The peak over the bay where the Bounty was run ashore. ${q('point')}`],
    cave:['Christian’s Cave','Christian’s Cave, in the side of the rock.',`The Goat House, the islanders called the rock. ${q('cave')}, Rosalind Young writes, if anyone should come looking for them.`],
    summit:['The highest point','The highest point of Pitcairn, and sea all the way round.',`${q('summit')} The survey this island was made from has it at three hundred and thirty-one metres; here, at a quarter of the size, you have climbed eighty-two.`],
    radio:['Taro Ground','Taro Ground, and the radio mast.','The flattest land on the island, in the south, and the site of its radio station: for much of the twentieth century this was how Pitcairn spoke to the rest of the world, and its operators were known to radio amateurs everywhere.'],
    rope:['Down Rope','Down Rope: the island’s one stretch of sand, under the cliff.',`${q('rope')} At the foot of it are the island’s oldest pictures, cut long before the Bounty came. ${q('carved')}`],
    pool:['St Paul’s Pool','St Paul’s Pool, at the island’s eastern end.',`A pool among the rocks at the eastern point, filled by the swell, where the islanders swim when the sea allows it. Of the valley behind it: ${q('pool')}.`],
    tedside:['Tedside','Tedside, the western side of the island.',`The other landing, used when the sea is wrong for Bounty Bay. The Bounty’s people came to this side first. ${q('tedside')}, they took the ship round to the other side.`],
    lookout:['The Lookout','The Lookout, the island’s north-western corner.',`Rosalind Young tells of a Saturday when the young people went ${q('lookout')} It is a sad story, and a true one: a young man named Daniel McCoy fell here, and died.`],
    grave:['John Adams’s grave','A plain white stone: John Adams’s grave.',`The last of the Bounty’s mutineers died in 1829. ${q('grave')} He is the only one of them whose grave is known.`],
    banyan:['The great banyan','A great banyan, its roots hanging to the ground.',`Rosalind Young writes of the island’s banyans, ${q('banyan')}`]
  };
  const KEY='athenaeum-pitcairn-places',NAMES=Object.keys(PLACES);
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  // Reads what the script wrote: a table, then the heights, the trees, and four maps of a byte each.
  function read(buffer){
    const n=new DataView(buffer).getUint32(0,true),info=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n))),size=info.nx*info.nz;let at=4+n;
    const heights=new Int16Array(buffer.slice(at,at+=size*2)),trees=new Uint16Array(buffer.slice(at,at+=info.trees*8)),bytes=()=>new Uint8Array(buffer.slice(at,at+=size));
    return {info,heights,trees,walk:bytes(),green:bytes(),shore:bytes(),light:bytes()}}

  // Everything here is let down to one muted key, that of an old hand-coloured print; k is how much of its own colour is kept.
  const grade=k=>`diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,${k})*vec3(1.02,.98,.94);`;

  window.createPitcairnLand=function({THREE,player,camera=null,canvasTexture,at,storage=null,search='',showNotice,openCard=null,playSample=null,analytics=null,figure=null,low=()=>false,isReducedMotion=()=>false,
    load=async src=>{const r=await fetch(src);if(!r.ok)throw Error(`${src}: ${r.status}`);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}}){
    let D=null,waiting=null,failed=false,root=null,U=null,grown=null,alive=[],marks=[],owned=[],own=t=>{owned.push(t);return t},lastGrow=[1e9,1e9],lastPlace=null,C=null,time=0,swing=null,deck=null;
    const solid=new Map(),found=new Set((()=>{try{return JSON.parse(storage?.getItem(KEY)||'[]').filter(k=>PLACES[k])}catch(e){return []}})());
    function use(buffer){D=read(buffer);const I=D.info;solid.clear();
      // What can be walked into: trunks, by the square of eight metres they stand in, and houses.
      for(let i=0;i<I.trees;i++){const [x,z,k,s]=tree(i),r=[.3,.22,.24,1.3,.3][k]*s;bump({x,z,r})}
      for(const [x,z,w,d,a] of I.houses)bump({x,z,w:w/2+.35,d:d/2+.35,c:Math.cos(a),s:Math.sin(a),r:Math.hypot(w,d)/2});return D}
    const bump=o=>{for(let i=Math.floor((o.x-o.r-.5)/8);i<=Math.floor((o.x+o.r+.5)/8);i++)for(let j=Math.floor((o.z-o.r-.5)/8);j<=Math.floor((o.z+o.r+.5)/8);j++){const k=i+','+j;if(!solid.has(k))solid.set(k,[]);solid.get(k).push(o)}return o};
    const tree=i=>[D.trees[i*4]/32+D.info.x0,D.trees[i*4+1]/32+D.info.z0,D.trees[i*4+2],D.trees[i*4+3]/1000];
    function fetchLand(){if(D||failed)return Promise.resolve(!!D);return waiting||(waiting=load(FILES.land).then(b=>{use(b);return true}).catch(e=>{failed=true;console.warn('Pitcairn’s land could not be fetched:',e?.message||e);return false}))}
    // The ground is what is drawn: the same two triangles to a square, so no foot sinks or floats.
    function corner(x,z){const I=D.info,u=clamp((x-I.x0)/I.step,0,I.nx-1.001),v=clamp((z-I.z0)/I.step,0,I.nz-1.001),i=Math.floor(u),j=Math.floor(v);return [j*I.nx+i,u-i,v-j]}
    function heightAt(x,z){const [k,u,v]=corner(x,z),n=D.info.nx,h=D.heights,a=h[k],b=h[k+1],c=h[k+n],d=h[k+n+1];return (u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v))/256}
    const map=(m,x,z)=>{const [k,u,v]=corner(x,z),n=D.info.nx;return (m[k]*(1-u)+m[k+1]*u)*(1-v)+(m[k+n]*(1-u)+m[k+n+1]*u)*v};
    const onLand=(x,z)=>{const I=D.info;return x>I.x0+2&&x<I.x0+(I.nx-1)*I.step-2&&z>I.z0+2&&z<I.z0+(I.nz-1)*I.step-2};
    function inside(x,z,r=0){for(const o of solid.get(Math.floor(x/8)+','+Math.floor(z/8))||[]){const dx=x-o.x,dz=z-o.z;if(o.w){const a=dx*o.c-dz*o.s,b=dx*o.s+dz*o.c;if(Math.abs(a)<o.w&&Math.abs(b)<o.d)return true}else if(dx*dx+dz*dz<(o.r+r*.6)**2)return true}return false}
    // The landing runs out over the water, and can be walked to its end.
    const onDeck=(x,z,r=0)=>{if(!deck)return false;const dx=x-deck.x,dz=z-deck.z,a=dx*deck.c-dz*deck.s,b=dx*deck.s+dz*deck.c;return Math.abs(a)<deck.w-r*.5&&b>deck.from&&b<deck.to-r};
    const floorAt=(x,z)=>onDeck(x,z)?Math.max(deck.y,heightAt(x,z)):heightAt(x,z);
    function open(x,z,r=.42){if(onDeck(x,z,r))return true;if(!onLand(x,z)||map(D.walk,x,z)<140)return false;return !inside(x,z,r)}

    // ---------- light ----------
    // Anything stood on the island: its own colours, the sun from one side and the sky from above, and the haze. `sway` moves leaves.
    function sunny(params={},{sway=0,name='',grain=name==='wood'||name==='solid'}={}){const m=own(new THREE.MeshBasicMaterial({vertexColors:true,...params}));
      m.onBeforeCompile=s=>{s.uniforms.uSun=U.sun;s.uniforms.uClose={value:U.close};s.uniforms.uTime=U.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;uniform float uTime;varying vec3 vSunny;varying vec3 vGrain;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vec3 sn=normal;vec3 so=vec3(0.);
          #ifdef USE_INSTANCING
            sn=mat3(instanceMatrix)*sn;so=instanceMatrix[3].xyz;
          #endif
          sn=normalize(mat3(modelMatrix)*sn);vGrain=position;float sd=dot(sn,uSun);vSunny=vec3(.60,.65,.71)*(.84+.26*sn.y)+vec3(1.04,.92,.70)*max(sd*.85+.15,0.);
          ${sway?`transformed.xz+=${sway.toFixed(3)}*position.y*vec2(sin(uTime*1.1+so.x*.7+so.z*.4),cos(uTime*.9+so.z*.6));`:''}`);
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSunny;varying vec3 vGrain;uniform sampler2D uClose;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vSunny;'+(grain?'float gr=texture2D(uClose,vec2(vGrain.x+vGrain.z*.7,vGrain.y+vGrain.z*.4)*.42).r*.6+texture2D(uClose,vec2(vGrain.z-vGrain.x*.6,vGrain.y*.5)*.13).r*.4-.5;diffuseColor.rgb*=clamp(1.+gr*2.2,.4,1.6);':'')+grade('.66'))};
      m.customProgramCacheKey=()=>'pitcairn-sunny-'+sway+name;return m}
    const quiet=m=>{m.raycast=()=>{};m.userData.noDetailCull=true;return m};
    const put=(geometry,material,name,x=0,y=0,z=0,parent=root)=>{const m=quiet(new THREE.Mesh(geometry,material));m.position.set(x,y,z);m.name='pitcairn-land-'+name;parent.add(m);return m};
    const picture=(src,ready)=>{try{new THREE.TextureLoader().load(src,t=>{if(!root)return t.dispose?.();t.colorSpace=THREE.SRGBColorSpace;own(t);ready(t)})}catch(e){}};

    // ---------- the ground, the sea and the sky ----------
    function layGround(){
      const I=D.info,S=24,W=(I.nx-1)*I.step,H=(I.nz-1)*I.step;
      // Close to, the painting is only two dots to a metre: earth, blades and small stones are laid over it.
      const close=own(canvasTexture((c,w,h)=>{let g=71;const r=()=>(g=g*16807%2147483647)/2147483647;c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const x=r()*w,y=r()*h,R=6+r()*26,v=r()>.5?255:0;for(const dx of [-w,0,w])for(const dy of [-h,0,h]){const f=c.createRadialGradient(x+dx,y+dy,1,x+dx,y+dy,R);f.addColorStop(0,`rgba(${v},${v},${v},.13)`);f.addColorStop(1,`rgba(${v},${v},${v},0)`);c.fillStyle=f;c.fillRect(x+dx-R,y+dy-R,R*2,R*2)}}
        for(let i=0;i<4200;i++){const x=r()*w,y=r()*h,v=r()>.5?235:20;c.strokeStyle=`rgba(${v},${v},${v},${.2+r()*.32})`;c.lineWidth=1+r()*2.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*16-8,y-4-r()*12);c.stroke()}for(let i=0;i<240;i++){const x=r()*w,y=r()*h,R=.8+r()*2.4;c.fillStyle='rgba(20,20,20,.35)';c.beginPath();c.arc(x+.8,y+.9,R,0,7);c.fill();c.fillStyle='rgba(205,205,205,.5)';c.beginPath();c.arc(x,y,R,0,7);c.fill()}},512,512));
      close.wrapS=close.wrapT=THREE.RepeatWrapping;close.colorSpace=THREE.NoColorSpace??'';U.close=close;
      const ground=own(new THREE.MeshBasicMaterial({color:U.dim}));picture(FILES.ground,t=>{t.anisotropy=low()?2:8;ground.map=t;ground.needsUpdate=true});
      ground.onBeforeCompile=s=>{s.uniforms.uClose={value:close};s.uniforms.uAcross={value:new THREE.Vector2(1/W,1/H)};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGround;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvGround=(modelMatrix*vec4(position,1.)).xyz-vec3(${at.x.toFixed(1)},${(at.y||0).toFixed(2)},${at.z.toFixed(1)});`);
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGround;uniform sampler2D uClose;uniform vec2 uAcross;').replace('#include <map_fragment>',`#include <map_fragment>
          {float far=length(vGround-cameraPosition+vec3(${at.x.toFixed(1)},0.,${at.z.toFixed(1)}));float near=1.-smoothstep(14.,70.,far);
          vec2 q=vGround.xz+vec2(vGround.y*.6,-vGround.y*.35),dx=dFdx(q),dy=dFdy(q);float most=far*.06+.01;if(!(length(dx)<most))dx=vec2(far*.003,0.);if(!(length(dy)<most))dy=vec2(0.,far*.003);
          float b=texture2DGradEXT(uClose,q.yx*.097,dx.yx*.097,dy.yx*.097).r-.5;vec2 wob=vec2(b,-b)*.0035;
          #ifdef USE_MAP
            diffuseColor.rgb=diffuse*texture2DGradEXT(map,vMapUv+wob,dx*vec2(uAcross.x,-uAcross.y),dy*vec2(uAcross.x,-uAcross.y)).rgb;
          #endif
          float a=far<70.?texture2DGradEXT(uClose,q*.43,dx*.43,dy*.43).r-.5:0.,c=${low()?'b*.6':'texture2D(uClose,q*.021).r-.5'};
          float g=a*2.1*near+b*1.7*(.45+.55*near)+c*1.5;diffuseColor.rgb*=clamp(1.+g,.35,1.7);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,.98,.72),clamp(b*2.+c*2.2,0.,1.)*.6);
          ${grade('.62')}diffuseColor.rgb+=vec3(.006,.007,.006);}`)};
      const drawn=Float32Array.from(D.heights,(h,k)=>{const x=I.x0+k%I.nx*I.step,z=I.z0+Math.floor(k/I.nx)*I.step;/* a little under the square's own slabs */return h/256-(Math.abs(x)<12.6&&z>-7.3&&z<6.5?.12:0)}),chunks=grown.chunks=new Map();
      for(let j=0;j<I.nz-1;j+=S)for(let i=0;i<I.nx-1;i+=S){const w=Math.min(S,I.nx-1-i),h=Math.min(S,I.nz-1-j),P=[],T=[],X=[],at_=new Map();let dry=false;
        for(let b=0;b<=h;b++)for(let a=0;a<=w;a++){const k=(j+b)*I.nx+i+a,y=D.heights[k]/256;if(y>-1.4)dry=true;P.push((a-w/2)*I.step,drawn[k],(b-h/2)*I.step);T.push((i+a)*I.step/W,1-(j+b)*I.step/H)}
        if(!dry)continue;for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=b*(w+1)+a,m=k+w+1;at_.set(b*w+a,X.length);if([k,k+1,m,m+1].every(n=>P[n*3+1]<-1.4)){at_.delete(b*w+a);continue}X.push(k,m,k+1,k+1,m,m+1)}
        const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(X);g.computeBoundingSphere();put(g,ground,'ground',I.x0+(i+w/2)*I.step,0,I.z0+(j+h/2)*I.step);chunks.set(`${i/S},${j/S}`,{g,w,at:at_})}
      // Under the reader's feet the ground is laid in smaller squares: where a wide one runs from before the eye to behind it, some
      // machines lose its painting and leave it blank. The wide squares there are folded away for as long as the small ones lie in them.
      {const E=4,F=6,n=E*F,V=n+1,p=new Float32Array(V*V*3),t=new Float32Array(V*V*2),X=[],small=own(new THREE.BufferGeometry());for(let b=0;b<n;b++)for(let a=0;a<n;a++){const k=b*V+a,m=k+V;X.push(k,m,k+1,k+1,m,m+1)}
      small.setAttribute('position',new THREE.BufferAttribute(p,3));small.setAttribute('uv',new THREE.BufferAttribute(t,2));small.setIndex(X);const patch=put(small,ground,'underfoot');patch.frustumCulled=false;let lain=null,folded=[];
      grown.underfoot=(x,z)=>{const i0=Math.round((x-I.x0)/I.step)-E/2,j0=Math.round((z-I.z0)/I.step)-E/2,key=i0+','+j0;if(key===lain)return;lain=key;for(const [g,o,was] of folded){g.index.array.set(was,o);g.index.needsUpdate=true}folded=[];
        for(let j=j0;j<j0+E;j++)for(let i=i0;i<i0+E;i++){const c=chunks.get(`${Math.floor(i/S)},${Math.floor(j/S)}`),o=c?.at.get((j%S)*c.w+i%S);if(o==null)continue;folded.push([c.g,o,c.g.index.array.slice(o,o+6)]);c.g.index.array.fill(0,o,o+6);c.g.index.needsUpdate=true}
        for(let b=0;b<V;b++)for(let a=0;a<V;a++){const u=Math.max(0,Math.min(I.nx-1.001,i0+a/F)),v=Math.max(0,Math.min(I.nz-1.001,j0+b/F)),i=Math.floor(u),j=Math.floor(v),k=j*I.nx+i,f=u-i,h=v-j,q=drawn[k],r=drawn[k+1],s=drawn[k+I.nx],w=drawn[k+I.nx+1],e=b*V+a;
          p[e*3]=I.x0+u*I.step-x;p[e*3+1]=f+h<1?q+(r-q)*f+(s-q)*h:w+(s-w)*(1-f)+(r-w)*(1-h);p[e*3+2]=I.z0+v*I.step-z;t[e*2]=u*I.step/W;t[e*2+1]=1-v*I.step/H}
        patch.position.set(x,0,z);small.attributes.position.needsUpdate=small.attributes.uv.needsUpdate=true}}
      // The sea, with surf where the shore is near, as far as the haze.
      const shore=own(new THREE.DataTexture(D.shore,I.nx,I.nz,THREE.RedFormat));shore.minFilter=shore.magFilter=THREE.LinearFilter;shore.unpackAlignment=1;shore.needsUpdate=true;
      const sea=own(new THREE.ShaderMaterial({uniforms:{uTime:U.time,uSun:U.sun,uHaze:U.haze,uGlow:U.glow,uDim:{value:U.dimTo},uShore:{value:shore},uBox:{value:new THREE.Vector4(I.x0-I.step/2,I.z0-I.step/2,I.nx*I.step,I.nz*I.step)},uNoise:{value:close}},
        vertexShader:'varying vec3 vP;varying vec3 vW;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:`uniform float uTime,uDim;uniform vec3 uSun,uHaze,uGlow;uniform sampler2D uShore,uNoise;uniform vec4 uBox;varying vec3 vP;varying vec3 vW;
          void main(){vec3 v=vW-cameraPosition;float d=length(v);v/=d;vec2 p=vP.xz;vec2 uv=(p-uBox.xy)/uBox.zw;float s=0.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)s=texture2D(uShore,uv).r;float off=(128./255.-s)*255./4.;
            float a=texture2D(uNoise,p*.031+vec2(uTime*.011,uTime*.006)).r,b=texture2D(uNoise,p*.0117-vec2(uTime*.004,uTime*.007)).r,c=texture2D(uNoise,p*.14+vec2(-uTime*.02,uTime*.028)).r;
            float near=1.-smoothstep(20.,220.,d);vec3 n=normalize(vec3((a-.5)*.9+(c-.5)*.8*near,1.9+d*.004,(b-.5)*.9+(c-.5)*.6*near));
            float fres=pow(1.-max(dot(-v,n),0.),4.);vec3 deep=mix(vec3(.022,.095,.14),vec3(.032,.115,.15),b);vec3 col=mix(deep,vec3(.055,.20,.20),exp(-max(off,0.)/5.5));
            vec3 r=reflect(v,n);float toSun=pow(max(dot(normalize(vec3(r.x,abs(r.y),r.z)),uSun),0.),1.);vec3 air=mix(uHaze*.72,uGlow,pow(toSun,5.));col=mix(col,air,clamp(fres*.85,0.,.8));col+=uGlow*(pow(toSun,260.)*2.2+pow(toSun,26.)*.2);
            float w=sin(off*1.15+uTime*.8+a*7.)*.5+.5;float foam=smoothstep(7.,0.,off)*smoothstep(.62,.95,w*.55+c*.45+.16*smoothstep(3.,0.,off))+smoothstep(1.5,.15,off+(c-.5)*1.6);foam*=step(.004,s);col=mix(col,vec3(.72,.76,.74),clamp(foam,0.,1.)*.86);
            col*=uDim;float f=1.-exp(-d*d*.0000013);col=mix(col,mix(uHaze,uGlow,pow(max(dot(normalize(vec3(v.x,.05,v.z)),normalize(vec3(uSun.x,.05,uSun.z))),0.),6.)*.55)*uDim,clamp(f,0.,1.));
            gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
      const g=own(new THREE.CircleGeometry(1400,72));g.rotateX(-Math.PI/2);grown.sea=put(g,sea,'sea');
      // The sky goes with the reader, and a skirt of haze under it.
      const P=[],T=[],X=[],A=48,B=20;for(let b=0;b<=B;b++)for(let a=0;a<=A;a++){const v=b/B,el=(Math.pow(v,1.7)*92-2)*Math.PI/180,t=a/A*Math.PI*2,R=1300;P.push(Math.sin(t)*Math.cos(el)*R,Math.sin(el)*R,Math.cos(t)*Math.cos(el)*R);T.push(a/A,v)}for(let b=0;b<B;b++)for(let a=0;a<A;a++){const k=b*(A+1)+a;X.push(k,k+A+1,k+1,k+1,k+A+1,k+A+2)}
      const dome=own(new THREE.BufferGeometry());dome.setAttribute('position',new THREE.Float32BufferAttribute(P,3));dome.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));dome.setIndex(X);
      const air=own(new THREE.MeshBasicMaterial({color:U.haze.value.clone().multiplyScalar(U.dimTo),side:THREE.DoubleSide,fog:false,depthWrite:false}));picture(FILES.sky,t=>{t.wrapS=THREE.RepeatWrapping;air.map=t;air.color.set(U.dim);air.needsUpdate=true});
      grown.sky=put(dome,air,'sky');grown.sky.renderOrder=-10;grown.sky.frustumCulled=false}

    // ---------- what grows ----------
    // A sheet of leaves, drawn once: a spray of broad leaves, a palm's frond, a pandanus blade; and, for far off, each tree whole.
    function leaves(){return own(canvasTexture((c,W,H)=>{let g=1773;const r=(a=0,b=1)=>a+(b-a)*((g=g*16807%2147483647)/2147483647),u=W/4;c.clearRect(0,0,W,H);
      const leaf=(x,y,l,w,a,col)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();c.strokeStyle='rgba(20,26,10,.35)';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(l*.92,0);c.stroke();c.restore()};
      // broad leaves, dark behind and lit in front
      for(let i=0;i<330;i++){const t=i/330,a=r(0,7),R=Math.sqrt(r())*u*.4,v=60+t*70+r(-14,14);leaf(u*.5+Math.cos(a)*R,u*.5+Math.sin(a)*R*.92,r(17,32),r(5,9),r(0,7),`rgb(${v*.78|0},${v|0},${v*.42|0})`)}
      // a frond, root at the left
      c.strokeStyle='#7f7a42';c.lineWidth=4;c.beginPath();c.moveTo(u,u*.5);c.lineTo(u*2-6,u*.5);c.stroke();for(let i=0;i<46;i++)for(const s of [-1,1]){const x=u+10+i*(u-26)/46,l=u*(.14+.33*Math.sin(Math.PI*(.12+.83*i/46))),v=92+r(-20,26);leaf(x,u*.5,l,3.4,s*(1.15-.55*i/46)+r(-.07,.07),`rgb(${v*.86|0},${v|0},${v*.44|0})`)}
      // a blade of pandanus, and a sprig of fern
      const f=c.createLinearGradient(0,u*.36,0,u*.64);f.addColorStop(0,'#5c6e36');f.addColorStop(.5,'#8d9a55');f.addColorStop(1,'#4c5c2e');c.fillStyle=f;c.beginPath();c.moveTo(u*2,u*.44);c.lineTo(u*2.6,u*.4);c.lineTo(u*3-3,u*.5);c.lineTo(u*2.6,u*.6);c.lineTo(u*2,u*.56);c.fill();
      for(let i=0;i<11;i++){const a=-Math.PI/2+(i-5)*.27+r(-.05,.05),l=u*r(.62,.86);for(let j=2;j<17;j++){const t=j/17,x=u*3.5+Math.cos(a)*l*t*.62,y=u*.97+Math.sin(a)*l*t+t*t*u*.16*Math.abs(i-5)/5;for(const s of [-1,1]){const v=66+t*44+r(-10,12);leaf(x,y,u*.1*(1-t*.75),3.2,a+s*1.2,`rgb(${v*.8|0},${v|0},${v*.4|0})`)}}}
      // whole trees: broad-leaved, palm, pandanus, pine, on their feet at the bottom of each square
      const y0=u,foot=y0+u-4;const trunk=(x,h,w,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-w,foot);c.lineTo(x-w*.45,foot-h);c.lineTo(x+w*.45,foot-h);c.lineTo(x+w,foot);c.fill()};
      trunk(u*.5,u*.5,7,'#4d4030');for(let i=0;i<620;i++){const t=i/620,a=r(0,7),R=Math.sqrt(r()),x=u*.5+Math.cos(a)*R*u*.4,y=foot-u*.6+Math.sin(a)*R*u*.31,v=50+t*48-(y-(foot-u*.6))/u*90+r(-12,12);leaf(x,y,r(9,17),r(4,7),r(0,7),`rgb(${v*.78|0},${v|0},${v*.42|0})`)}
      trunk(u*1.5,u*.66,4,'#6b5b46');for(let i=0;i<13;i++){const a=-Math.PI*(i/12)*1.16+.25,l=u*r(.3,.38),x=u*1.5,y=foot-u*.67;for(let j=1;j<26;j++){const t=j/26,X=x+Math.cos(a)*l*t,Y=y+Math.sin(a)*l*t*.85+t*t*u*.17,v=80+r(-22,24);c.strokeStyle=`rgb(${v*.86|0},${v|0},${v*.42|0})`;c.lineWidth=2;c.beginPath();c.moveTo(X,Y);c.lineTo(X+r(-3,3),Y+u*.085*Math.sin(Math.PI*(.15+t*.8)));c.stroke()}}
      trunk(u*2.5,u*.44,5,'#6a5a48');for(const [dx,h] of [[-.17,.5],[.02,.68],[.19,.54]]){const X=u*(2.5+dx),Y=foot-u*h;c.strokeStyle='#5f5140';c.lineWidth=5;c.beginPath();c.moveTo(u*2.5,foot-u*.36);c.lineTo(X,Y);c.stroke();for(let i=0;i<34;i++){const a=r(0,Math.PI*2),l=u*r(.13,.21),v=74+r(-18,30)-Math.sin(a)*16;c.strokeStyle=`rgb(${v*.88|0},${v|0},${v*.5|0})`;c.lineWidth=2.6;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+Math.cos(a)*l*.7,Y+Math.sin(a)*l*.7-u*.03,X+Math.cos(a)*l,Y+Math.sin(a)*l+u*.05);c.stroke()}}
      trunk(u*3.5,u*.93,5,'#4c4032');for(let k=0;k<13;k++){const y=foot-u*(.14+.062*k),w=u*.25*(1-k/13.5);for(let i=0;i<30;i++){const t=r(-1,1),v=44+r(0,34)+(t<0?0:10);c.strokeStyle=`rgb(${v*.75|0},${v|0},${v*.6|0})`;c.lineWidth=2.4;c.beginPath();c.moveTo(u*3.5+t*w*.4,y);c.lineTo(u*3.5+t*w,y-u*.02+Math.abs(t)*u*.012);c.stroke()}}},1024,512))}
    // Cards of leaves gathered into one shape: each card a corner, two sides and its square of the sheet. Normals point out from `middle`.
    function cards(){const P=[],N=[],T=[],Q=[],X=[];return {
      card(o,a,b,cell,middle,shade=1,bend=0){const n=bend?4:1,k=P.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=1;j++){const t=i/n,p=[0,1,2].map(m=>o[m]+a[m]*t+b[m]*(j-.5)-(m===1?bend*t*t:0)),d=p.map((v,m)=>v-middle[m]),l=Math.hypot(...d)||1;P.push(...p);N.push(...d.map(v=>v/l));T.push((cell[0]+.004+(cell[2]-.008)*t),1-(cell[1]+cell[3]*(1-j)));Q.push(shade,shade,shade)}
        for(let i=0;i<n;i++){const m=k+i*2;X.push(m,m+2,m+1,m+1,m+2,m+3)}},
      done(){const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Q,3));g.setIndex(X);return g}}}
    const kit=()=>C.kit();
    // A great rock: rounded and split by the weather, with no flat faces to it. sx, sy and sz are how far it goes each way.
    function rock(k,x,y,z,sx,sy,sz,colour,{seed=x*7+z,n=26,moss=.4}={}){const c=new THREE.Color(colour),N=C.noise;return k.grid(n,Math.round(n*.62),(u,v)=>{const a=u*Math.PI*2,b=(v-.5)*Math.PI,d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],w=1+.26*N(d[0]*1.3+seed,d[1]*1.6,d[2]*1.3)+.13*N(d[0]*3+seed,d[1]*4.2,d[2]*3)+.06*N(d[0]*7,d[1]*10+seed,d[2]*7);return [x+d[0]*w*sx,y+d[1]*w*sy,z+d[2]*w*sz]},
      (u,v,p)=>{const t=.8+.42*N(p[0]*1.1+seed,p[1]*2.6,p[2]*1.1)+.24*N(p[0]*4,p[1]*8,p[2]*4+seed),g=moss*smooth(.62,.95,v+.2*N(p[0],p[1]+seed,p[2]));return [c.r*t*(1-g)+.07*g,c.g*t*(1-g)+.085*g,c.b*t*(1-g)+.03*g]},{round:true,plain:true})}
    const plain=k=>{const g=own(k.geometry());g.clearGroups?.();return g};
    function growAll(){
      const sheet=leaves();sheet.anisotropy=4;const leafy=sunny({map:sheet,alphaTest:.42,side:THREE.DoubleSide,color:U.dim},{sway:.012,name:'leaf'}),wood=sunny({color:U.dim},{name:'wood'});grown.wood=wood;
      let g=811;const r=(a=0,b=1)=>a+(b-a)*((g=g*16807%2147483647)/2147483647),cell=[[0,0,.25,.5],[.25,0,.25,.5],[.5,0,.25,.5],[.75,0,.25,.5]];
      // A broad-leaved tree: a forked trunk and a crown of sprays.
      const oak=cards(),bark=kit();bark.pole([[0,-.4,0],[.05,.9,.03],[-.04,1.7,.05],[.03,2.5,0]],v=>.2*(1-.55*v),{sides:6,colour:0x5c4c3a});for(let i=0;i<4;i++){const a=i*1.6+.4;bark.pole([[0,1.5+.2*i,0],[Math.cos(a)*.6,2.3+.1*i,Math.sin(a)*.6],[Math.cos(a)*1.15,2.9+.12*i,Math.sin(a)*1.15]],v=>.09*(1-.6*v),{sides:4,colour:0x54452f})}
      for(let i=0;i<17;i++){const a=i*2.4,h=(i+.5)/17,R=1.45*Math.sqrt(1-Math.pow(h*1.5-.62,2)*.86)*(.72+.3*(i%3)/2),o=[Math.cos(a)*R,2.35+1.7*h,Math.sin(a)*R],t=r(0,6.3),s=r(1.5,2.05),x=[Math.cos(t)*s,r(-.35,.35)*s,Math.sin(t)*s],y=[r(-.25,.25)*s,s*.86,r(-.25,.25)*s];oak.card([0,1,2].map(m=>o[m]-x[m]/2),x,y,cell[0],[0,2.5,0],.74+.36*h)}
      // A coconut palm, and a pandanus on its props.
      const palm=cards(),stem=kit();stem.pole([[0,-.4,0],[.12,1.6,0],[.38,3.4,0],[.8,5.1,0]],v=>.17-.07*v+.06*Math.pow(1-v,8),{sides:6,colour:(u,v)=>{const k=v*24%1<.3?.66:1;return [.235*k,.18*k,.12*k]}});for(let i=0;i<15;i++){const a=i*2.4,up=i<5?.95:i<10?.4:-.25,l=2.35;palm.card([.8,5.08,0],[Math.cos(a)*l,up*l*.62,Math.sin(a)*l],[-Math.sin(a)*1.5,.12,Math.cos(a)*1.5],cell[1],[.8,4.3,0],i<5?1.1:.92,1.15+.3*(i%3))}
      const pand=cards(),prop=kit();prop.pole([[0,.5,0],[.03,1.3,0],[-.02,1.8,.02]],.1,{sides:5,colour:0x6d5f4c});for(let i=0;i<6;i++){const a=i*1.05;prop.pole([[0,.95,0],[Math.cos(a)*.3,.45,Math.sin(a)*.3],[Math.cos(a)*.46,-.35,Math.sin(a)*.46]],.035,{sides:4,colour:0x75664f})}
      for(const [x,y,z] of [[-.75,2.5,.2],[.1,3.0,-.15],[.8,2.6,.35],[.05,2.4,-.85]]){prop.pole([[0,1.6,0],[x*.5,(1.7+y)/2,z*.5],[x,y,z]],.07,{sides:4,colour:0x6d5f4c});for(let i=0;i<11;i++){const a=i*2.4,l=r(.95,1.2),up=.75-.11*i;pand.card([x,y,z],[Math.cos(a)*l,up*l,Math.sin(a)*l],[-Math.sin(a)*.6,0,Math.cos(a)*.6],cell[2],[x,y-.6,z],.8+.03*i,.55)}}
      const fern=cards();for(let i=0;i<3;i++){const a=i*1.05;fern.card([-Math.cos(a)*.6,.42,-Math.sin(a)*.6],[Math.cos(a)*1.2,0,Math.sin(a)*1.2],[0,1.0,0],cell[3],[0,-.7,0],.95)}
      const blades=kit();for(let i=0;i<9;i++){const a=i*2.4;blades.blade([Math.cos(a)*.09,-.03,Math.sin(a)*.09],[Math.cos(a)*.45,1.1,Math.sin(a)*.45],.34+.2*r(),.014,.25,0x4a5228,0x8b8450,1)}
      const pool=(geometry,material,count,name)=>{const m=quiet(new THREE.InstancedMesh(geometry,material,count));m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));m.name='pitcairn-land-'+name;root.add(m);return m},k=low()?.55:1,n=v=>Math.round(v*k);
      grown.kinds=[{cap:n(70),far:34,parts:[pool(plain(bark),wood,n(70),'trunks'),pool(oak.done(),leafy,n(70),'crowns')]},{cap:n(22),far:44,parts:[pool(plain(stem),wood,n(22),'stems'),pool(palm.done(),leafy,n(22),'fronds')]},{cap:n(26),far:34,parts:[pool(plain(prop),wood,n(26),'props'),pool(pand.done(),leafy,n(26),'pandanus')]}];
      grown.under=[{step:1.7,reach:21,cap:n(330),size:[.55,1.25],chance:.62,part:pool(fern.done(),leafy,n(330),'ferns')},{step:.62,reach:12,cap:n(900),size:[.55,1.25],chance:.86,part:pool(plain(blades),sunny({side:THREE.DoubleSide,color:U.dim},{sway:.03,name:'grass'}),n(900),'grass')}];
      grown.pines=[];for(let i=0;i<D.info.trees;i++){const t=tree(i);if(t[2]===3)grown.banyans=[...grown.banyans||[],t]}
      // Every tree on the island as a small picture of itself, turned to the reader; those near enough to be real stand aside for them.
      const list=[];for(let i=0;i<D.info.trees;i++){const t=tree(i);if(t[2]!==3)list.push(t)}
      const far=own(new THREE.InstancedBufferGeometry());far.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));far.setIndex([0,1,2,0,2,3]);const O=new Float32Array(list.length*4),K=new Float32Array(list.length*2);
      list.forEach(([x,z,k,s],i)=>{O.set([x,heightAt(x,z)-.15,z,s*[4.9,7.2,4.1,0,9.5][k]],i*4);K.set([k===4?3:k,.5+map(D.light,x,z)/190],i*2)});far.setAttribute('tree',new THREE.InstancedBufferAttribute(O,4));far.setAttribute('kind',new THREE.InstancedBufferAttribute(K,2));far.instanceCount=list.length;
      grown.near={value:[0,1,2].map(()=>new THREE.Vector3(1e6,1e6,0))};
      const m=own(new THREE.ShaderMaterial({uniforms:{uMap:{value:sheet},uNear:grown.near,uFog:{value:new THREE.Color()},uThick:{value:0},uDim:{value:U.dimTo}},side:THREE.DoubleSide,
        vertexShader:`attribute vec4 tree;attribute vec2 kind;uniform vec3 uNear[3];varying vec2 vUv;varying float vLit;varying float vD;void main(){vec3 o=(modelMatrix*vec4(tree.xyz,1.)).xyz;vec2 d=normalize(cameraPosition.xz-o.xz);int k=int(kind.x+.5);vec3 n=k==0?uNear[0]:k==1?uNear[1]:k==2?uNear[2]:vec3(1e6,1e6,0.);float s=distance(tree.xz,n.xy)<n.z?0.:tree.w;
          float f=fract(sin(dot(tree.xz,vec2(12.9,78.2)))*43758.5);vec3 p=o+vec3(d.y,0.,-d.x)*position.x*s*(f>.5?1.:-1.)+vec3(0.,position.y*s,0.);vUv=vec2((kind.x+.004+(position.x+.5)*.992)*.25,position.y*.498);vLit=kind.y*(.92+.18*f);vec4 v=viewMatrix*vec4(p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
        fragmentShader:'uniform sampler2D uMap;uniform vec3 uFog;uniform float uThick,uDim;varying vec2 vUv;varying float vLit;varying float vD;void main(){vec4 c=texture2D(uMap,vUv);if(c.a<.4)discard;vec3 q=c.rgb*vLit*vec3(1.06,1.,.88)*uDim;q=mix(q,uFog,1.-exp(-uThick*uThick*vD*vD));gl_FragColor=vec4(q,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
      const f=quiet(new THREE.Mesh(far,m));f.frustumCulled=false;f.name='pitcairn-land-far';root.add(f);grown.far=f;
      grown.cells=new Map();list.forEach(t=>{const key=Math.floor(t[0]/16)+','+Math.floor(t[1]/16);if(!grown.cells.has(key))grown.cells.set(key,[]);grown.cells.get(key).push(t)})}
    // The trees, ferns and grass about the reader are set out afresh each time they have gone a few steps.
    const M=new THREE.Matrix4(),P3=new THREE.Vector3(),Q4=new THREE.Quaternion(),S3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),INK=new THREE.Color();
    const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
    function around(x,z){
      const near=[[],[],[]];for(let i=Math.floor((x-46)/16);i<=Math.floor((x+46)/16);i++)for(let j=Math.floor((z-46)/16);j<=Math.floor((z+46)/16);j++)for(const t of grown.cells.get(i+','+j)||[])if(t[2]<3){const d=Math.hypot(t[0]-x,t[1]-z);if(d<grown.kinds[t[2]].far)near[t[2]].push([d,t])}
      grown.kinds.forEach((kind,k)=>{const l=near[k].sort((a,b)=>a[0]-b[0]),n=Math.min(l.length,kind.cap),R=l.length>n?(l[n-1][0]+l[n][0])/2:kind.far;grown.near.value[k].set(x,z,R);
        for(let i=0;i<n;i++){const [tx,tz,,s]=l[i][1],lit=.5+map(D.light,tx,tz)/210;M.compose(P3.set(tx,heightAt(tx,tz),tz),Q4.setFromAxisAngle(UP,hash(tx,tz)*6.283),S3.set(s,s*(.88+.3*hash(tz,tx)),s));INK.setRGB(lit*(.92+.16*hash(tx,3)),lit,lit*(.86+.2*hash(3,tz)));for(const p of kind.parts){p.setMatrixAt(i,M);p.setColorAt(i,INK)}}
        for(const p of kind.parts){p.count=n;p.instanceMatrix.needsUpdate=true;p.instanceColor.needsUpdate=true}});
      for(const u of grown.under){let n=0;const c=Math.floor(x/u.step),d=Math.floor(z/u.step),w=Math.ceil(u.reach/u.step),part=u.part;
        for(let ring=0;ring<=w&&n<u.cap;ring++)for(let i=-ring;i<=ring&&n<u.cap;i++)for(let j=-ring;j<=ring&&n<u.cap;j+=Math.abs(i)===ring?1:Math.max(1,ring*2)){const a=c+i,b=d+j,px=(a+hash(a,b))*u.step,pz=(b+hash(b+7,a))*u.step;if(!onLand(px,pz)||Math.abs(px)<13&&pz>-7.6&&pz<6.8)continue;if(inside(px,pz))continue;const thick=map(D.green,px,pz)/255;if(hash(a+3,b+5)>thick*u.chance)continue;
          const s=u.size[0]+(u.size[1]-u.size[0])*hash(a,b+9),fade=smooth(u.reach,u.reach*.72,Math.hypot(px-x,pz-z));if(fade<.05)continue;const lit=.5+map(D.light,px,pz)/200;M.compose(P3.set(px,heightAt(px,pz)-.03,pz),Q4.setFromAxisAngle(UP,hash(b,a)*6.283),S3.set(s,s*fade,s));part.setMatrixAt(n,M);part.setColorAt(n,INK.setRGB(lit*(.95+.2*hash(a,1)),lit,lit*.88));n++}
        part.count=n;part.instanceMatrix.needsUpdate=true;part.instanceColor.needsUpdate=true}}

    // ---------- what people have made, and what is to be found ----------
    const mark=(o,data)=>{delete o.raycast;o.userData={reach:6.4,...data};marks.push(o);return o};
    // A kit's shapes stood at a place on the ground, turned about; all of it answers with one card.
    function stand(k,name,x,z,yaw=0,data=null,y=heightAt(x,z)){const m=put(plain(k),grown.solid,name,x,y,z);m.rotation.y=yaw;if(data)mark(m,data);return m}
    const cardFor=key=>({type:'pitcairn-place',place:key,title:PLACES[key][0],author:PLACES[key][1],action:'READ'});
    const placard=(lines,w,h,{back='#3a3026',ink='#cdbf9c',size=40}={})=>own(new THREE.MeshBasicMaterial({map:own(canvasTexture((c,W,H)=>{c.fillStyle=back;c.fillRect(0,0,W,H);let g=17;const r=()=>(g=g*16807%2147483647)/2147483647;for(let i=0;i<160;i++){c.fillStyle=r()>.5?'rgba(0,0,0,.12)':'rgba(255,240,210,.05)';c.fillRect(r()*W-50,r()*H,40+r()*260,1+r()*2)}c.fillStyle=ink;c.textAlign='center';lines.forEach(([t,s=1,style='bold'],i)=>{c.font=`${style} ${size*s}px Georgia`;c.fillText(t,W/2,H*(i+.5)/lines.length+size*s*.34,W-24)})},w,h)),color:U.dim}));
    function* build(){
      const I=D.info,solidM=grown.solid=sunny({side:THREE.DoubleSide,color:U.dim},{name:'solid'}),bits=[];
      // Houses: boards and a veranda under an iron roof; three sorts, each drawn once and stood many times.
      const sorts=[[0x8e8c7c,0x57291f],[0x76827d,0x4c524f],[0x8f7c5f,0x3f4b40]].map(([wall,roof],v)=>{const k=kit(),w=1,d=1,h=2.35;const tone=(hex,by)=>{const c=new THREE.Color(hex);return [c.r*by,c.g*by,c.b*by]};
        const side=(a,b,n)=>k.grid(n,12,(u,t)=>[a[0]+(b[0]-a[0])*u,t*h,a[1]+(b[1]-a[1])*u],(u,t)=>tone(wall,(Math.round(t*12)%2?.9:1.03)),{plain:true});side([-w/2,-d/2],[w/2,-d/2],1);side([w/2,-d/2],[w/2,d*.22],1);side([w/2,d*.22],[-w/2,d*.22],1);side([-w/2,d*.22],[-w/2,-d/2],1);
        for(const s of [-1,1])k.grid(14,2,(u,t)=>[(u-.5)*1.14,h-.12+t*1.05+.012*Math.sin(u*70),s*(d*.62)*(1-t)],(u,t)=>tone(roof,.86+.2*Math.abs(Math.sin(u*31+v))-.12*(1-t)),{plain:true});for(const s of [-1,1])k.grid(1,1,(u,t)=>t?[s*w*.5,h+.86,0]:[s*w*.5,h-.02,(u-.5)*d*1.05],()=>tone(wall,.95),{plain:true});
        const pane=(x,z,ww,y,hh,face)=>{for(const [g,col,e] of [[.05,0x989180,.012],[0,0x1e2624,.02]])k.grid(1,1,(u,t)=>face?[x+(face*e),y+(t-.5)*(hh+g*2),z+(u-.5)*(ww+g)]:[x+(u-.5)*(ww+g),y+(t-.5)*(hh+g*2),z+e],()=>tone(col,1),{plain:true})};pane(-.28,d*.22,.2,1.35,.95);pane(.28,d*.22,.2,1.35,.95);pane(0,d*.22,.17,1.05,2);pane(w/2,-.12,.26,1.35,.95,1);pane(-w/2,-.12,.26,1.35,.95,-1);
        for(const x of [-.46,-.16,.16,.46])k.grid(4,1,(u,t)=>[x+Math.cos(u*6.283)*.014,t*(h-.1),d*.53+Math.sin(u*6.283)*.02],()=>tone(0x928b78,1),{plain:true});k.grid(6,1,(u,t)=>[(u-.5)*1.02,.1,d*.22+t*d*.34],u=>tone(0x7a6850,Math.round(u*6)%2?.9:1.05),{plain:true});for(const y of [.5,.92])k.grid(1,1,(u,t)=>[(u-.5)*.94,y+t*.05,d*.535],()=>tone(0x928b78,1),{plain:true});return plain(k)});
      sorts.forEach((g,v)=>{const mine=I.houses.filter((h,i)=>i%3===v),m=quiet(new THREE.InstancedMesh(g,solidM,mine.length));mine.forEach(([x,z,w,d,a],i)=>{const lit=.62+map(D.light,x,z)/260;M.compose(P3.set(x,heightAt(x,z)-.05,z),Q4.setFromAxisAngle(UP,a+(z<-30?0:Math.PI)),S3.set(w,1,d));m.setMatrixAt(i,M);m.setColorAt(i,INK.setRGB(lit,lit,lit))});m.computeBoundingSphere?.();m.name='pitcairn-land-houses';root.add(m)});
      yield;
      // Signposts where the ways part: a board to each way, with the places it leads to and how far they are.
      const post=kit();post.pole([[0,-.3,0],[.01,1.2,.01],[0,2.55,0]],.055,{sides:7,colour:0x5b4a37});const postG=plain(post);
      for(const [x,z,arms,home] of I.signs){const y=heightAt(x,z),whole=new THREE.Group();root.add(whole);(grown.signs??=[]).push([whole,x,z]);put(postG,solidM,'post',x,y,z,whole);bump({x,z,r:.12});const sorted=[...arms].sort((a,b)=>a[1][0][1]-b[1][0][1]);if(home!=null&&!sorted.some(a=>{if(Math.abs(Math.atan2(Math.sin(a[0]-home),Math.cos(a[0]-home)))<.5){a[2]=true;return true}return false}))sorted.push([home,[],true]);
        sorted.forEach(([a,to,square],i)=>{const say=[...square?['Adamstown, the square']:[],...to.slice(0,square?2:3).map(([k,m])=>`${PLACES[k][0]}, ${m} m`)];const w=1.75,h=.15*say.length+.09,g=new THREE.Group();g.position.set(x,y+2.35-.02-sorted.slice(0,i).reduce((s,q)=>s+.16*(Math.min(q[1].length,q[2]?2:3)+(q[2]?1:0))+.12,0)-h/2,z);g.rotation.y=a-Math.PI/2;whole.add(g);
          const face=placard(say.map(t=>[t,1,'bold']),512,Math.round(512*h/w),{size:34});for(const s of [1,-1]){const m=put(own(new THREE.PlaneGeometry(w,h)),face,'arm',w/2+.06,0,s*.022,g);if(s<0)m.rotation.y=Math.PI;mark(m,{type:'pitcairn-post',title:'A signpost',author:say.join('  ·  '),action:'READ'})}const b=kit();b.plank(w/2+.04,0,0,w+.12,h+.03,.036,{colour:0x4d3e2d,wear:.008});put(plain(b),solidM,'arm-back',0,0,0,g)})}
      const spot=k=>I.spots[k],toward=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
      yield;
      // Bounty Bay: a stone landing, two boat sheds, longboats drawn up.
      {const [x,z]=spot('landing'),sea=toSea(x,z),k=kit(),y0=heightAt(x,z);const dx=Math.sin(sea),dz=Math.cos(sea);let e=4;while(e<34&&map(D.shore,x+dx*e,z+dz*e)>124)e++;
        for(let i=0;i<9;i++)for(const s of [-.9,0,.9])k.plank(s,.62+.02*(i%2),-1+i*1.15,.88,.5,1.12,{colour:[0x5f5c57,0x6a665f,0x555350][(i+s*2+4)%3|0],wear:.02});for(const s of [-1.2,1.2])for(const i of [1,4,7])k.pole([[s,-1.4,i*1.15],[s,1.5,i*1.15]],.085,{sides:6,colour:0x54452f});
        const jx=x+dx*(e-1.5),jz=z+dz*(e-1.5);stand(k,'jetty',jx,jz,sea,cardFor('landing'),0);deck={x:jx,z:jz,c:dz,s:dx,w:1.25,from:-1.5,to:8.6,y:.87};
        const boat=kit();hull(boat);const bg=plain(boat);for(const [o,s,turn] of [[-3.3,-2,.25],[3.5,-1.2,-.3]]){const bx=x+dx*s+dz*o,bz=z+dz*s-dx*o,b=put(bg,solidM,'longboat',bx,Math.min(heightAt(bx,bz),heightAt(bx+dx*1.8,bz+dz*1.8)+.5)-.02,bz);b.rotation.y=sea+turn;mark(b,{type:'pitcairn-card2',title:'A longboat',author:'Ships cannot come in to Pitcairn. They stand off, and the islanders go out to them in open longboats like this one, whatever the sea is doing.',action:'READ'});bump({x:bx,z:bz,r:1.1})}
        const shed=kit();for(const s of [-1,1]){shed.grid(1,8,(u,t)=>[s*2.3,t*2.5,(u-.5)*5.6],(u,t)=>Math.round(t*8)%2?[.21,.20,.17]:[.25,.24,.2],{plain:true});shed.grid(20,3,(u,t)=>[s*2.7*(1-t),2.4+1.35*t,(u-.5)*6.1],(u,t)=>{const q=.8+.3*Math.abs(Math.sin(u*44));return [.17*q,.055*q,.035*q]},{plain:true})}shed.grid(1,8,(u,t)=>[(u-.5)*4.6,t*2.5,-2.8],(u,t)=>Math.round(t*8)%2?[.19,.18,.15]:[.23,.22,.18],{plain:true});for(const [z,g] of [[-2.8,.2],[2.7,.27]])shed.grid(2,1,(u,t)=>[(u-.5)*4.6*(1-t),2.45+1.2*t,z],()=>[g,g*.95,g*.8],{plain:true});const sg=plain(shed);
        let best=null;for(let i=0;i<72;i++){const t=i*.0873*2,r=5.6+(i%3),bx=x+Math.sin(t)*r,bz=z+Math.cos(t)*r,hs=[0,1,2,3].map(n=>heightAt(bx+[-2,2,-2,2][n],bz+[-2.4,-2.4,2.4,2.4][n])),fall=Math.max(...hs)-Math.min(...hs)+(map(D.shore,bx,bz)<131?9:0)+(onDeck(bx,bz)||(bx-x)*dx+(bz-z)*dz>2?9:0)+([-3.3,3.5].some((o,n)=>Math.hypot(bx-x-dx*[-2,-1.2][n]-dz*o,bz-z-dz*[-2,-1.2][n]+dx*o)<3.6)?5:0);if(!best||fall<best[0])best=[fall,bx,bz,Math.min(...hs)]}
          const [,bx,bz,by]=best,face=toward([bx,bz],[x+dx*3,z+dz*3]),m=put(sg,solidM,'shed',bx,Math.max(.5,by+.1),bz);m.rotation.y=face;mark(m,cardFor('landing'));bump({x:bx,z:bz,w:2.7,d:3.1,c:Math.cos(face),s:Math.sin(face),r:4})}
      yield;
      // The peak over the bay, the highest point: a cairn, and a bench beside it.
      for(const key of ['point','summit','lookout','tedside']){const [x,z]=spot(key),k=kit();let g=key.length*97;const r=(a,b)=>a+(b-a)*((g=g*16807%2147483647)/2147483647);for(let l=0;l<6;l++)for(let i=0;i<8-l;i++){const a=i*6.283/(8-l)+l,R=.52*(1-l/6.4);k.stone(Math.cos(a)*R,.1+l*.2,Math.sin(a)*R,r(.17,.24),{detail:1,colour:[0x5f5a55,0x6e655a,0x524d4a][i%3]})}const yaw=downhill(x,z,14);stand(k,'cairn',x-Math.sin(yaw)*1.1,z-Math.cos(yaw)*1.1,0,cardFor(key));bump({x:x-Math.sin(yaw)*1.1,z:z-Math.cos(yaw)*1.1,r:.55})}
      yield;
      // Christian's Cave: a dark hollow under an overhang, in the face of the rock.
      {const [x,z]=spot('cave');let best=[0,0,-1];for(let a=0;a<6.28;a+=.13){const h=heightAt(x+Math.sin(a)*9,z+Math.cos(a)*9)-heightAt(x,z);if(h>best[2])best=[a,0,h]}const a=best[0];let e=1.5;while(e<11&&heightAt(x+Math.sin(a)*e,z+Math.cos(a)*e)<heightAt(x,z)+1.5)e+=.4;
        const rise=Math.max(0,heightAt(x+Math.sin(a)*(e+2),z+Math.cos(a)*(e+2))-heightAt(x+Math.sin(a)*e,z+Math.cos(a)*e))/2;const k=kit();rock(k,0,3.35+rise*1.9,2.6,4.7,2.0,2.9,0x857968,{n:40});rock(k,-3.6,.7+rise,1.5,1.8,2.5+rise*.5,1.9,0x7a6f60);rock(k,3.7,.6+rise,1.6,1.9,2.4+rise*.5,1.9,0x82776a);rock(k,-2.1,.02,-.3,.55,.4,.5,0x524c44,{n:12});rock(k,2.2,.02,-.5,.42,.34,.46,0x5b5349,{n:12});
        k.grid(18,8,(u,t)=>{const q=u*Math.PI;return [Math.cos(q)*2.1*(1-.25*t),Math.sin(q)*1.95*(1-.22*t)-.05+t*2.4*rise*(1-.75*Math.sin(q)*t),.35+t*2.4]},(u,t)=>{const v=.055*(1-t)*(1-t)+.004;return [v,v*.9,v*.8]},{plain:true});k.grid(8,1,(u,t)=>[(u-.5)*4.4,t*4-1.2+2.4*rise,2.74],()=>[.003,.003,.003],{plain:true});
        const cx=x+Math.sin(a)*e,cz=z+Math.cos(a)*e;stand(k,'cave',cx,cz,a,cardFor('cave'),heightAt(x+Math.sin(a)*(e+.35),z+Math.cos(a)*(e+.35))+.06);bump({x:cx+Math.sin(a)*1.6,z:cz+Math.cos(a)*1.6,r:2.6})}
      yield;
      // The radio mast on Taro Ground, its guys and its hut.
      {const [x,z]=spot('radio'),k=kit(),h=15;for(let i=0;i<3;i++){const a=i*2.094;k.pole([[Math.cos(a)*.34,-.2,Math.sin(a)*.34],[Math.cos(a)*.2,h*.6,Math.sin(a)*.2],[Math.cos(a)*.12,h,Math.sin(a)*.12]],.03,{sides:4,colour:0x7c8084,wobble:0});for(let j=0;j<22;j++){const R=y=>.34-.22*y/h,y=j*h/22,b=a+2.094;k.pole([[Math.cos(a)*R(y),y,Math.sin(a)*R(y)],[Math.cos(b)*R(y+h/22),y+h/22,Math.sin(b)*R(y+h/22)]],.013,{sides:3,colour:0x6c7074,wobble:0})}k.pole([[Math.cos(a)*.14,h*.86,Math.sin(a)*.14],[Math.cos(a)*3.6,h*.42-.1,Math.sin(a)*3.6],[Math.cos(a)*7,-.2,Math.sin(a)*7]],.011,{sides:3,colour:0x55585b,wobble:0})}
        const a=hash(3,4)*6,mx=x+Math.sin(a)*4,mz=z+Math.cos(a)*4;stand(k,'mast',mx,mz,0,cardFor('radio'));bump({x:mx,z:mz,r:.45});const b=kit();for(const [p,s] of [[[-1.5,-1.1],[1.5,-1.1]],[[1.5,-1.1],[1.5,1.1]],[[1.5,1.1],[-1.5,1.1]],[[-1.5,1.1],[-1.5,-1.1]]])b.grid(1,9,(u,t)=>[p[0]+(s[0]-p[0])*u,t*2.2,p[1]+(s[1]-p[1])*u],(u,t)=>Math.round(t*9)%2?[.34,.35,.3]:[.4,.41,.35],{plain:true});b.grid(16,2,(u,t)=>[(u-.5)*3.5,2.45-.35*t+.01*Math.sin(u*70),(t-.5)*2.8],()=>[.17,.19,.18],{plain:true});b.grid(1,1,(u,t)=>[-.5+u*.8,t*1.9,1.115],()=>[.05,.09,.075],{plain:true});const hx=x+Math.sin(a+2.2)*4.6,hz=z+Math.cos(a+2.2)*4.6;stand(b,'hut',hx,hz,a+2.2+Math.PI,cardFor('radio'));bump({x:hx,z:hz,r:1.7})}
      yield;
      // Down Rope: the carved figures on their rock, over the sand. They are the library's own drawing of the kind that is there.
      {const [x,z]=spot('rope');let a=0,top=-1;for(let t=0;t<6.28;t+=.13){const h=heightAt(x+Math.sin(t)*7,z+Math.cos(t)*7);if(h>top){top=h;a=t}}const e=3.1,cx=x+Math.sin(a)*e,cz=z+Math.cos(a)*e,y=heightAt(cx,cz)-.25,k=kit();
        const slab=(u,v)=>[(u-.5)*4.6,-.9+v*3.7,.28*v+.16*C.noise(u*5,v*4,3)-.05];k.grid(26,18,(u,v)=>slab(u,v*(1-.28*Math.pow(Math.abs(u*2-1),2.4)-.05*C.noise(u*6,3,1))),(u,v)=>{const n=.9+.35*C.noise(u*9,v*12,1);return [.25*n,.205*n,.165*n]},{plain:true,uv:(u,v)=>[u,v]});rock(k,-2.8,.4,1.2,1.3,1.9,1.5,0x534a42,{moss:.1});rock(k,2.9,.5,1.3,1.4,2.0,1.6,0x5a5046,{moss:.1});rock(k,0,2.5,2.2,3.0,1.5,1.9,0x554c43,{n:32,moss:.3});
        stand(k,'carved-rock',cx,cz,a,cardFor('rope'),y);const art=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);const L=(w,col,o)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.save();c.translate(o,o);
            const man=(x,y,s)=>{c.beginPath();c.arc(x,y,s*.2,0,7);c.moveTo(x,y+s*.2);c.lineTo(x,y+s*.95);c.moveTo(x-s*.42,y+s*.2);c.lineTo(x-s*.34,y+s*.5);c.lineTo(x+s*.34,y+s*.5);c.lineTo(x+s*.42,y+s*.2);c.moveTo(x-s*.34,y+s*1.5);c.lineTo(x-s*.26,y+s*1.05);c.lineTo(x,y+s*.95);c.lineTo(x+s*.26,y+s*1.05);c.lineTo(x+s*.34,y+s*1.5);c.stroke()};man(90,60,100);man(215,95,80);man(405,70,92);c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.moveTo(310+Math.cos(a)*22,70+Math.sin(a)*22);c.lineTo(310+Math.cos(a)*44,70+Math.sin(a)*44)}c.moveTo(328,70);c.arc(310,70,18,0,7);c.stroke();c.beginPath();c.arc(310,205,34,0,7);c.moveTo(326,205);c.arc(310,205,16,0,7);c.stroke();c.beginPath();c.moveTo(150,275);c.quadraticCurveTo(205,235,262,275);c.quadraticCurveTo(205,300,150,275);c.moveTo(150,275);c.lineTo(128,255);c.moveTo(150,275);c.lineTo(128,295);c.stroke();c.restore()};L(9,'rgba(18,13,10,.5)',2);L(5,'rgba(176,158,132,.62)',0)},512,340));
        const g=own(new THREE.PlaneGeometry(1,1,22,14)),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=.5+p.getX(i)*.74,v=.55+p.getY(i)*.6,s=slab(1-u,v);p.setXYZ(i,s[0],s[1],s[2]-.035)}const m=put(g,own(new THREE.MeshBasicMaterial({map:art,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:U.dim})),'figures',cx,y,cz);m.rotation.y=a}
      yield;
      // St Paul's Pool: clear water among the rocks, and surf beyond.
      {const [x,z]=spot('pool'),a=downhill(x,z,7);let e=3.4;const cx=x+Math.sin(a)*e,cz=z+Math.cos(a)*e,k=kit();for(let i=0;i<22;i++){const t=i*6.283/22,R=2.7+.5*hash(i,3);k.stone(Math.cos(t)*R*1.25,.05+.25*hash(i,8),Math.sin(t)*R,.5+.45*hash(i,5),{detail:2,squash:.8,colour:[0x4a4541,0x57504a,0x3f3b38][i%3],jag:.3})}const y=heightAt(cx,cz)+.12;stand(k,'pool-rocks',cx,cz,a,cardFor('pool'),y-.1);
        const w=own(new THREE.CircleGeometry(1,40));w.rotateX(-Math.PI/2);const pool=own(canvasTexture((c,W,H)=>{const f=c.createRadialGradient(W/2,H/2,8,W/2,H/2,W/2);f.addColorStop(0,'#2a4542');f.addColorStop(.55,'#435c54');f.addColorStop(1,'#77826a');c.fillStyle=f;c.fillRect(0,0,W,H);let g=5;const r=()=>(g=g*16807%2147483647)/2147483647;for(let i=0;i<220;i++){const x=r()*W,y=r()*H,R=4+r()*22,b=c.createRadialGradient(x,y,1,x,y,R),v=r()>.6?'214,226,206':'14,34,34';b.addColorStop(0,`rgba(${v},.13)`);b.addColorStop(1,`rgba(${v},0)`);c.fillStyle=b;c.fillRect(x-R,y-R,R*2,R*2)}},256,256)),m=put(w,own(new THREE.MeshBasicMaterial({map:pool,color:U.dim})),'pool',cx,y+.16,cz);m.scale.set(3.5,1,2.9);m.rotation.y=a;mark(m,cardFor('pool'));bump({x:cx,z:cz,r:2.6})}
      yield;
      // John Adams's grave: a plain white stone, a kerb and a fence.
      {const [x,z]=spot('grave'),yaw=toward([x,z],[0,0]),k=kit();k.grid(16,1,(u,t)=>{const s=u<.5?-1:1;const X=(u-.5)*.62,top=.86+.14*Math.sqrt(Math.max(0,1-Math.pow((u-.5)*2,2)));return [X,t*top,-.02]},()=>[.5,.5,.46],{plain:true});k.grid(16,1,(u,t)=>{const top=.86+.14*Math.sqrt(Math.max(0,1-Math.pow((u-.5)*2,2)));return [(u-.5)*.62,t?top:top,t?.06:-.02]},()=>[.56,.56,.52],{plain:true});k.grid(1,1,(u,t)=>[(u-.5)*.62,t*.9,.06],()=>[.42,.42,.4],{plain:true});for(const s of [-1,1])k.plank(s*.44,.04,.98,.09,.13,1.9,{colour:0x8d8a80});k.plank(0,.04,1.95,.95,.13,.09,{colour:0x8d8a80});
        for(const [ax,az,bx,bz] of [[-1.3,-.5,1.3,-.5],[1.3,-.5,1.3,2.5],[-1.3,-.5,-1.3,2.5]]){const n=Math.round(Math.hypot(bx-ax,bz-az)/.22);for(let i=0;i<=n;i++)k.plank(ax+(bx-ax)*i/n,.34,az+(bz-az)*i/n,.07,.72,.025,{yaw:ax===bx?Math.PI/2:0,colour:0xa7a698,wear:.004});for(const y of [.18,.52])k.plank((ax+bx)/2,y,(az+bz)/2,Math.max(Math.abs(bx-ax),.03),.05,Math.max(Math.abs(bz-az),.03),{colour:0x98978a,wear:.004})}
        const gx=x-Math.sin(yaw)*3.4,gz=z-Math.cos(yaw)*3.4,y=heightAt(gx,gz);stand(k,'grave',gx,gz,yaw,cardFor('grave'));const face=placard([['JOHN ADAMS',1.1],['DIED 1829',.72],['AGED 65',.72],['IN HOPE',.9,'italic']],256,256,{back:'#a9a89c',ink:'#3b3a35',size:34}),m=put(own(new THREE.PlaneGeometry(.5,.56)),face,'headstone',gx+Math.sin(yaw)*.066,y+.56,gz+Math.cos(yaw)*.066);m.rotation.y=yaw;mark(m,cardFor('grave'));bump({x:gx+Math.sin(yaw),z:gz+Math.cos(yaw),r:1.35})}
      yield;
      // The banyans: many trunks grown together, boughs as thick as trees, and roots let down from them. One is by the track, and its roots are for swinging on.
      {const big=k=>{for(let i=0;i<11;i++){const a=i*2.4,R=.62*Math.sqrt(i/11);k.pole([[Math.cos(a)*(R+.55),-.5,Math.sin(a)*(R+.55)],[Math.cos(a)*R,1.1,Math.sin(a)*R],[Math.cos(a+.4)*R*.8,2.8,Math.sin(a+.4)*R*.8],[Math.cos(a+.7)*(R+.2),4.3,Math.sin(a+.7)*(R+.2)]],v=>.27*(1-.35*v)+.16*Math.pow(1-v,6),{sides:6,colour:0x6d6152,wobble:.2})}
          const ends=[];for(let i=0;i<9;i++){const a=i*.698+.2,L=4.6+1.4*hash(i,2),h=5.1+1.2*hash(i,4);k.pole([[0,3.6,0],[Math.cos(a)*L*.4,h-.4,Math.sin(a)*L*.4],[Math.cos(a+.12)*L*.75,h+.1,Math.sin(a+.12)*L*.75],[Math.cos(a+.05)*L,h+.5,Math.sin(a+.05)*L]],v=>.26*(1-.72*v),{sides:5,colour:0x675b4c,wobble:.16});ends.push([Math.cos(a)*L*.8,h+.4,Math.sin(a)*L*.8]);for(let j=0;j<4;j++){const t=.45+.14*j,X=Math.cos(a+.1)*L*t+.2*hash(i,j),Z=Math.sin(a+.1)*L*t+.2*hash(j,i),low=(i+j)%3?1.1+1.6*hash(i+3,j):-.2;k.pole([[X,h-.25,Z],[X+.1,(h+low)/2,Z-.06],[X+.02,low,Z+.04]],low<0?.075:.026,{sides:4,colour:0x7a6b55,wobble:.2})}}return ends};
        const k=kit(),ends=big(k),trunk=plain(k),crown=cards();let g=977;const r=(a=0,b=1)=>a+(b-a)*((g=g*16807%2147483647)/2147483647);for(const [i,e] of [...ends,...ends,...ends,[0,6.4,0],[1.6,6.9,1],[-1.6,6.8,-.8],[.6,6.9,-1.9],[-1,6.8,1.9]].entries()){const t=r(0,6.3),s=r(3.0,4.2),o=[e[0]*r(.75,1.15)+r(-.5,.5),e[1]+r(-.1,1.3),e[2]*r(.75,1.15)+r(-.5,.5)],x=[Math.cos(t)*s,r(-.3,.3)*s,Math.sin(t)*s];crown.card([0,1,2].map(m=>o[m]-x[m]/2),x,[r(-.4,.4)*s,s*.62,r(-.4,.4)*s],[0,0,.25,.5],[0,3.6,0],.78+.3*r())}
        const leafG=crown.done(),leafM=grown.kinds[0].parts[1].material,[bx,bz]=spot('banyan'),near=[bx+Math.sin(1)*0,bz];const best=[0,1,2,3,4,5,6,7].map(i=>[bx+Math.sin(i*.785)*7.4,bz+Math.cos(i*.785)*7.4]).sort((a,b)=>map(D.green,...b)-map(D.green,...a))[0];
        const all=[[best[0],best[1],3,1],...grown.banyans||[]];all.forEach(([x,z,,s],i)=>{const t=put(trunk,solidM,'banyan',x,heightAt(x,z),z),l=put(leafG,leafM,'banyan-crown',x,heightAt(x,z),z);t.scale.setScalar(s);l.scale.setScalar(s);t.rotation.y=l.rotation.y=i*1.3;if(!i){mark(t,cardFor('banyan'));bump({x,z,r:1.2})}});
        const h=kit();h.pole([[0,0,0],[.05,-1.6,.02],[-.03,-3.1,.03],[.02,-4.3,0]],.045,{sides:6,colour:0x86755c,wobble:.25});h.pole([[.02,-4.25,0],[.02,-4.55,.02]],v=>.05+.05*v,{sides:6,colour:0x7a6a52,wobble:.4});const y=toward(best,[bx,bz]),px=best[0]+Math.sin(y)*3.1,pz=best[1]+Math.cos(y)*3.1,m=put(plain(h),solidM,'root',px,heightAt(px,pz)+5.4,pz);m.rotation.order='YXZ';m.userData.performanceDynamic=true;mark(m,{type:'pitcairn-swing',title:'A hanging root',author:'As thick as a rope, and worn smooth.',action:'SWING'});swing={mesh:m,t:-1,yaw:y};
        // something to look at easily: a clear sleeve round the root
        const sleeve=put(own(new THREE.CylinderGeometry(.22,.22,3,8)),own(new THREE.MeshBasicMaterial({visible:false})),'root-sleeve',px,heightAt(px,pz)+2.2,pz);mark(sleeve,m.userData)}
      yield;
      // Tedside: the island's giant tortoise. The ridge: its goats.
      if(figure){const animal=(kind,x,z,yaw,about,data)=>{const g=new THREE.Group();g.position.set(x,heightAt(x,z),z);g.rotation.y=yaw;root.add(g);const b=put(own(new THREE.BoxGeometry(.8,.8,1.1)),own(new THREE.MeshBasicMaterial({visible:false})),kind,0,.45,0,g);mark(b,data);const f=figure(kind,g,about);if(f){own(f);alive.push([f,g])}bump({x,z,r:.5});return g};
        const [x,z]=spot('tedside');let t=[x,z];for(let i=0;i<24;i++){const a=i*2.4,p=[x+Math.sin(a)*(4+i*.2),z+Math.cos(a)*(4+i*.2)];if(open(...p,1.2)&&Math.abs(heightAt(p[0]+.8,p[1])-heightAt(p[0]-.8,p[1]))<.35){t=p;break}}
        animal('tortoise',t[0],t[1],1.1,{now:()=>'grazing',since:4},{type:'pitcairn-card2',title:'The tortoise at Tedside',author:'A giant tortoise from the Galápagos. A visitor left one on Pitcairn in the twentieth century, and it settled down here on the western side, as far from the village as an island two miles long allows.',action:'READ'});
        const [sx,sz]=spot('summit'),coats=['cream','brown','pied'];let n=0;for(let i=0;i<60&&n<3;i++){const a=i*2.4,p=[sx+Math.sin(a)*(10+i*.6),sz+Math.cos(a)*(10+i*.6)];if(open(...p,1)&&map(D.walk,...p)>250){const g=animal('goat',p[0],p[1],a,{coat:coats[n],head:new THREE.Group()},{type:'pitcairn-card2',title:'A goat',author:`Goats came with the Bounty’s people, and got away from them. By 1890, Rosalind Young says, ${q('goats')}, and many of the trees had gone.`,action:'READ'});n++}}}
      yield;
      // White terns over the cliffs, and a frigate bird or two higher up.
      {const w=kit();for(const s of [-1,1])w.grid(3,1,(u,t)=>[s*u*.62,.02+.1*Math.sin(u*2.4),(t-.5)*.2*(1-u*.8)-.12*u*u],()=>[.8,.8,.78],{plain:true});w.grid(4,2,(u,t)=>[Math.cos(u*6.283)*.05*Math.sin(Math.PI*(t*.8+.1)),Math.sin(u*6.283)*.05,(t-.5)*.5],()=>[.85,.85,.82],{plain:true});const m=quiet(new THREE.InstancedMesh(plain(w),solidM,low()?9:16));m.frustumCulled=false;m.name='pitcairn-land-terns';root.add(m);grown.birds=m}
    }
    function hull(k){k.grid(18,10,(u,t)=>{const z=(u-.5)*5.2,s=Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1),2.6)),.7),a=(t-.5)*Math.PI*1.02;return [Math.sin(a)*.82*s,.72-.62*Math.cos(a)*Math.pow(s,.6)+.22*Math.pow(u*2-1,2),z]},(u,t)=>{const e=Math.abs(t-.5)*2;return e>.93?[.12,.1,.07]:e>.72?[.12,.2,.2]:[.24,.235,.2]},{plain:true});for(const z of [-1.5,-.5,.5,1.5])k.plank(0,.62,z,1.25,.04,.22,{colour:0x7a6246,wear:.004})}
    // The way that has most open water in front of it.
    function toSea(x,z){let best=[0,-1];for(let a=0;a<6.28;a+=.13){let n=0;for(let e=3;e<46;e+=1.5)if(map(D.shore,x+Math.sin(a)*e,z+Math.cos(a)*e)<122)n++;if(n>best[1])best=[a,n]}return best[0]}
    function downhill(x,z,r){let best=[0,1e9];for(let a=0;a<6.28;a+=.13){const h=heightAt(x+Math.sin(a)*r,z+Math.cos(a)*r);if(h<best[1])best=[a,h]}return best[0]}

    // ---------- lifecycle ----------
    let pending=[];
    function begin(parent,craft){if(root||!D)return false;C=craft;root=new THREE.Group();root.name='pitcairn-land';root.position.set(at.x,at.y||0,at.z);root.visible=false;root.userData.performanceDynamic=true;parent.add(root);grown={};alive=[];
      const s=D.info.sun,al=.54;U={sun:{value:new THREE.Vector3(s[0]*Math.cos(al),Math.sin(al),s[1]*Math.cos(al)).normalize()},time:{value:0},haze:{value:new THREE.Color(0xb9c0c0)},glow:{value:new THREE.Color(0xf0cf9c)},dim:0xb4b4b4,dimTo:.456};
      pending=[layGround,growAll,build,()=>{root.visible=true;lastGrow=[1e9,1e9]}];return true}
    function next(){if(!pending.length)return false;const r=pending[0]();if(typeof r?.next==='function'){pending[0]=()=>r.next().done?undefined:r}else pending.shift();return pending.length>0}
    function end(){if(!root)return;root.removeFromParent();root=null;pending=[];for(const t of owned.splice(0))t.dispose?.();marks=[];alive=[];grown=null;swing=null;deck=null}
    function tick(t,dt,{scene=null,ambient=null}={}){
      if(!root||pending.length)return;time=t;U.time.value=isReducedMotion()?0:t;const x=player.pos.x-at.x,z=player.pos.z-at.z;
      grown.underfoot(x,z);
      if(Math.hypot(x-lastGrow[0],z-lastGrow[1])>2.5){lastGrow=[x,z];around(x,z);for(const [g,a,b] of grown.signs)g.visible=Math.hypot(a-x,b-z)<75}
      const eye=camera?.position||player.pos;grown.sky.position.set(eye.x-at.x,Math.max(0,eye.y-2),eye.z-at.z);grown.sea.position.set(0,0,0);
      if(scene){scene.background?.copy?.(U.haze.value).multiplyScalar(U.dimTo);if(scene.fog){scene.fog.color.copy(U.haze.value).multiplyScalar(U.dimTo);scene.fog.density=.00135}const f=grown.far.material.uniforms;f.uFog.value.copy(scene.fog?.color||U.haze.value);f.uThick.value=.00135}
      for(const [f,g] of alive)if(Math.hypot(g.position.x-x,g.position.z-z)<45)f.tick?.(t,dt);
      if(swing&&swing.t>=0){swing.t+=dt;swing.mesh.rotation.y=swing.yaw;swing.mesh.rotation.x=Math.sin(swing.t*1.5)*.55*Math.max(0,1-swing.t/9);if(swing.t>9)swing.t=-1}
      if(grown.birds){const B=grown.birds,I=D.info.spots;for(let i=0;i<B.count;i++){const s=I[['point','cave','rope','lookout'][i%4]],a=t*(.11+.02*(i%3))*(i%2?1:-1)+i*1.7,R=16+5*(i%5);M.makeRotationY(-a+(i%2?0:Math.PI));M.setPosition(s[0]+Math.cos(a)*R,heightAt(s[0],s[1])+5+3*(i%4)+1.5*Math.sin(t*.4+i),s[1]+Math.sin(a)*R);B.setMatrixAt(i,M)}B.instanceMatrix.needsUpdate=true}
      // Come to a place, and it is told and kept.
      let here=null;for(const k of NAMES){const s=D.info.spots[k];if(Math.hypot(s[0]-x,s[1]-z)<(k==='grave'?6:9))here=k}
      if(here!==lastPlace){lastPlace=here;if(here&&!found.has(here)){found.add(here);try{storage?.setItem(KEY,JSON.stringify([...found]))}catch(e){}analytics?.track?.('Pitcairn Place',{place:here});playSample?.('pageTurn',.3,.7);
        showNotice(`${PLACES[here][1]} ${found.size===NAMES.length?'You have now stood in every place on the island’s signposts.':`You have found ${found.size} of the island’s ${NAMES.length} places.`}`,8)}else if(here)showNotice(PLACES[here][0],3)}}
    function interact(object){const d=object?.userData;if(!d)return false;
      if(d.type==='pitcairn-place'){const p=PLACES[d.place],story=!['radio'].includes(d.place);if(openCard&&story)openCard({kicker:'PITCAIRN ISLAND',title:p[0],text:p[2],id:69363,passage:QUOTES[d.place]||null});else showNotice(`${p[0]}: ${p[2]}`,14);return true}
      if(d.type==='pitcairn-post'||d.type==='pitcairn-card2'){showNotice(d.type==='pitcairn-post'?d.author:`${d.title}: ${d.author}`,d.author.length>160?13:8);return true}
      if(d.type==='pitcairn-swing'){if(swing)swing.t=0;playSample?.('ladderSqueal',.12,.6);showNotice(`You take a run and swing out over the slope and back. Rosalind Young knew this tree’s relations, ${q('banyan')}`,9);return true}
      return false}
    return {load:fetchLand,use,begin,next,end,tick,interact,open,heightAt,floorAt,onLand,downhill,places:PLACES,quotes:QUOTES,names:NAMES,get data(){return D},get ready(){return !!D},get failed(){return failed},get built(){return !!root&&!pending.length},get begun(){return !!root},get marks(){return marks},get root(){return root},get found(){return [...found]},get swinging(){return !!swing&&swing.t>=0}};
  };
  window.createPitcairnLand.read=read;
})();
