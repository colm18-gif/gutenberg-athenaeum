// A real island to be walked over, made from the satellites' survey of its heights and OpenStreetMap's tracks: what Pitcairn
// (pitcairn-land.js), Tristan da Cunha (tristan-land.js) and Norfolk Island (norfolk-land.js) share. Each island's own file says what grows there, what its houses look
// like, and what is to be found; a script by hand (scripts/<island>-land.py) makes its ground. Nothing here is lit by the library's
// lamps: the ground carries its own light, and what stands on it is lit by `sunny`, so a phone has less to work out.
//
// An island has its own metres: x and z from the house the reader starts at, y from the sea.
(function(){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  // Reads what the script wrote: a table, then the heights, the trees, and four maps of a byte each.
  function read(buffer){
    const n=new DataView(buffer).getUint32(0,true),info=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n))),size=info.nx*info.nz;let at=4+n;
    let heights=new Int16Array(buffer.slice(at,at+=size*2));const trees=new Uint16Array(buffer.slice(at,at+=info.trees*8)),bytes=()=>new Uint8Array(buffer.slice(at,at+=size));
    // (an island higher than 127 metres is written in half the steps)
    if(info.tall)heights=Float32Array.from(heights,h=>h*256/info.tall);const out={info,heights,trees,walk:bytes(),green:bytes(),shore:bytes(),light:bytes()};
    // What rises behind the part that can be walked, coarsely: metres, 32 to one.
    if(info.far){at+=at%2;out.far=new Int16Array(buffer.slice(at,at+info.far.nx*info.far.nz*2))}return out}

  // Everything here is let down to one muted key, that of an old hand-coloured print; k is how much of its own colour is kept.
  const grade=k=>`diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,${k})*vec3(1.02,.98,.94);`;

  window.createIslandLand=function(spec,{THREE,player,camera=null,canvasTexture,at,storage=null,search='',showNotice,openCard=null,playSample=null,analytics=null,figure=null,low=()=>false,isReducedMotion=()=>false,
    load=async src=>{const r=await fetch(src);if(!r.ok)throw Error(`${src}: ${r.status}`);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}}){
    // How thick the haze is: `air`, for an island whose neighbours are to be seen far out.
    const AIR=spec.air||.00135,FAR=spec.air?(spec.air*.845)**2:.0000013;
    const {id,name:ISLAND,files:FILES,places:PLACES,quotes:QUOTES={},key:KEY}=spec,NAMES=Object.keys(PLACES);
    let D=null,waiting=null,failed=false,root=null,U=null,grown=null,alive=[],marks=[],owned=[],own=t=>{owned.push(t);return t},lastGrow=[1e9,1e9],lastPlace=null,C=null,time=0,deck=null;
    const solid=new Map(),found=new Set((()=>{try{return JSON.parse(storage?.getItem(KEY)||'[]').filter(k=>PLACES[k])}catch(e){return []}})());
    function use(buffer){D=read(buffer);const I=D.info;solid.clear();
      // What can be walked into: trunks, by the square of eight metres they stand in, and houses.
      for(let i=0;i<I.trees;i++){const [x,z,k,s]=tree(i),r=spec.trunks[k]*s;if(r)bump({x,z,r})}
      for(const [x,z,w,d,a] of I.houses)bump({x,z,w:w/2+.35,d:d/2+.35,c:Math.cos(a),s:Math.sin(a),r:Math.hypot(w,d)/2});
      for(const [x,z,l,a] of I.walls||[])bump({x,z,w:l/2+.22,d:.5,c:Math.cos(a),s:-Math.sin(a),r:l/2+.5});return D}
    const bump=o=>{for(let i=Math.floor((o.x-o.r-.5)/8);i<=Math.floor((o.x+o.r+.5)/8);i++)for(let j=Math.floor((o.z-o.r-.5)/8);j<=Math.floor((o.z+o.r+.5)/8);j++){const k=i+','+j;if(!solid.has(k))solid.set(k,[]);solid.get(k).push(o)}return o};
    // The floor laid on the ground before the land was here: the ground is let down a little under it, and nothing grows there.
    const under=(x,z,e=0)=>spec.laid.some(b=>x>b[0]-e&&x<b[1]+e&&z>b[2]-e&&z<b[3]+e);
    const tree=i=>[D.trees[i*4]/32+D.info.x0,D.trees[i*4+1]/32+D.info.z0,D.trees[i*4+2],D.trees[i*4+3]/1000];
    function fetchLand(){if(D||failed)return Promise.resolve(!!D);return waiting||(waiting=load(FILES.land).then(b=>{use(b);return true}).catch(e=>{failed=true;console.warn(`${ISLAND}’s land could not be fetched:`,e?.message||e);return false}))}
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
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSunny;varying vec3 vGrain;uniform sampler2D uClose;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vSunny;'+(grain?`float gr=texture2D(uClose,vec2(vGrain.x+vGrain.z*.7,vGrain.y+vGrain.z*.4)*.42).r*.6+texture2D(uClose,vec2(vGrain.z-vGrain.x*.6,vGrain.y*.5)*.13).r*.4-.5;diffuseColor.rgb*=clamp(1.+gr*${(grain===true?2.2:grain).toFixed(2)},.4,1.6);`:'')+grade('.66'))};
      m.customProgramCacheKey=()=>id+'-sunny-'+sway+name;return m}
    const quiet=m=>{m.raycast=()=>{};m.userData.noDetailCull=true;return m};
    const put=(geometry,material,name,x=0,y=0,z=0,parent=root)=>{const m=quiet(new THREE.Mesh(geometry,material));m.position.set(x,y,z);m.name=id+'-land-'+name;parent.add(m);return m};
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
      const drawn=Float32Array.from(D.heights,(h,k)=>{const x=I.x0+k%I.nx*I.step,z=I.z0+Math.floor(k/I.nx)*I.step;/* a little under the square's own slabs */return h/256-(under(x,z)?.12:0)}),chunks=grown.chunks=new Map();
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
            float w=sin(off*1.15+uTime*.8+a*7.)*.5+.5;float foam=smoothstep(7.,0.,off)*smoothstep(.62,.95,w*.55+c*.45+.16*smoothstep(3.,0.,off))+smoothstep(1.5,.15,off+(c-.5)*1.6);foam*=step(.004,s)${spec.wash?'*smoothstep(-1.5,-.1,off)':''};col=mix(col,vec3(.72,.76,.74),clamp(foam,0.,1.)*.86);
            col*=uDim;float f=1.-exp(-d*d*${FAR.toFixed(10)});col=mix(col,mix(uHaze,uGlow,pow(max(dot(normalize(vec3(v.x,.05,v.z)),normalize(vec3(uSun.x,.05,uSun.z))),0.),6.)*.55)*uDim,clamp(f,0.,1.));
            gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
      const g=own(new THREE.CircleGeometry(spec.horizon||1400,72));g.rotateX(-Math.PI/2);grown.sea=put(g,sea,'sea');
      // The sky goes with the reader, and a skirt of haze under it.
      const P=[],T=[],X=[],A=48,B=20;for(let b=0;b<=B;b++)for(let a=0;a<=A;a++){const v=b/B,el=(b||!spec.horizon?Math.pow(v,1.7)*92-2:-14)*Math.PI/180,t=a/A*Math.PI*2,R=1300;P.push(Math.sin(t)*Math.cos(el)*R,Math.sin(el)*R,Math.cos(t)*Math.cos(el)*R);T.push(a/A,v)}for(let b=0;b<B;b++)for(let a=0;a<A;a++){const k=b*(A+1)+a;X.push(k,k+A+1,k+1,k+1,k+A+1,k+A+2)}
      const dome=own(new THREE.BufferGeometry());dome.setAttribute('position',new THREE.Float32BufferAttribute(P,3));dome.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));dome.setIndex(X);
      const air=own(new THREE.MeshBasicMaterial({color:U.haze.value.clone().multiplyScalar(U.dimTo),side:THREE.DoubleSide,fog:false,depthWrite:false}));picture(FILES.sky,t=>{t.wrapS=THREE.RepeatWrapping;air.map=t;air.color.set(U.dim);air.needsUpdate=true});
      grown.sky=put(dome,air,'sky');grown.sky.renderOrder=-10;grown.sky.frustumCulled=false}

    // The heights beyond, too far to walk to: one mesh, with its own light and the haze gathering on it.
    function layFar(){const F=D.info.far,P=[],Q=[],R=[],X=[],s=U.sun.value,y=(i,j)=>D.far[Math.min(F.nz-1,Math.max(0,j))*F.nx+Math.min(F.nx-1,Math.max(0,i))]/32,n=C.noise;
      for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const h=y(i,j),x=F.x0+i*F.step,z=F.z0+j*F.step,flat=v=>v<-20?h:v,dx=(flat(y(i+1,j))-flat(y(i-1,j)))/2/F.step,dz=(flat(y(i,j+1))-flat(y(i,j-1)))/2/F.step,l=1/Math.hypot(dx,1,dz),lit=.62+.95*Math.max(0,(-dx*s.x+s.y-dz*s.z)*l),t=n(x*.011,h*.03,z*.011)*.6+n(x*.04,h*.05,z*.04)*.4,steep=smooth(.55,1.15,Math.hypot(dx,dz)+t*.3),bare=Math.max(steep,smooth(spec.bare?.[0]??1e4,spec.bare?.[1]??2e4,h+t*90)),c=[0,1,2].map(m=>([.105,.115,.05][m]*(.8+.5*t)*(1-bare)+[.13,.10,.082][m]*(.65+.7*t)*bare)*lit);
        P.push(x,h,z);Q.push(...c);R.push(spec.earth?.(x,z)?1+bare*.5+.5:bare)}
      for(let j=0;j<F.nz-1;j++)for(let i=0;i<F.nx-1;i++){const k=j*F.nx+i;if([y(i,j),y(i+1,j),y(i,j+1),y(i+1,j+1)].every(v=>v<-20))continue;X.push(k,k+F.nx,k+1,k+1,k+F.nx,k+F.nx+1)}
      const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('bare',new THREE.Float32BufferAttribute(R,1));g.setIndex(X);g.computeBoundingSphere();
      // The survey is coarse there: beds of rock, gullies and patches of growth are drawn over it.
      const m=own(new THREE.MeshBasicMaterial({vertexColors:true,color:U.dim}));m.onBeforeCompile=q=>{q.uniforms.uClose={value:U.close};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float bare;varying float vBare;varying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBare=bare;vAt=position;');
        q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uClose;varying float vBare;varying vec3 vAt;').replace('#include <color_fragment>',`#include <color_fragment>
          {float a=texture2D(uClose,vAt.xz*.0031).r-.5,b=texture2D(uClose,vec2(vAt.x+vAt.z,vAt.x-vAt.z)*.0117).r-.5,bed=texture2D(uClose,vec2((vAt.x+vAt.z)*.0016,vAt.y*.021+a*.3)).r-.5,gully=texture2D(uClose,vec2((vAt.x-vAt.z)*.0105,vAt.y*.0022)).r-.5;
          float k=smoothstep(.3,.62,vBare+a*1.3+b*.8);vec3 rock=vec3(.165,.118,.092)*(1.+bed*2.6+gully*1.5),grown=vec3(.098,.108,.05)*(1.+b*2.2+a*1.4+gully*.8);if(vBare>1.){float e=smoothstep(.1,.5,vBare-1.+a*.9);rock=mix(grown*1.1,vec3(.235,.105,.062)*(1.+bed*1.8+gully*1.7),e);k=1.;}float l=dot(vColor.rgb,vec3(.33))/max(.02,dot(mix(vec3(.098,.108,.05),vec3(.14,.107,.086),min(vBare,1.)),vec3(.33)));diffuseColor.rgb=diffuse*mix(grown,rock,k)*clamp(l,.35,1.9)*1.05;}`)};grown.behind=put(g,m,'behind')}
    // Walls laid dry, in short lengths that follow the ground: their stones are drawn, once, and the lengths gathered by squares so that
    // only those in sight are drawn at all.
    function layWalls(){
      const stones=own(canvasTexture((c,W,H)=>{if(spec.masonry)return spec.masonry(c,W,H);let g=53;const r=(a=0,b=1)=>a+(b-a)*((g=g*16807%2147483647)/2147483647);c.clearRect(0,0,W,H);c.fillStyle='#24201d';c.fillRect(0,H*.13,W,H);
        const stone=(x,y,a,b)=>{const v=r(62,116),q=r(-6,10),n=7+Math.floor(r(0,3)),t=r(-.16,.16),pts=[];for(let i=0;i<n;i++){const w=i/n*6.2832,k=r(.8,1.04),X=Math.cos(w)*a*k,Y=Math.sin(w)*b*k;pts.push([X*Math.cos(t)-Y*Math.sin(t),X*Math.sin(t)+Y*Math.cos(t)])}const moss=r()>.62,flecks=Array.from({length:Math.round(a*b*.12)},()=>[r(-a,a),r(-b,b),r(1,3),r()]);
          for(const dx of [-W,0,W]){if(x+dx<-a||x+dx>W+a)continue;c.save();c.translate(x+dx,y);c.beginPath();pts.forEach((p,i)=>{const m=pts[(i+1)%n],e=[(p[0]+m[0])/2,(p[1]+m[1])/2];i?c.quadraticCurveTo(p[0],p[1],e[0],e[1]):c.moveTo(e[0],e[1])});{const p=pts[0],m=pts[1];c.quadraticCurveTo(p[0],p[1],(p[0]+m[0])/2,(p[1]+m[1])/2)}const f=c.createLinearGradient(-a*.3,-b,a*.3,b);f.addColorStop(0,`rgb(${v+16+q|0},${v+13|0},${v+5-q*.5|0})`);f.addColorStop(.55,`rgb(${v*.86+q|0},${v*.84|0},${v*.79|0})`);f.addColorStop(1,`rgb(${v*.44|0},${v*.42|0},${v*.4|0})`);c.fillStyle=f;c.fill();c.clip();for(const [X,Y,s,k] of flecks){c.fillStyle=k>.5?'rgba(22,18,14,.3)':'rgba(206,200,180,.17)';c.fillRect(X,Y,s,s*.7)}if(moss){c.fillStyle='rgba(112,116,66,.34)';c.beginPath();c.ellipse(-a*.2,-b*.5,a*.8,b*.5,.1,0,7);c.fill()}c.restore()}};
        for(let i=0;i<210;i++)stone(r(0,W),r(H*.2,H),r(9,17),r(7,12));for(let y=H;y>H*.24;y-=r(21,26))for(let x=r(-20,10);x<W-8;){const a=r(14,34),b=r(11,18);stone(x+a,y-r(6,14),a,b);x+=a*1.82}for(let x=0;x<W-10;){const a=r(16,30);stone(x+a,H*.13+r(4,14),a,r(12,20));x+=a*1.8}},512,256));stones.wrapS=THREE.RepeatWrapping;stones.anisotropy=4;
      const mat=sunny({map:stones,alphaTest:.4,side:THREE.DoubleSide,color:spec.stone?new THREE.Color(...spec.stone):U.dim},{name:'walls',grain:false}),B=96,sets=new Map(),tips=D.info.walls.flatMap(([x,z,l,t],i)=>[-1,1].map(e=>[x+e*Math.cos(t)*l/2,z+e*Math.sin(t)*l/2,i])),grid=new Map(),spot=(x,z)=>Math.round(x)+','+Math.round(z);for(const t of tips){const k=spot(t[0],t[1]);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)}
      const loose=(x,z,w)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of grid.get(spot(x+i,z+j))||[])if(D.info.walls[t[2]]!==w&&Math.hypot(t[0]-x,t[1]-z)<.4)return false;return true};
      for(const w of D.info.walls){const k=Math.floor(w[0]/B)+','+Math.floor(w[1]/B);if(!sets.has(k))sets.set(k,[]);sets.get(k).push(w)}
      for(const [k,list] of sets){const [a,b]=k.split(',').map(Number),ox=(a+.5)*B,oz=(b+.5)*B,P=[],N=[],T=[],Q=[],X=[];
        for(const w of list){const [x,z,l,t]=w,c=Math.cos(t),s=Math.sin(t),e=l/2+.05,u0=hash(x,z)*4,H=w[4]||.8,h=v=>H-.06+.12*hash(v[0].toFixed(1),v[1].toFixed(1)),rows=Math.max(1,Math.round(H/.85)),ends=[[x-c*e,z-s*e],[x+c*e,z+s*e]],lit=.62+map(D.light,x,z)/300,tint=.86+.24*hash(z,x);
          const quad=(p,n,v)=>{const m=P.length/3;for(let i=0;i<4;i++){P.push(p[i][0]-ox,p[i][1],p[i][2]-oz);N.push(...n);T.push(u0+(i%2)*l/2,v[i>>1]);Q.push(lit*tint,lit*tint,lit*tint)}X.push(m,m+1,m+2,m+2,m+1,m+3)};
          const at=(v,o,y)=>[v[0]-s*o,heightAt(v[0],v[1])+y,v[1]+c*o];// (a high wall is laid in as many courses of the drawing as it needs)
          const up=(v,q)=>q>=rows?h(v):q<=0?-.25:q*(h(v)+.02)/rows,o=q=>.24-.09*q/rows;for(let q=0;q<rows;q++)for(const f of [-1,1])quad([at(ends[0],f*o(q),up(ends[0],q)),at(ends[1],f*o(q),up(ends[1],q)),at(ends[0],f*o(q+1),up(ends[0],q+1)),at(ends[1],f*o(q+1),up(ends[1],q+1))],[-s*f,.12,c*f],[.0,q<rows-1?.82:1]);quad([at(ends[0],-.16,h(ends[0])-.1),at(ends[1],-.16,h(ends[1])-.1),at(ends[0],.16,h(ends[0])-.1),at(ends[1],.16,h(ends[1])-.1)],[0,1,0],[.35,.62]);
          // An end that joins nothing is closed with stones of its own.
          for(const e of [0,1])if(loose(x+(e*2-1)*c*l/2,z+(e*2-1)*s*l/2,w))for(let q=0;q<rows;q++)quad([at(ends[e],-o(q),up(ends[e],q)),at(ends[e],o(q),up(ends[e],q)),at(ends[e],-o(q+1),up(ends[e],q+1)),at(ends[e],o(q+1),up(ends[e],q+1))],[(e*2-1)*c,.1,(e*2-1)*s],[.0,q<rows-1?.82:1])}
        const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Q,3));g.setIndex(X);g.computeBoundingSphere();put(g,mat,'walls',ox,0,oz)}}

    // ---------- what grows ----------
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
      const sheet=own(canvasTexture(spec.leaves,1024,512));sheet.anisotropy=4;const leafy=sunny({map:sheet,alphaTest:.42,side:THREE.DoubleSide,color:U.dim},{sway:.012,name:'leaf'}),wood=sunny({color:U.dim},{name:'wood'});grown.wood=wood;
      const pool=(geometry,material,count,name)=>{const m=quiet(new THREE.InstancedMesh(geometry,material,count));m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));m.name=id+'-land-'+name;root.add(m);return m},k=low()?.55:1,n=v=>Math.round(v*k);
      const grows=spec.plants(api);grown.kinds=grows.kinds.map(({cap,far,stem,crown,names})=>({cap:n(cap),far,parts:[pool(plain(stem),wood,n(cap),names[0]),pool(crown.done(),leafy,n(cap),names[1])]}));
      grown.under=grows.under.map(({cap,cards:c,blades,name,...u})=>({...u,cap:n(cap),part:pool(c?c.done():plain(blades),c?leafy:sunny({side:THREE.DoubleSide,color:U.dim},{sway:.03,name:'grass'}),n(cap),name)}));
      grown.pines=[];for(let i=0;i<D.info.trees;i++){const t=tree(i);if(t[2]===spec.apart)grown.apart=[...grown.apart||[],t]}
      // Every tree on the island as a small picture of itself, turned to the reader; those near enough to be real stand aside for them.
      const list=[];for(let i=0;i<D.info.trees;i++){const t=tree(i);if(t[2]!==spec.apart)list.push(t)}
      const far=own(new THREE.InstancedBufferGeometry());far.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));far.setIndex([0,1,2,0,2,3]);const O=new Float32Array(list.length*4),K=new Float32Array(list.length*2);
      list.forEach(([x,z,k,s],i)=>{O.set([x,heightAt(x,z)-.15,z,s*spec.sizes[k]],i*4);K.set([spec.cell?spec.cell(k):k,.5+map(D.light,x,z)/190],i*2)});far.setAttribute('tree',new THREE.InstancedBufferAttribute(O,4));far.setAttribute('kind',new THREE.InstancedBufferAttribute(K,2));far.instanceCount=list.length;
      grown.near={value:[0,1,2].map(()=>new THREE.Vector3(1e6,1e6,0))};
      const m=own(new THREE.ShaderMaterial({uniforms:{uMap:{value:sheet},uNear:grown.near,uFog:{value:new THREE.Color()},uThick:{value:0},uDim:{value:U.dimTo}},side:THREE.DoubleSide,
        vertexShader:`attribute vec4 tree;attribute vec2 kind;uniform vec3 uNear[3];varying vec2 vUv;varying float vLit;varying float vD;void main(){vec3 o=(modelMatrix*vec4(tree.xyz,1.)).xyz;vec2 d=normalize(cameraPosition.xz-o.xz);int k=int(kind.x+.5);vec3 n=k==0?uNear[0]:k==1?uNear[1]:k==2?uNear[2]:vec3(1e6,1e6,0.);float s=distance(tree.xz,n.xy)<n.z?0.:tree.w;
          float f=fract(sin(dot(tree.xz,vec2(12.9,78.2)))*43758.5);vec3 p=o+vec3(d.y,0.,-d.x)*position.x*s*(f>.5?1.:-1.)+vec3(0.,position.y*s,0.);vUv=vec2((kind.x+.004+(position.x+.5)*.992)*.25,position.y*.498);vLit=kind.y*(.92+.18*f);vec4 v=viewMatrix*vec4(p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
        fragmentShader:'uniform sampler2D uMap;uniform vec3 uFog;uniform float uThick,uDim;varying vec2 vUv;varying float vLit;varying float vD;void main(){vec4 c=texture2D(uMap,vUv);if(c.a<.4)discard;vec3 q=c.rgb*vLit*vec3(1.06,1.,.88)*uDim;q=mix(q,uFog,1.-exp(-uThick*uThick*vD*vD));gl_FragColor=vec4(q,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
      const f=quiet(new THREE.Mesh(far,m));f.frustumCulled=false;f.name=id+'-land-far';root.add(f);grown.far=f;
      grown.cells=new Map();list.forEach(t=>{const key=Math.floor(t[0]/16)+','+Math.floor(t[1]/16);if(!grown.cells.has(key))grown.cells.set(key,[]);grown.cells.get(key).push(t)})}
    // Nothing grows where something is put up afterwards.
    function clear(x,z,r){for(const [key,l] of grown.cells)if(l.some(t=>Math.hypot(t[0]-x,t[1]-z)<r))grown.cells.set(key,l.filter(t=>Math.hypot(t[0]-x,t[1]-z)>=r));const a=grown.far.geometry.attributes.tree;for(let i=0;i<a.count;i++)if(Math.hypot(a.getX(i)-x,a.getZ(i)-z)<r)a.setW(i,0);a.needsUpdate=true}
    // The trees, ferns and grass about the reader are set out afresh each time they have gone a few steps.
    const M=new THREE.Matrix4(),P3=new THREE.Vector3(),Q4=new THREE.Quaternion(),S3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),INK=new THREE.Color();
    const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
    function around(x,z){
      const near=grown.kinds.map(()=>[]);for(let i=Math.floor((x-46)/16);i<=Math.floor((x+46)/16);i++)for(let j=Math.floor((z-46)/16);j<=Math.floor((z+46)/16);j++)for(const t of grown.cells.get(i+','+j)||[])if(near[t[2]]){const d=Math.hypot(t[0]-x,t[1]-z);if(d<grown.kinds[t[2]].far)near[t[2]].push([d,t])}
      grown.kinds.forEach((kind,k)=>{const l=near[k].sort((a,b)=>a[0]-b[0]),n=Math.min(l.length,kind.cap),R=l.length>n?(l[n-1][0]+l[n][0])/2:kind.far;grown.near.value[k].set(x,z,R);
        for(let i=0;i<n;i++){const [tx,tz,,s]=l[i][1],lit=.5+map(D.light,tx,tz)/210;M.compose(P3.set(tx,heightAt(tx,tz),tz),Q4.setFromAxisAngle(UP,hash(tx,tz)*6.283),S3.set(s,s*(.88+.3*hash(tz,tx)),s));INK.setRGB(lit*(.92+.16*hash(tx,3)),lit,lit*(.86+.2*hash(3,tz)));for(const p of kind.parts){p.setMatrixAt(i,M);p.setColorAt(i,INK)}}
        for(const p of kind.parts){p.count=n;p.instanceMatrix.needsUpdate=true;p.instanceColor.needsUpdate=true}});
      for(const o of grown.homes||[]){const l=o.mine.map((h,i)=>[Math.hypot(h[0]-x,h[1]-z),i]).sort((a,b)=>a[0]-b[0]),close=new Set(l.slice(0,o.cap).filter(e=>e[0]<(spec.homes||80)).map(e=>e[1]));let n=0;
        o.mine.forEach(([hx,hz,w,d,a],i)=>{const lit=.62+map(D.light,hx,hz)/260,k=.93+.14*hash(hx,hz);INK.setRGB(lit*k,lit*k,lit*k);M.compose(P3.set(hx,heightAt(hx,hz)-.05,hz),Q4.setFromAxisAngle(UP,a),S3.set(w,1,d));if(close.has(i)){o.near.setMatrixAt(n,M);o.near.setColorAt(n++,INK);M.makeScale(0,0,0)}o.far.setMatrixAt(i,M);o.far.setColorAt(i,INK)});
        o.near.count=n;for(const m of [o.near,o.far]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
      for(const u of grown.under){let n=0;const c=Math.floor(x/u.step),d=Math.floor(z/u.step),w=Math.ceil(u.reach/u.step),part=u.part;
        for(let ring=0;ring<=w&&n<u.cap;ring++)for(let i=-ring;i<=ring&&n<u.cap;i++)for(let j=-ring;j<=ring&&n<u.cap;j+=Math.abs(i)===ring?1:Math.max(1,ring*2)){const a=c+i,b=d+j,px=(a+hash(a,b))*u.step,pz=(b+hash(b+7,a))*u.step;if(!onLand(px,pz)||under(px,pz,.35))continue;if(inside(px,pz))continue;const thick=map(D.green,px,pz)/255;if(hash(a+3,b+5)>thick*u.chance||thick<(u.above||0)||thick>(u.below||1))continue;
          const s=u.size[0]+(u.size[1]-u.size[0])*hash(a,b+9),fade=smooth(u.reach,u.reach*.72,Math.hypot(px-x,pz-z));if(fade<.05)continue;const lit=.5+map(D.light,px,pz)/200;M.compose(P3.set(px,heightAt(px,pz)-.03,pz),Q4.setFromAxisAngle(UP,hash(b,a)*6.283),S3.set(s,s*fade,s));part.setMatrixAt(n,M);part.setColorAt(n,INK.setRGB(lit*(.95+.2*hash(a,1)),lit,lit*.88));n++}
        part.count=n;part.instanceMatrix.needsUpdate=true;part.instanceColor.needsUpdate=true}}

    // ---------- what people have made, and what is to be found ----------
    const mark=(o,data)=>{delete o.raycast;o.userData={reach:6.4,...data};marks.push(o);return o};
    // A kit's shapes stood at a place on the ground, turned about; all of it answers with one card.
    function stand(k,name,x,z,yaw=0,data=null,y=heightAt(x,z)){const m=put(plain(k),grown.solid,name,x,y,z);m.rotation.y=yaw;if(data)mark(m,data);return m}
    const cardFor=key=>({type:id+'-place',place:key,title:PLACES[key][0],author:PLACES[key][1],action:'READ'});
    const placard=(lines,w,h,{back='#3a3026',ink='#cdbf9c',size=40}={})=>own(new THREE.MeshBasicMaterial({map:own(canvasTexture((c,W,H)=>{c.fillStyle=back;c.fillRect(0,0,W,H);let g=17;const r=()=>(g=g*16807%2147483647)/2147483647;for(let i=0;i<160;i++){c.fillStyle=r()>.5?'rgba(0,0,0,.12)':'rgba(255,240,210,.05)';c.fillRect(r()*W-50,r()*H,40+r()*260,1+r()*2)}c.fillStyle=ink;c.textAlign='center';lines.forEach(([t,s=1,style='bold'],i)=>{c.font=`${style} ${size*s}px Georgia`;c.fillText(t,W/2,H*(i+.5)/lines.length+size*s*.34,W-24)})},w,h)),color:U.dim}));
    // What people have made and what is to be found comes from each island's own file, a piece a frame, after the houses and the signposts.
    function* build(){
      const I=D.info,solidM=grown.solid=sunny({side:THREE.DoubleSide,color:U.dim},{name:'solid'});
      // Where there are too many houses to draw each in full, those far from the reader are plain shapes (`simple`, by sort), as the trees are.
      const sorts=spec.houses(api),simple=spec.simple?.(api)||{};sorts.forEach((g,v)=>{const mine=I.houses.filter((h,i)=>(h[6]??i%sorts.length)===v);if(!mine.length)return;
        if(simple[v]){const n=Math.min(mine.length,low()?26:44),pool=(geo,count,name)=>{const m=quiet(new THREE.InstancedMesh(geo,solidM,count));m.frustumCulled=false;m.setColorAt(0,new THREE.Color(1,1,1));m.name=`${id}-land-${name}`;root.add(m);return m};(grown.homes??=[]).push({mine,near:pool(g,n,'houses'),far:pool(simple[v],mine.length,'houses-far'),cap:n});return}const m=quiet(new THREE.InstancedMesh(g,solidM,mine.length));mine.forEach(([x,z,w,d,a],i)=>{const lit=.62+map(D.light,x,z)/260;M.compose(P3.set(x,heightAt(x,z)-.05,z),Q4.setFromAxisAngle(UP,a+(spec.turned?.(x,z)??0)),S3.set(w,1,d));m.setMatrixAt(i,M);m.setColorAt(i,INK.setRGB(lit,lit,lit))});m.computeBoundingSphere?.();m.name=`${id}-land-houses`;root.add(m)});
      yield;
      // Signposts where the ways part: a board to each way, with the places it leads to and how far they are.
      const post=kit();post.pole([[0,-.3,0],[.01,1.2,.01],[0,2.55,0]],.055,{sides:7,colour:0x5b4a37});const postG=plain(post);
      for(const [x,z,arms,home] of I.signs){const y=heightAt(x,z),whole=new THREE.Group();root.add(whole);(grown.signs??=[]).push([whole,x,z]);put(postG,solidM,'post',x,y,z,whole);bump({x,z,r:.12});const sorted=[...arms].sort((a,b)=>a[1][0][1]-b[1][0][1]);if(home!=null&&!sorted.some(a=>{if(Math.abs(Math.atan2(Math.sin(a[0]-home),Math.cos(a[0]-home)))<.5){a[2]=true;return true}return false}))sorted.push([home,[],true]);
        sorted.forEach(([a,to,square],i)=>{const say=[...square?[spec.home]:[],...to.slice(0,square?2:3).map(([k,m])=>`${PLACES[k][0]}, ${m} m`)];const w=1.75,h=.15*say.length+.09,g=new THREE.Group();g.position.set(x,y+2.35-.02-sorted.slice(0,i).reduce((s,q)=>s+.16*(Math.min(q[1].length,q[2]?2:3)+(q[2]?1:0))+.12,0)-h/2,z);g.rotation.y=a-Math.PI/2;whole.add(g);
          const face=placard(say.map(t=>[t,1,'bold']),512,Math.round(512*h/w),{size:34});for(const s of [1,-1]){const m=put(own(new THREE.PlaneGeometry(w,h)),face,'arm',w/2+.06,0,s*.034,g);if(s<0)m.rotation.y=Math.PI;mark(m,{type:id+'-post',title:'A signpost',author:say.join('  ·  '),action:'READ'})}const b=kit();b.plank(w/2+.04,0,0,w+.12,h+.03,.036,{colour:0x4d3e2d,wear:.008});put(plain(b),solidM,'arm-back',0,0,0,g)})}
      yield* spec.pieces(api)}
    // The chart by the way out: the ground in relief, its tracks, and the places found filled in on it.
    function chart({title,W=1024,tall=82}){const I=D.info,H=D.heights,h=Math.round(W*I.nz/I.nx);return {w:W,h:h+96,draw(c){
        c.fillStyle='#b7a67f';c.fillRect(0,0,W,h+96);const u=W/I.nx;
        for(let j=0;j<I.nz-1;j++)for(let i=0;i<I.nx-1;i++){const k=j*I.nx+i,y=H[k]/256;if(y<0)continue;const s=Math.max(-1,Math.min(1,(H[k+1]-H[k]+H[k+I.nx]-H[k])/256*.32)),v=.86+.26*s,t=Math.min(1,y/tall);c.fillStyle=`rgb(${(118+42*t)*v|0},${(122+8*t)*v|0},${(78+2*t)*v|0})`;c.fillRect(i*u,j*u,u+.7,u+.7)}
        const X=x=>(x-I.x0)/I.step*u,Z=z=>(z-I.z0)/I.step*u;c.strokeStyle='#5b3a26';c.lineWidth=2.2;c.lineJoin='round';for(const [,,pts] of I.tracks){c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));c.stroke()}
        const have=[...found];c.textAlign='center';for(const k of NAMES){const p=I.spots[k],on=have.includes(k),x=X(p[0]),y=Z(p[1]);c.fillStyle=on?'#6e1f14':'#e6d9b4';c.strokeStyle='#2c1c10';c.lineWidth=2.5;c.beginPath();c.arc(x,y,7,0,7);c.fill();c.stroke();c.font='bold 24px Georgia';const t=on?PLACES[k][0]:'?',w=c.measureText(t).width/2+6;c.lineWidth=5;c.strokeStyle='rgba(205,190,150,.85)';const tx=Math.max(w,Math.min(W-w,x));c.strokeText(t,tx,y-15);c.fillStyle='#23160c';c.fillText(t,tx,y-15)}
        c.fillStyle='#6e1f14';c.beginPath();c.rect(X(0)-7,Z(0)-7,14,14);c.fill();c.fillStyle='#23160c';c.font='bold 24px Georgia';c.fillText('YOU ARE HERE',X(0),Z(0)-14);
        // North, worked out from the way the square faces.
        const a=I.turn,nx=Math.sin(a),nz=Math.cos(a);c.save();c.translate(W-80,h-90);c.strokeStyle=c.fillStyle='#2c1c10';c.lineWidth=3;c.beginPath();c.moveTo(-nx*42,-nz*42);c.lineTo(nx*42,nz*42);c.stroke();c.beginPath();c.moveTo(nx*54,nz*54);c.lineTo(nx*32-nz*10,nz*32+nx*10);c.lineTo(nx*32+nz*10,nz*32-nx*10);c.fill();c.font='bold 26px Georgia';c.fillText('N',nx*74,nz*74+9);c.restore();
        c.fillStyle='#2f3b38';c.fillRect(0,h,W,96);c.fillStyle='#c4b48e';c.font='bold 34px Georgia';c.fillText(title,W/2,h+42);c.font='italic 24px Georgia';c.fillText(`${have.length} of ${NAMES.length} places found · follow the signposts`,W/2,h+76)}}}
    // The way that has most open water in front of it.
    function toSea(x,z){let best=[0,-1];for(let a=0;a<6.28;a+=.13){let n=0;for(let e=3;e<46;e+=1.5)if(map(D.shore,x+Math.sin(a)*e,z+Math.cos(a)*e)<122)n++;if(n>best[1])best=[a,n]}return best[0]}
    function downhill(x,z,r){let best=[0,1e9];for(let a=0;a<6.28;a+=.13){const h=heightAt(x+Math.sin(a)*r,z+Math.cos(a)*r);if(h<best[1])best=[a,h]}return best[0]}

    // ---------- lifecycle ----------
    let pending=[];
    function begin(parent,craft){if(root||!D)return false;C=craft;root=new THREE.Group();root.name=id+'-land';root.position.set(at.x,at.y||0,at.z);root.visible=false;root.userData.performanceDynamic=true;parent.add(root);grown={};alive=[];
      const s=D.info.sun,al=spec.sun||.54;U={sun:{value:new THREE.Vector3(s[0]*Math.cos(al),Math.sin(al),s[1]*Math.cos(al)).normalize()},time:{value:0},haze:{value:new THREE.Color(spec.haze||0xb9c0c0)},glow:{value:new THREE.Color(spec.glow||0xf0cf9c)},dim:0xb4b4b4,dimTo:.456};
      pending=[layGround,...D.far?[layFar]:[],...D.info.walls?[layWalls]:[],growAll,build,()=>{root.visible=true;lastGrow=[1e9,1e9]}];return true}
    function next(){if(!pending.length)return false;const r=pending[0]();if(typeof r?.next==='function'){pending[0]=()=>r.next().done?undefined:r}else pending.shift();return pending.length>0}
    function end(){if(!root)return;root.removeFromParent();root=null;pending=[];for(const t of owned.splice(0))t.dispose?.();marks=[];alive=[];grown=null;deck=null;spec.end?.()}
    function tick(t,dt,{scene=null,ambient=null}={}){
      if(!root||pending.length)return;time=t;U.time.value=isReducedMotion()?0:t;const x=player.pos.x-at.x,z=player.pos.z-at.z;
      grown.underfoot(x,z);
      if(Math.hypot(x-lastGrow[0],z-lastGrow[1])>2.5){lastGrow=[x,z];around(x,z);for(const [g,a,b] of grown.signs)g.visible=Math.hypot(a-x,b-z)<75}
      const eye=camera?.position||player.pos;grown.sky.position.set(eye.x-at.x,Math.max(0,eye.y-2),eye.z-at.z);grown.sea.position.set(0,0,0);
      if(scene){scene.background?.copy?.(U.haze.value).multiplyScalar(U.dimTo);if(scene.fog){scene.fog.color.copy(U.haze.value).multiplyScalar(U.dimTo);scene.fog.density=AIR}const f=grown.far.material.uniforms;f.uFog.value.copy(scene.fog?.color||U.haze.value);f.uThick.value=AIR}
      for(const [f,g] of alive)if(Math.hypot(g.position.x-x,g.position.z-z)<45)f.tick?.(t,dt);
      spec.tick?.(t,dt,api);
      // Come to a place, and it is told and kept.
      let here=null;for(const k of NAMES){const s=D.info.spots[k];if(Math.hypot(s[0]-x,s[1]-z)<(spec.near?.[k]||9))here=k}
      if(here!==lastPlace){lastPlace=here;if(here&&!found.has(here)){found.add(here);try{storage?.setItem(KEY,JSON.stringify([...found]))}catch(e){}analytics?.track?.(spec.event,{place:here});playSample?.('pageTurn',.3,.7);
        showNotice(`${PLACES[here][1]} ${found.size===NAMES.length?'You have now stood in every place on the island’s signposts.':`You have found ${found.size} of the island’s ${NAMES.length} places.`}`,8)}else if(here)showNotice(PLACES[here][0],3)}}
    function interact(object){const d=object?.userData;if(!d)return false;
      if(d.type===id+'-place'){const p=PLACES[d.place];if(openCard&&!spec.untold?.includes(d.place))openCard({kicker:spec.kicker,title:p[0],text:p[2],id:spec.books?.[d.place]||spec.book,passage:QUOTES[d.place]||null});else showNotice(`${p[0]}: ${p[2]}`,14);return true}
      if(d.type===id+'-post'||d.type===id+'-card2'){showNotice(d.type===id+'-post'?d.author:`${d.title}: ${d.author}`,d.author.length>160?13:8);return true}
      return !!spec.interact?.(d,api)}
    // What an island's own file is handed to build with.
    const spot=k=>D.info.spots[k],toward=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
    const api={clear,THREE,canvasTexture,own,kit,rock,plain,cards,sunny,put,quiet,mark,stand,cardFor,placard,picture,spot,toward,heightAt,open,bump,hash,downhill,toSea,onDeck,smooth,figure,low,showNotice,playSample,P3,Q4,S3,M,UP,INK,map:(m,x,z)=>map(D[m]||m,x,z),
      set deck(v){deck=v},get C(){return C},get D(){return D},get U(){return U},get grown(){return grown},get root(){return root},get alive(){return alive}};
    return {load:fetchLand,use,chart,begin,next,end,tick,interact,open,heightAt,floorAt,onLand,downhill,places:PLACES,quotes:QUOTES,names:NAMES,get data(){return D},get ready(){return !!D},get failed(){return failed},get built(){return !!root&&!pending.length},get begun(){return !!root},get marks(){return marks},get root(){return root},get found(){return [...found]}};
  };
  window.createIslandLand.read=read;
})();
