// The two who live in the Grand Hall, Clio and the librarian (26 December 2026, the owner's wish: they were balls, cones and
// tubes, and looked cartoony). Their skins are sculpted by scripts/figures (assets/figures/*.bin.gz), fetched here, and
// moved by bones. game.js still steers the old simple shapes, now unseen: they answer the reader's look, and each frame
// this reads where they have been put (Clio's head, tail, breath, blink and curl) and poses the figure to match. If a file
// cannot be had, the simple shapes are shown again. Clio's coat is drawn in shells, fewer the further off she is; no lights.
window.createResidents=function({THREE,load,lowPower=false}){
  const {MathUtils:{damp,clamp,lerp}}=THREE,PI=Math.PI;
  const kept=new Map(),fetched=name=>{if(!kept.has(name))kept.set(name,load(name).catch(e=>{kept.delete(name);throw e}));return kept.get(name)};
  load=load||(async name=>{const r=await fetch(`assets/figures/${name}.bin.gz?v=9`);if(!r.ok)throw Error(`${name}: ${r.status}`);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()});
  function read(buffer){
    const len=new DataView(buffer).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,len))),n=h.n,B=new Uint8Array(buffer,4+len);let o=0;
    const words=m=>{const a=new Uint32Array(m);let v=0;for(let i=0;i<m;i++){v=(v+B[o+i]+(B[o+m+i]<<8))&65535;a[i]=v}o+=m*2;return a},bytes=()=>{const a=B.subarray(o,o+n);o+=n;return a};
    const [lo,hi]=h.box,P=new Float32Array(n*3);for(let a=0;a<3;a++){const w=words(n);for(let i=0;i<n;i++)P[i*3+a]=lo[a]+w[i]*16/65535*(hi[a]-lo[a])}
    const weave=(k,T)=>{const a=new T(n*k);for(let c=0;c<k;c++){const b=bytes();for(let i=0;i<n;i++)a[i*k+c]=b[i]}return a};
    const N=weave(3,Int8Array),C=weave(3,Uint8Array),fur=weave(2,Uint8Array),comb=weave(3,Int8Array),J=weave(4,Uint8Array),W=weave(4,Uint8Array),I=words(h.i);
    const g=new THREE.InstancedBufferGeometry();g.instanceCount=1;const F=THREE.BufferAttribute;
    const color=new Float32Array(n*3);for(let i=0;i<n*3;i++)color[i]=(C[i]/255)**2;
    const four=(a)=>{const b=new Int8Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<3;c++)b[i*4+c]=a[i*3+c];return b};
    const weights=new Float32Array(n*4);for(let i=0;i<n;i++){let s=0;for(let c=0;c<4;c++)s+=W[i*4+c];for(let c=0;c<4;c++)weights[i*4+c]=W[i*4+c]/(s||1)}
    g.setIndex(new F(n>65535?I:new Uint16Array(I),1));g.setAttribute('position',new F(P,3));g.setAttribute('normal',new F(four(N),4,true));g.setAttribute('color',new F(color,3));g.setAttribute('fur',new F(fur,2,false));g.setAttribute('comb',new F(four(comb),4,true));g.setAttribute('skinIndex',new F(J,4));g.setAttribute('skinWeight',new F(weights,4));
    const bones={},list=[],rest=h.bones.map(b=>b.slice(2));for(const [name,p,x,y,z] of h.bones){const b=new THREE.Bone();b.name=name;const q=p<0?[0,0,0]:rest[p];b.position.set(x-q[0],y-q[1],z-q[2]);if(p>=0)list[p].add(b);list.push(b);bones[name]=b;b.userData.rest=new THREE.Vector3(x,y,z)}
    return {g,bones,list}}
  const NOISE=`float hsh(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float nse(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  function finish(kind,shells){
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:kind==='fur'?.88:.9}),u={shells:{value:1},long:{value:.075},fine:{value:1}/* how fine the hairs are: more for a small figure */};m.userData.u=u;m.customProgramCacheKey=()=>'resident-'+kind;
    m.onBeforeCompile=s=>{s.uniforms.shells=u.shells;s.uniforms.furLong=u.long;s.uniforms.fine=u.fine;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fur;attribute vec3 comb;varying vec3 vRest;varying vec3 vComb;varying vec2 vFur;varying float vLay;uniform float shells;uniform float furLong;');
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vRest=position;vComb=comb;vFur=vec2(fur.x/255.,fur.y);vLay=shells>1.?float(gl_InstanceID)/(shells-1.):0.;
        ${kind==='fur'?`vec3 lie=comb-normal*dot(comb,normal);lie/=max(length(lie),.001);vec3 lift=normalize(normal*(1.-.55*vLay)+lie*(.35+.95*vLay));transformed+=lift*furLong*vFur.x*(shells>1.?vLay:.4);`:''}`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying vec3 vComb;varying vec2 vFur;varying float vLay;uniform float shells;uniform float fine;\n${NOISE}`);
      s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',kind==='fur'?`#include <color_fragment>
        vec3 cd=normalize(vComb+vec3(1e-4));vec3 hr=vRest*fine;vec3 q=hr-cd*dot(hr,cd)*.86;float strand=nse(q*vec3(190.))*.62+nse(q*vec3(390.)+7.)*.38;float lock=nse((hr-cd*dot(hr,cd)*.6)*24.);
        float hairy=smoothstep(.02,.12,vFur.x);if(vLay>0.&&(vFur.x<.015||strand*.86+lock*.3<vLay*.86+.12))discard;
        float depth=shells>1.?mix(1.,mix(.36,1.18,pow(vLay,.8)),hairy):1.;float far=clamp(length(fwidth(hr))*130.-.25,0.,1.);strand=mix(strand,.52,far);/* too far to tell the hairs apart: no speckle */diffuseColor.rgb*=mix(depth,mix(1.,.86,hairy),far*.6)*mix(1.,.62+.62*strand+.25*(lock-.5),hairy);
        if(vFur.y>8.5&&vFur.y<9.5){// the White Rabbit's waistcoat: a wool check
          vec3 R=vRest;float a=atan(R.x,R.y-.165)*.078,near=clamp(1.6-length(fwidth(R))*420.,0.,1.);vec2 g=abs(fract(vec2(a,R.z)/.021)-.5)*2.,h=abs(fract(vec2(a,R.z)/.021+.5)-.5)*2.;float line=max(smoothstep(.8,.86,g.x),smoothstep(.8,.86,g.y)),fine=max(smoothstep(.93,.97,h.x),smoothstep(.93,.97,h.y));
          diffuseColor.rgb*=mix(1.,.46,line*near)*mix(1.,.8+.4*abs(fract((a+R.z)*420.)-.5)*2.,near);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.2,.09),fine*.55*near);}`
      :`#include <color_fragment>
        float k=vFur.y+.1;vec3 R=vRest;
        if(k>2.&&k<3.&&R.y<.768||k>3.&&k<4.&&R.y<.062)discard;
        float open=abs(R.x)-(R.y>1.16?(R.y-1.16)*.36+.004:.0-.001);bool front=R.z>.02&&R.y<1.5&&R.y>.76&&abs(R.x)<.16;
        if(k>2.&&k<3.&&(front&&open<0.||R.y>1.45&&length(vec2(R.x,R.z+.025))<.088)){k=6.1;diffuseColor.rgb=vec3(.56,.52,.44)*(.62+.38*smoothstep(0.,.03,-open+(R.y>1.45?.03:0.)))*(R.y<1.45?mix(.6,1.,smoothstep(.0,.0028,abs(R.x))):1.);if(R.y<1.45)for(int i=0;i<3;i++){float d=length(vec2(R.x,R.y-1.42+float(i)*.065));diffuseColor.rgb*=mix(.55,1.,smoothstep(.0045,.0062,d));}}
        else if(k>2.&&k<3.&&front&&open<.024){float side=R.x>0.?1.:0.;diffuseColor.rgb*=.78+.3*abs(fract(R.y*110.)-.5)*2.;diffuseColor.rgb*=mix(.4,1.,smoothstep(0.,.003,open))*mix(.55,1.,smoothstep(0.,.0025,.024-open));if(R.y<1.15)for(int i=0;i<5;i++){float d=length(vec2(R.x-.012,R.y-1.13+float(i)*.082));if(d<.0085){diffuseColor.rgb=vec3(.09,.05,.03)*(d>.0068?1.6:1.);if(length(vec2(abs(R.x-.012)-.0022,R.y-1.13+float(i)*.082))<.0012)diffuseColor.rgb*=.2;}}}
        else if(k>2.&&k<3.&&R.y<.81){diffuseColor.rgb*=.7+.35*abs(fract(atan(R.x,R.z+.02)*30.)-.5)*2.;}
        else if(k>2.&&k<3.){float a=atan(R.x,R.z+.02);float rib=abs(fract(a*17.)-.5)*2.;float st=abs(fract(R.y*150.+rib*.5)-.5)*2.;diffuseColor.rgb*=.66+.3*rib+.16*st;}
        else if(k>3.&&k<4.){float t=nse(R*vec3(230.,240.,230.))*.5+nse(R*vec3(420.,130.,420.)+4.)*.5;diffuseColor.rgb*=.55+.9*t;}
        else if(k>4.&&k<5.){diffuseColor.rgb*=.95+.1*nse(R*620.);
          if(R.y>1.5&&R.z>.045){float ax=abs(R.x);// brows, lashes and mouth, too fine for the skin's own points
            float arch=1.6272+.0035*smoothstep(.012,.036,ax)-.006*smoothstep(.036,.054,ax),wide=mix(.0033,.0014,smoothstep(.02,.053,ax));float hair=nse(vec3(R.x*900.-R.y*500.*sign(R.x),R.y*260.,3.));
            float brow=smoothstep(wide,wide*.35,abs(R.y-arch))*smoothstep(.0125,.018,ax)*smoothstep(.055,.047,ax);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.075,.05),brow*(.35+.45*hair));
            if(R.z>.075&&ax<.0235){float line=1.5403+ax*ax*6.,up=.0048*(1.-ax*ax*1900.)*(1.-.22*smoothstep(.004,.0,ax)),down=.0066*(1.-ax*ax*2000.),d=R.y-line;float lip=d>0.?smoothstep(up+.0012,up-.0008,d):smoothstep(down+.0014,down-.001,-d);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.215,.17),lip*.62*smoothstep(.0235,.019,ax));diffuseColor.rgb*=1.-.68*smoothstep(.0011,.0002,abs(d))*smoothstep(.0225,.0185,ax);}}}
        else if(k>5.&&k<6.){vec3 q=vec3(atan(R.x,R.y-1.62)*46.,R.z*26.,R.y*14.);float s=nse(q)*.6+nse(q*vec3(3.1,1.4,1.4))*.4;diffuseColor.rgb*=.42+1.1*s;}
        else if(k>6.&&k<7.){diffuseColor.rgb*=.92+.14*nse(R*vec3(700.,700.,300.));}`);
      if(kind==='fur')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float rimF=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);outgoingLight+=vec3(.05,.045,.04)*rimF*vFur.x*(.4+.6*vLay);\n#include <opaque_fragment>`);
      else s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vFur.y>3.5&&vFur.y<4.5)roughnessFactor=.58;if(vFur.y>4.5&&vFur.y<5.5)roughnessFactor=.6;if(vFur.y>6.5)roughnessFactor=.4;');};
    return m}
  // Shell and hide (the tortoises): the seams and growth rings of the shell's plates, and the scales of the skin, drawn and
  // raised here, as the skin's own points are too far apart for them. PLATES is scripts/figures/tortoise.mjs's (a test checks).
  const PLATES=[[0,.66,.44],[0,.744,.22],[0,.76,0],[0,.744,-.22],[0,.66,-.44],[.32,.597,.36],[.32,.673,.12],[.32,.673,-.12],[.32,.597,-.36]];
  function hide(warped=false){
    const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),u={shells:{value:1},long:{value:0},worn:{value:.5}};m.userData.u=u;m.customProgramCacheKey=()=>'resident-hide'+(warped?'-warped':'');
    m.onBeforeCompile=s=>{s.uniforms.worn=u.worn;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fur;varying vec3 vRest;varying vec2 vFur;'+(warped?'attribute vec3 rest;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvRest='+(warped?'rest':'position')+';vFur=vec2(fur.x/255.,fur.y);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying vec2 vFur;uniform float worn;float relief=0.;\n${NOISE}
        vec2 plate(vec3 R){vec3 q=vec3(abs(R.x),R.y,R.z);if(q.y<.4){float a=atan(q.x/.5,q.z/.63)/3.14159*11.,f=fract(a);return vec2(min(.4-q.y,(.5-abs(f-.5))*.155),floor(a)+(R.x<0.?20.:40.));}
          float a=9.,b=9.,id=0.;${PLATES.map((p,i)=>`{float d=distance(q,vec3(${p.map(v=>v.toFixed(3)).join()}));if(d<a){b=a;a=d;id=${i}.;}else if(d<b)b=d;}`).join('')}return vec2(min((b-a)*.5,q.y-.4),id+(R.x<0.&&id>4.5?9.:0.));}
        vec3 jit(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
        vec2 scales(vec3 x){vec3 i=floor(x-.5),f=x-i;float a=9.,b=9.,k=0.;for(int n=0;n<8;n++){vec3 g=vec3(float(n&1),float(n>>1&1),float(n>>2&1)),j=jit(i+g),r=g+.5+(j-.5)*.7-f;float d=dot(r,r);if(d<a){b=a;a=d;k=j.x;}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),k);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        {vec3 R=vRest;float k=vFur.y+.1,px=length(fwidth(R));
        if(k>1.&&k<2.){vec2 c=plate(R);float n=nse(R*21.),e=c.x+(n-.5)*.004,wd=.0042+px*.5,seam=(1.-smoothstep(wd*.35,wd,e))*min(1.,.0055/wd);
          // rings within rings, a year or a season each, rubbed away over the top
          float age=c.x*(92.+34.*nse(R*4.+c.y))+(nse(R*11.)-.5)*1.5,rub=worn*smoothstep(.38,.62,nse(R*5.+c.y)+.35*smoothstep(.45,.75,R.y)),fade=clamp(1.6-px*260.,0.,1.),ring=(abs(fract(age)-.5)*2.)*(1.-rub*.9)*fade*smoothstep(.004,.012,c.x);
          float grit=nse(R*160.),pit=nse(R*62.);relief=-seam*.0045+ring*.0008+(grit*.0004+pit*.0011)*fade;
          diffuseColor.rgb*=(1.-.62*seam)*(.91+.12*ring)*(.82+.36*pit*mix(.5,1.,fade));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4,.4,.2)))*vec3(1.25,1.18,1.06),rub*.6);diffuseColor.rgb*=.9+.2*fract(sin(c.y*12.9)*437.5);}
        else if(k>2.&&k<3.){vec2 a=scales(R*vec3(96.,96.,120.)),b=scales(R*36.);float f1=clamp(1.5-px*150.,0.,1.),f2=clamp(1.5-px*60.,0.,1.),big=smoothstep(.25,.6,vFur.x);
          float s1=smoothstep(-.02,.2,a.x)*f1+.8*(1.-f1),s2=smoothstep(-.01,.13,b.x)*f2+.86*(1.-f2),s=mix(s1,s2,big);
          // creases across the neck and in the bends of the legs
          float cr=R.y>.29&&R.z>.36&&R.z<.8?smoothstep(.66,.42,nse(vec3(R.x*11.,R.y*11.,R.z*58.)))*(1.-big):0.;relief=mix(s1*.0011,s2*.0028,big)-.0035*(1.-cr)*step(.001,cr)+nse(R*230.)*.0003*f1;
          diffuseColor.rgb*=mix(.62,1.08,s)*(.86+.26*mix(a.y,b.y,big));if(cr>0.)diffuseColor.rgb*=.66+.4*cr;}
        else if(k>3.){relief=nse(R*vec3(150.,60.,60.))*.0006;diffuseColor.rgb*=.8+.35*nse(R*vec3(130.,130.,50.));}
        if(R.z>.872&&R.y>.4){float ax=abs(R.x),line=R.y-(.4275+.011*smoothstep(.972,.94,R.z)-.012*smoothstep(.93,.885,R.z));float mouth=1.-smoothstep(.0004,.0019+px,abs(line));diffuseColor.rgb*=1.-.62*mouth*smoothstep(.875,.89,R.z);relief-=mouth*.002;}}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 gr=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2);normal=normalize(abs(det)*normal-gr);}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vFur.y>.5&&vFur.y<1.5)roughnessFactor=mix(.74,.6,worn);if(vFur.y>2.5)roughnessFactor=.55;')};
    return m}
  // The hall's lamps and the reader's lantern are strong and near: let down what they do, so black stays black and skin stays skin.
  const temper=(m,k=1,dark=.6)=>{const own=m.onBeforeCompile,key=m.customProgramCacheKey?.()??'';m.onBeforeCompile=s=>{own?.call(m,s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float lit=dot(outgoingLight,vec3(.3,.5,.2))/max(dot(diffuseColor.rgb,vec3(.3,.5,.2)),.02);outgoingLight*=${dark.toFixed(2)}/(1.+${(dark*k).toFixed(3)}*lit);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'tempered-'+key+k+'-'+dark;return m};
  function stand(data,kind){const m=temper(kind==='hide'?hide(!!data.g.attributes.rest):finish(kind),1,kind==='fur'?.55:.6),mesh=new THREE.SkinnedMesh(data.g,m);mesh.add(data.list[0]);mesh.bind(new THREE.Skeleton(data.list));mesh.raycast=()=>{};mesh.userData.performanceDynamic=true;
    /* Not drawn when it is out of the picture, whatever pose it is in: the ball is the resting figure's, with room to stretch. */data.g.computeBoundingSphere();mesh.boundingSphere=data.g.boundingSphere.clone();mesh.boundingSphere.radius*=1.45;return mesh}
  // How many shells of fur are drawn is settled each time a figure is about to be drawn, for whoever is looking. It used to be settled
  // as the figure moved, and one whose room was asleep kept its whole coat: the attic's kitten cost 90,000 triangles in every frame,
  // in the Grand Hall and on every island (27 December 2026). Past GONE metres nothing of it is drawn.
  const GONE=60;
  function coat(mesh,data,shellsAt){const u=mesh.material.userData.u,at=new THREE.Vector3(),eye=new THREE.Vector3();let shells=-1;
    const shed=camera=>{if(!camera)return 99;camera.getWorldPosition(eye);const d=eye.distanceTo(mesh.localToWorld(at.copy(mesh.boundingSphere.center))),n=d>GONE?0:shellsAt(d);if(n!==shells){shells=n;data.g.instanceCount=n;u.shells.value=Math.max(1,n)}return d};
    mesh.onBeforeRender=(renderer,scene,camera)=>{shed(camera)};return shed}
  const small=(g,m,p,parent)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.raycast=()=>{};o.userData.performanceDynamic=true;parent.add(o);return o};
  // Fixed parts under one bone become one mesh a material.
  function fuse(root){root.updateMatrixWorld(true);const back=root.matrixWorld.clone().invert(),sets=new Map();root.traverse(o=>{if(o.isMesh)(sets.get(o.material)||sets.set(o.material,[]).get(o.material)).push(o)});
    const made=[];for(const [m,list] of sets){const P=[],N=[],v=new THREE.Vector3();for(const o of list){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,M=back.clone().multiply(o.matrixWorld),Q=new THREE.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(Q).normalize();N.push(v.x,v.y,v.z)}o.geometry.dispose()}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));made.push([g,m])}
    root.clear();for(const [g,m] of made)small(g,m,[0,0,0],root)}
  function iris(draw,size=128){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
  const local=(bone,p)=>[p[0]-bone.userData.rest.x,p[1]-bone.userData.rest.y,p[2]-bone.userData.rest.z];

  // ---- Clio ----
  // handles: {cat, head, body, tail, legs, eyes}, the shapes game.js steers.
  async function clio(handles){
    const {cat,head,body,tail,legs,eyes}=handles;
    return feline(read(await fetched('clio')),{name:'clio',frame:cat,mover:cat,size:()=>cat.scale.x,hat:head.children.find(o=>o.name==='clio-hat'),
      steer(){const curled=!!legs.length&&!legs[0].visible,low=!curled&&head.position.y<.95;return {curled,low,sits:head.position.y<1.32,lift:!curled&&cat.position.y>.3?.1:0/* on her perches: they were measured for the old shape, whose paws hung lower */,
        hx:head.position.x-(curled?.6:.68),hy:head.position.y-(curled?.6:low?.6:1.12),hz:head.position.z,roll:head.rotation.z,lash:tail.rotation.x,breath:(body.scale.y-.8)/.8,shut:1-clamp(((eyes[0]?.scale.y??1)-.1)/.9,0,1)}}})}

  // ---- the kittens: Marmalade in the attic (ginger) and the little grey one of the lullaby ----
  // handles: {cat, head, body, tail, legs}, the old shapes their rooms steer; they face +z, and are a third of Clio's size.
  async function kitten(handles,{coat='ginger',size=.37}={}){
    const {cat,head,body,tail,legs}=handles,data=read(await fetched('kitten')),R=n=>data.bones[n].userData.rest;
    if(coat==='grey'){const c=data.g.attributes.color.array,k=data.g.attributes.fur.array;for(let i=0;i<k.length/2;i++)if(!k[i*2+1]){const l=Math.sqrt(c[i*3]*.45+c[i*3+1]*.45+c[i*3+2]*.1);c[i*3]=.5*l**1.5;c[i*3+1]=.515*l**1.5;c[i*3+2]=.56*l**1.5}}
    const frame=new THREE.Group(),up=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),turn=new THREE.Quaternion().setFromAxisAngle(up,-PI/2);frame.scale.setScalar(size);frame.quaternion.copy(turn);cat.add(frame);
    const f=feline(data,{name:'kitten-'+coat,frame,mover:cat,size:()=>size,head:[1.17,1.24,1.3],fur:.062,stride:.72,pupil:.17,iris:coat==='grey'?['#e8dc9a','#d9bf63','#b08a36','#3a2c12']:['#cfe3a0','#9cc070','#5f8d45','#22331a'],lid:coat==='grey'?0x77787e:0xb8622a,
      poses:P=>{P.stand.root=[R('root').x,R('root').y];P.stand.fore=[R('pawL').x,R('pawL').y];P.stand.hind=[R('hockL').x,R('hockL').y];P.stand.neck=.08;P.stand.tail=[.5,.35,.15,-.1,-.2,-.2];
        Object.assign(P.sit,{root:[-.2,.225],pitch:.62,fore:[.28,.115],hind:[-.07,.06]});Object.assign(P.lap,{root:[R('root').x,.55],fore:[.34,.115],hind:[...P.stand.hind],neck:-.62});Object.assign(P.curl,{root:[-.3,.18],fore:[.36,.06],hind:[-.26,.05]});
        P.reach=Object.assign(JSON.parse(JSON.stringify(P.stand)),{root:[.02,.43],pitch:.95,loin:.12,chest:.02,neck:-.1,fore:[.86,1.02],hind:[-.1,.2],hock:.1,tail:[-.5,-.2,.1,.1,.2,.2]})},
      steer(t){const curled=!legs[0].visible,reach=cat.rotation.x<-.4;// the old shape was tipped over to scratch: this one stands up to it
        if(reach){q.copy(cat.quaternion).invert();frame.quaternion.setFromAxisAngle(up,cat.rotation.y).premultiply(q).multiply(turn)}else frame.quaternion.copy(turn);
        const low=!curled&&!reach&&head.rotation.x>.3;frame.position.z=lerp(frame.position.z,low?-.13:0,.12);// a longer neck than the old shape: she stands back from the dish
        return {curled,reach,low,sits:true,lift:0,hx:0,hy:0,hz:0,roll:0,lash:tail.rotation.z*.7,breath:curled?(body.scale.y-.61)/.61:0,shut:0,claw:reach?t*14:0}}});return f}

  // A cat of any size: her eyes, whiskers and poses, worked out in her own frame (she faces +x).
  // `mover` is what goes about the room, `steer()` says how she is just now.
  function feline(data,{name:called,frame:cat,mover,size,steer,hat,poses,head:HS=[1,1,1],fur=.075,stride=1,pupil=.13,iris:shades=['#c9d58f','#a9bd78','#7f9a5e','#2a3320'],lid:lidShade=0x15100e}){
    const B=data.bones,mesh=stand(data,'fur'),u=mesh.material.userData.u;mesh.name=called;u.long.value=fur;cat.add(mesh);const shed=coat(mesh,data,d=>lowPower?(d<3?5:d<6?3:d<12?2:1):d<4.5?14:d<8?9:d<14?5:d<24?2:1);const face=new THREE.Group();face.scale.set(...HS);B.head.add(face);
    // Her eyes: pale green, a slit in the lamplight, and lids that close over them.
    const eyeMap=iris((c,S)=>{const g=c.createRadialGradient(S/2,S/2,S*.03,S/2,S/2,S*.5);[0,.45,.8,1].forEach((k,i)=>g.addColorStop(k,shades[i]));c.fillStyle=g;c.fillRect(0,0,S,S);c.globalAlpha=.25;for(let i=0;i<90;i++){const a=i/90*PI*2;c.strokeStyle=i%2?'#dfe7ae':'#55703f';c.beginPath();c.moveTo(S/2+Math.cos(a)*S*.12,S/2+Math.sin(a)*S*.12);c.lineTo(S/2+Math.cos(a)*S*.45,S/2+Math.sin(a)*S*.45);c.stroke()}c.globalAlpha=1;c.fillStyle='#070706';c.beginPath();c.ellipse(S/2,S/2,S*pupil,S*.36,0,0,PI*2);c.fill();c.fillStyle='rgba(255,250,235,.85)';c.beginPath();c.ellipse(S*.62,S*.3,S*.05,S*.06,0,0,PI*2);c.fill()});
    const ball=new THREE.SphereGeometry(.0285,18,14),disc=(()=>{const g=new THREE.SphereGeometry(.0292,20,12,0,PI*2,0,1.12);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/.0292*.55,.5-p.getZ(i)/.0292*.55);g.rotateZ(-PI/2);return g})(),lidG=new THREE.SphereGeometry(.0312,18,10,0,PI*2,0,PI/2);
    const dark=new THREE.MeshStandardMaterial({color:0x0b0a08,roughness:.4}),iri=temper(new THREE.MeshStandardMaterial({map:eyeMap,roughness:.18,emissive:0x8fa866,emissiveMap:eyeMap,emissiveIntensity:.18}),1,.55),lidM=temper(new THREE.MeshStandardMaterial({color:lidShade,roughness:.95}),1.3,.5),lids=[];
    for(const s of [-1,1]){const at=[.222,.117,s*.0725],g=new THREE.Group();g.position.set(...at);g.rotation.y=-s*.24;face.add(g);small(ball,dark,[0,0,0],g);const d=small(disc,iri,[0,0,0],g);d.rotation.x=PI/2;for(const up of [1,-1]){const l=small(lidG,lidM,[0,0,0],g);l.userData.up=up;lids.push(l)}}
    let whiskers;{// whiskers: long and white, drooping a little
      const w=[];for(const s of [-1,1])for(let i=0;i<7;i++){const a=[.285-.006*(i%3),.03-.008*Math.floor(i/3),s*(.045+.004*(i%3))],L=.2+.03*((i*7)%4),y=.35-.16*i,p=t=>[a[0]+(-.18-.1*(i%3))*L*t+.02*t,a[1]+y*L*t*.55-.07*t*t,a[2]+s*L*t];for(let k=0;k<6;k++)w.push(...p(k/6),...p((k+1)/6))}
      const l=whiskers=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(w,3)),new THREE.LineBasicMaterial({color:0xece6da,transparent:true,opacity:.34}));l.raycast=()=>{};l.userData.performanceDynamic=true;face.add(l)}
    if(hat){hat.position.set(.085,.205,0);hat.scale.setScalar(.72);hat.rotation.set(0,0,.3);B.head.add(hat);
      // knitted, soft, and falling over to one side
      const [brim,crown,tip,bobble]=hat.children,wobble=(g,k)=>{const p=g.attributes.position,q=new THREE.Vector3();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const n=1+k*(Math.sin(q.x*73+q.y*51)*Math.sin(q.y*67+q.z*83)*.6+Math.sin(q.z*131+q.x*97)*.4);p.setXYZ(i,q.x*n,q.y*n,q.z*n)}g.computeVertexNormals();return g};
      brim.geometry=wobble(new THREE.TorusGeometry(.17,.058,14,48),.045);bobble.geometry=wobble(new THREE.IcosahedronGeometry(.066,3),.09);bobble.position.set(0,.235,.33);tip.visible=false;crown.position.y=0;
      const g=new THREE.CylinderGeometry(1,1,1,28,22,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,a=Math.atan2(p.getX(i),p.getZ(i)),r=(.172*(1-t)**.85+.012)*(1+.05*Math.sin(a*3+t*9)*t+.03*Math.sin(t*34)*Math.sin(a+1)),y=.33*Math.sin(t*2.05),z=.34*t**2.3,tilt=1.75*t**1.6;p.setXYZ(i,Math.sin(a)*r,y-Math.cos(a)*r*Math.sin(tilt),z+Math.cos(a)*r*Math.cos(tilt))}g.computeVertexNormals();crown.geometry=g;
      crown.material=temper(new THREE.MeshStandardMaterial({color:0x7d1016,roughness:.95,side:THREE.DoubleSide}),1,.55);brim.material=bobble.material=temper(new THREE.MeshStandardMaterial({color:0xd8d0c2,roughness:1}),1,.55)}
    // The poses. Each: where the hips are, how the back bends, and where the feet go.
    const R=n=>B[n].userData.rest,O=(n,p,v)=>v.copy(R(n)).sub(R(p));
    const POSE={
      stand:{root:[-.42,.72],pitch:0,loin:0,chest:0,neck:.12,yaw:[0,0,0,0],tail:[.35,.25,.15,-.15,-.25,-.2],ty:[0,0,0,0,0,0],fore:[.36,.12],hind:[-.52,.24],hock:0,paw:0,lie:0},
      sit:{root:[-.2,.235],pitch:.72,loin:.1,chest:-.02,neck:-.02,yaw:[0,0,0,0],tail:[-.72,-.05,0,0,0,0],ty:[.7,.75,.7,.55,.45,.3],fore:[.36,.12],hind:[-.1,.06],hock:1.25,paw:0,lie:0},
      lap:{root:[-.42,.66],pitch:-.2,loin:-.06,chest:-.08,neck:-.72,yaw:[0,0,0,0],tail:[-.1,-.05,.1,.1,.1,.1],ty:[.1,.1,.1,.2,.2,.2],fore:[.4,.12],hind:[-.52,.24],hock:0,paw:0,lie:0},
      curl:{root:[-.36,.19],pitch:0,loin:0,chest:-.12,neck:-.8,yaw:[.55,-.75,-1.15,-1.7],tail:[-.12,.0,0,0,0,0],ty:[.85,.7,.6,.5,.45,.4],fore:[.46,.06],hind:[-.3,.05],hock:1.35,paw:1.2,lie:1}};poses?.(POSE);
    const s=JSON.parse(JSON.stringify(POSE.stand));let name='stand',still=0,phase=0,go=0,blink=1,last=new THREE.Vector3().copy(mover.position),hy=0,hx=0,hz=0,gy=0,gp=0;
    const mixTo=(to,k)=>{const m=(a,b)=>{for(const key in b)if(Array.isArray(b[key])||typeof b[key]==='object')m(a[key],b[key]);else a[key]=lerp(a[key],b[key],k)};m(s,to)};
    // One leg: hip, knee and ankle in the plane of her side, the ankle put at (tx,ty).
    const leg=(a,b,c,par,ang,ox,oy,tx,ty,bend,foot)=>{const l1=Math.hypot(R(b).x-R(a).x,R(b).y-R(a).y),l2=Math.hypot(R(c).x-R(b).x,R(c).y-R(b).y),dx=tx-ox,dy=ty-oy,d=clamp(Math.hypot(dx,dy),Math.abs(l1-l2)+.012,l1+l2-.002),base=Math.atan2(dy,dx),A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),w1=base+bend*A,kx=ox+Math.cos(w1)*l1,ky=oy+Math.sin(w1)*l1,w2=Math.atan2(oy+Math.sin(base)*d-ky,ox+Math.cos(base)*d-kx),r1=Math.atan2(R(b).y-R(a).y,R(b).x-R(a).x),r2=Math.atan2(R(c).y-R(b).y,R(c).x-R(b).x);
      B[a].rotation.z=w1-r1-ang;B[b].rotation.z=(w2-r2)-(w1-r1);B[c].rotation.z=foot-(w2-r2)};
    const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
    const feet=new THREE.Vector3();
    function tick(dt,t,camera){
      dt=Math.min(dt,.1);const moved=Math.hypot(mover.position.x-last.x,mover.position.z-last.z),speed=dt>0?Math.min(4,moved/dt):0;last.copy(mover.position);const now=steer(t),curled=now.curled,big=size();
      mesh.position.y=now.lift;
      still=speed>.08?0:still+dt;const want=curled?'curl':now.reach?'reach':now.low?'lap':still>1.1&&now.sits?'sit':'stand';
      const snap=(want==='curl')!==(name==='curl');name=want;mixTo(POSE[name],snap?1:1-Math.exp(-dt*(name==='stand'?7:4)));
      go=damp(go,speed>.08&&!curled?1:0,8,dt);phase+=(moved/big)*PI*2/((speed>1.5*Math.min(1,big/.6)?1.25:.92)*stride);
      hx=damp(hx,now.hx,12,dt);hy=damp(hy,now.hy,12,dt);hz=damp(hz,now.hz,12,dt);
      const pant=now.breath+Math.sin(t*1.9)*.008,bob=go*Math.sin(phase*2)*.008;
      const y0=s.root[1]+bob;let mx=0,mz=0;if(s.lie>.5){let a=s.yaw[0],x=0,z=0;const J=['root','loin','chest','neck','head'];for(let i=1;i<5;i++){const l=R(J[i]).x-R(J[i-1]).x;x+=Math.cos(a)*l;z-=Math.sin(a)*l;a+=i<3?s.yaw[i]:s.yaw[3]*.6;mx+=x/4.4;mz+=z/4.4}mx+=s.root[0]}
      B.root.position.set(s.root[0]-hx*.3-mx,y0,-mz);B.root.rotation.set(0,s.yaw[0],s.pitch);B.loin.rotation.set(0,s.yaw[1]+go*Math.sin(phase)*.05,s.loin);B.chest.rotation.set(0,s.yaw[2]-go*Math.sin(phase)*.06,s.chest);
      const breathe=1+pant;B.loin.scale.set(1,breathe,1+pant*1.2);
      const total=s.pitch+s.loin+s.chest,up=clamp(hy*1.1,-.5,.6);B.neck.rotation.set(0,s.yaw[3]*.6-hz*1.2+gy*.35,-total*.42+s.neck+up*.6+go*Math.sin(phase*2)*.02);
      // awake and still, she turns her head to a reader who is close
      let ly=0,lp=0;if(camera&&!curled&&name!=='lap'&&name!=='reach'&&go<.3){camera.getWorldPosition(feet);cat.worldToLocal(feet);const d=Math.hypot(feet.x-.5,feet.z);if(feet.x>.2&&d*big<4.5){ly=clamp(Math.atan2(-feet.z,feet.x-.5),-.9,.9);lp=clamp(Math.atan2(feet.y-1,d),-.2,.75)}}gy=damp(gy,ly,3.5,dt);gp=damp(gp,lp,3.5,dt);
      const look=name==='sit'||name==='stand'?Math.sin(t*.37)*.09+Math.sin(t*.91)*.03:0;
      B.head.rotation.set(now.roll*1.1-s.lie*.45,s.yaw[3]*.4+look*(1-go)*(gy?.4:1)+gy*.65,-(total+B.neck.rotation.z)*(name==='curl'?.35:name==='lap'?.35:1)+up*.35+gp*.75);
      // the legs, each worked out in the frame of the bone it hangs from
      const [cx,cy]=(()=>{let [x,y]=[s.root[0],y0],a=s.pitch,p=rot(R('loin').x-R('root').x,R('loin').y-R('root').y,a);x+=p[0];y+=p[1];a+=s.loin;p=rot(R('chest').x-R('loin').x,(R('chest').y-R('loin').y)*breathe,a);return [x+p[0],y+p[1]]})();
      for(const [k,S] of [['L',0],['R',PI]]){const step=(p,on)=>{const c=((p/(PI*2))%1+1)%1,stance=c<.62?c/.62:0;return c<.62?[(.15-.3*stance)*stride,0]:[(-.15+.3*((c-.62)/.38))*stride,Math.sin((c-.62)/.38*PI)*.085]};
        let [fx,fy]=step(phase+S);fx*=go;fy*=go;const claw=now.claw?Math.sin(now.claw+S)*.09:0;const a=rot(R('armL').x-R('chest').x,R('armL').y-R('chest').y,total);
        leg('arm'+k,'fore'+k,'paw'+k,'chest',total,cx+a[0],cy+a[1],s.fore[0]+fx,s.fore[1]+fy+claw,-1,s.paw-fy*5+(now.claw?1.1:0));
        [fx,fy]=step(phase+S+PI*.5);fx*=go;fy*=go;const h=rot(R('thighL').x-R('root').x,R('thighL').y-R('root').y,s.pitch);
        leg('thigh'+k,'shin'+k,'hock'+k,'root',s.pitch,s.root[0]+h[0],y0+h[1],s.hind[0]+fx,s.hind[1]+fy,1,s.hock-fy*5);B['toe'+k].rotation.z=-s.hock+fy*4;
        const side=k==='L'?-1:1;B['thigh'+k].rotation.y=side*-.1*(name==='sit'?1:0)}
      const lash=curled?0:now.lash;for(let i=0;i<6;i++){const b=B['t'+(i+1)];b.rotation.set(0,s.ty[i]+(name==='sit'||curled?.12:.75)*lash*(.4+i*.22)*Math.cos(t*1.3-i*.7)+(curled?0:Math.sin(t*.8-i*.8)*.035),-s.tail[i])}
      if(name!=='sit'&&name!=='curl')B.t1.rotation.z-=0;
      const shut=curled?1:now.shut;blink=damp(blink,shut,16,dt);const live=((t*.23)%1)<.012?1:0,k=Math.max(blink,live,.02);for(const l of lids)l.rotation.z=l.userData.up>0?lerp(.78,-.78,k):PI+lerp(-.86,-.76,k);
      if(camera){camera.getWorldPosition(feet);const d=feet.distanceTo(cat.getWorldPosition(new THREE.Vector3()));whiskers.material.opacity=clamp(.4*big/Math.max(.4,d),.02,.36);shed(camera)}
    }
    tick(.001,0,null);data.g.instanceCount=u.shells.value=lowPower?6:14;
    return {mesh,tick,bones:B,poses:POSE,get pose(){return name},dispose(){data.g.dispose();mesh.skeleton.dispose();mesh.material.dispose();eyeMap.dispose()}}}

  // ---- the librarian ----
  async function librarian(group,{height=1.1}={}){
    const data=read(await fetched('librarian')),B=data.bones,mesh=stand(data,'cloth');mesh.name='librarian';coat(mesh,data,()=>1);mesh.rotation.y=PI;mesh.scale.setScalar(height);group.add(mesh);
    const white=iris((c,S)=>{c.fillStyle='#d9d0c2';c.fillRect(0,0,S,S);const g=c.createRadialGradient(S/2,S/2,S*.05,S/2,S/2,S*.27);g.addColorStop(0,'#6d6a52');g.addColorStop(.7,'#5a6350');g.addColorStop(1,'#262a24');c.fillStyle=g;c.beginPath();c.arc(S/2,S/2,S*.27,0,PI*2);c.fill();c.fillStyle='#0a0908';c.beginPath();c.arc(S/2,S/2,S*.115,0,PI*2);c.fill();c.fillStyle='rgba(255,250,240,.8)';c.beginPath();c.arc(S*.58,S*.4,S*.032,0,PI*2);c.fill()});
    const eyeG=new THREE.SphereGeometry(.0128,18,14);{const p=eyeG.attributes.position,uv=eyeG.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/.0128*.5,.5+p.getY(i)/.0128*.5)}const eyeM=temper(new THREE.MeshStandardMaterial({map:white,roughness:.3}),1,.6);
    const balls=[-1,1].map(s=>small(eyeG,eyeM,local(B.head,[s*.0305,1.6035,.0735]),B.head));
    // spectacles, thin and round, a little down the nose
    const wire=new THREE.MeshStandardMaterial({color:0x8a6a35,roughness:.35,metalness:.7}),specs=new THREE.Group();specs.position.set(...local(B.head,[0,1.594,.1065]));specs.rotation.x=.1;B.head.add(specs);
    for(const s of [-1,1]){const r=small(new THREE.TorusGeometry(.0205,.00105,6,30),wire,[s*.031,0,-.001],specs);r.rotation.y=s*.12;const arm=small(new THREE.CylinderGeometry(.0009,.0009,.108,5),wire,[s*.0655,.004,-.056],specs);arm.rotation.x=PI/2;arm.rotation.z=s*.2;const hinge=small(new THREE.CylinderGeometry(.0011,.0011,.012,5),wire,[s*.056,.003,-.004],specs);hinge.rotation.z=PI/2;}
    const bridge=small(new THREE.TorusGeometry(.0108,.00105,6,14,PI),wire,[0,-.001,0],specs);bridge.rotation.x=.3;fuse(specs);
    // two old books held against the chest
    const paper=temper(new THREE.MeshStandardMaterial({color:0xa89470,roughness:.95}),1,.6),books=new THREE.Group();books.position.set(...local(B.chest,[0,1.15,.2]));B.chest.add(books);
    for(const [x,y,z,w,h,d,tilt,cover,gilt] of [[.004,-.004,-.022,.215,.275,.034,-.05,0x4a2a22,0],[-.006,.0,.02,.19,.245,.038,.03,0x5d2a26,1]]){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=tilt;books.add(g);const cloth=temper(new THREE.MeshStandardMaterial({color:cover,roughness:.78}),1,.6);
      for(const f of [-1,1])small(new THREE.BoxGeometry(w,h,.0032),cloth,[0,0,f*d/2],g);small(new THREE.BoxGeometry(w-.008,h-.01,d-.003),paper,[-.003,0,0],g);const sp=small(new THREE.CylinderGeometry(d/2+.0015,d/2+.0015,h,14,1,false,0,PI),cloth,[w/2-.002,0,0],g);sp.scale.z=1;sp.rotation.y=0;
      if(gilt){const gold=new THREE.MeshStandardMaterial({color:0xa9843f,roughness:.45,metalness:.55});for(const yy of [h/2-.012,-h/2+.012])small(new THREE.BoxGeometry(w-.022,.0011,.0004),gold,[0,yy,d/2+.0018],g);for(const xx of [-w/2+.012,w/2-.012])small(new THREE.BoxGeometry(.0011,h-.024,.0004),gold,[xx,0,d/2+.0018],g)}}
    fuse(books);
    const last=group.position.clone(),v=new THREE.Vector3(),eye=new THREE.Vector3();let go=0,phase=0,hy=0,hp=0,turn=0,lastYaw=group.rotation.y;
    function tick(dt,t,camera){dt=Math.min(dt,.1);const moved=Math.hypot(group.position.x-last.x,group.position.z-last.z);last.copy(group.position);go=damp(go,moved/Math.max(dt,.001)>.08?1:0,6,dt);phase+=moved/height*PI*2/1.15;
      const a=Math.sin(phase)*go,b=Math.cos(phase*2)*go;B.hips.position.set(Math.sin(phase)*go*.012,.98+b*.008,0);B.hips.rotation.set(0,-a*.05,Math.sin(phase)*go*.012);B.chest.rotation.set(.015+Math.sin(t*1.25)*.006,a*.07+Math.sin(t*.31)*.02,0);
      for(const [k,s] of [['L',1],['R',-1]]){const w=Math.sin(phase)*s,l=Math.max(0,Math.cos(phase)*s);B['leg'+k].rotation.x=-w*.25*go;B['shin'+k].rotation.x=(l*.55+.04)*go;B['foot'+k].rotation.x=(-l*.25+w*.12)*go}
      // the head turns to a reader who is near and more or less in front
      let ty=Math.sin(t*.23)*.1,tp=.08;if(camera){camera.getWorldPosition(eye);v.copy(eye);mesh.worldToLocal(v);const d=Math.hypot(v.x,v.z)*height;if(v.z>-.2&&d<6){ty=clamp(Math.atan2(v.x,v.z),-.85,.85);tp=clamp(-Math.atan2(v.y-1.6,Math.hypot(v.x,v.z)),-.4,.35)}}
      // about the day's business (day-book.js): reading or looking down at something, looking up at it, or asleep on their feet
      const pose=group.userData.pose;if(pose){ty=Math.sin(t*.37)*(pose==='nod'?.03:.16);tp=pose==='up'?-.5:pose==='nod'?.62+Math.sin(t*.9)*.05:.46;B.chest.rotation.x+=pose==='up'?-.04:.07}
      hy=damp(hy,ty,3,dt);hp=damp(hp,tp,3,dt);B.neck.rotation.set(hp*.35,hy*.4,0);B.head.rotation.set(hp*.65,hy*.6,0);
      const shut=group.userData.pose==='nod'||((t*.21)%1)<.012;for(const e of balls)e.scale.y=shut?.2:1}
    tick(.001,0,null);return {mesh,tick,bones:B,books}}

  // ---- Crusoe, his dog, his goats and Poll (crusoe-island.js builds and steers their old shapes, and calls tick) ----
  // What they share: a coat in shells, eyes, a look towards the reader, and nothing drawn once they are far off.
  function creature(data,called,parent,{fur=0,near=2,sphere,kind='fur',most=9}){
    const mesh=stand(data,kind),u=mesh.material.userData.u,eye=new THREE.Vector3(),bits=[];mesh.name=called;u.long.value=fur;mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(...sphere.slice(0,3)),sphere[3]);parent.add(mesh);
    const steps=lowPower?[Math.min(4,most),Math.min(3,most),2,1]:[8,5,3,1],shed=coat(mesh,data,d=>kind==='hide'?1:steps[d<near?0:d<near*2?1:d<near*4?2:3]);
    // where the reader is, in the figure's own frame
    const seen=camera=>{camera.getWorldPosition(eye);return mesh.worldToLocal(eye)};
    const eyes=(draw,r,places,bone,{turn=0,lid=null}={})=>{const map=iris(draw,64),g=new THREE.SphereGeometry(r,16,12),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/r*.5,.5+p.getY(i)/r*.5);const m=temper(new THREE.MeshStandardMaterial({map,roughness:.25}),1,.6);bits.push(map,g,m);return places.map(q=>{const e=small(g,m,local(bone,q),bone);e.rotation.y=Math.sign(q[0])*turn;return e})};
    data.g.instanceCount=u.shells.value=kind==='hide'?1:lowPower?3:5;
    return {mesh,bones:data.bones,shed,seen,eyes,dispose(){data.g.dispose();mesh.skeleton.dispose();mesh.material.dispose();for(const b of bits)b.dispose()}}}
  const ball=(white,rim,middle,pupil,ring,wide=1)=>(c,S)=>{c.fillStyle=white;c.fillRect(0,0,S,S);const g=c.createRadialGradient(S/2,S/2,S*.04,S/2,S/2,S*ring);g.addColorStop(0,middle);g.addColorStop(.7,middle);g.addColorStop(1,rim);c.fillStyle=g;c.beginPath();c.arc(S/2,S/2,S*ring,0,PI*2);c.fill();c.fillStyle='#080706';c.beginPath();c.ellipse(S/2,S/2,S*pupil*wide,S*pupil/wide,0,0,PI*2);c.fill();c.fillStyle='rgba(255,250,240,.8)';c.beginPath();c.arc(S*.59,S*.39,S*.035,0,PI*2);c.fill()};
  // handles.head: the old head, which nods as he speaks.
  async function crusoe(group,{head}={}){
    const data=read(await fetched('crusoe')),f=creature(data,'crusoe',group,{fur:.05,near:2.6,sphere:[0,1.25,0,1.4]}),B=f.bones,mesh=f.mesh,balls=f.eyes(ball('#cfc4b2','#1f2a30','#5d7078',.11,.27),.0128,[[-.0305,1.6035,.0735],[.0305,1.6035,.0735]],B.head),v=new THREE.Vector3();
    let hy=0,hp=0,last=group.rotation.y,step=0,go=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);const d=f.shed(camera);let turned=group.rotation.y-last;last=group.rotation.y;turned=Math.atan2(Math.sin(turned),Math.cos(turned));go=damp(go,dt>0&&Math.abs(turned)/dt>.12?1:0,6,dt);step+=Math.abs(turned)*5.5;
      // he shifts from foot to foot as he turns, and his weight goes over slowly as he stands
      for(const [k,s] of [['L',0],['R',PI]]){const l=Math.max(0,Math.sin(step+s))*go;B['leg'+k].rotation.x=-l*.3;B['shin'+k].rotation.x=l*.62;B['foot'+k].rotation.x=-l*.2}
      const sway=Math.sin(t*.37);B.hips.rotation.set(0,0,sway*.008);B.chest.rotation.set(Math.sin(t*1.3)*.008-.01,sway*.025,-sway*.012);
      let ty=Math.sin(t*.21)*.35,tp=.04+Math.sin(t*.33)*.05;if(camera&&d<8){v.copy(f.seen(camera));if(v.z>-.3){ty=clamp(Math.atan2(v.x,v.z),-.9,.9);tp=clamp(-Math.atan2(v.y-1.6,Math.hypot(v.x,v.z)),-.35,.4)}}
      hy=damp(hy,ty,3,dt);hp=damp(hp,tp,3,dt);const nod=(head?.rotation.x||0)*.9;B.neck.rotation.set(hp*.35+nod*.3,hy*.4,0);B.head.rotation.set(hp*.65+nod*.7,hy*.6,Math.sin(t*.27)*.03);
      const shut=((t*.19)%1)<.012;for(const e of balls)e.scale.y=shut?.2:1}
    tick(.001,0,null);return {...f,tick}}
  async function dog(group,handles={}){
    const f=creature(read(await fetched('dog')),'crusoe-dog',group,{fur:.05,near:2.4,sphere:[0,.15,0,.85]}),B=f.bones,v=new THREE.Vector3(),balls=f.eyes(ball('#2a1a10','#0c0705','#3a2212',.2,.4),.0108,[[-.0395,.1595,.4665],[.0395,.1595,.4665]],B.head,{turn:.5});let up=0,hy=0,wag=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);const d=f.shed(camera),b=Math.sin(t*1.35);B.chest.scale.set(1+b*.018,1+b*.028,1);B.body.scale.set(1,1+b*.01,1);
      // he is old: he lifts his chin for a reader who comes close, or who pats him, and puts it down again
      const patted=handles.pat>0;if(patted)handles.pat-=dt;let ty=0;if(camera){v.copy(f.seen(camera));ty=clamp(Math.atan2(v.x,v.z-.3),-.7,.7)}const near=d<2.1||patted;up=damp(up,near?1:0,near?1.6:.8,dt);hy=damp(hy,near?ty:0,2,dt);B.neck.rotation.set(-up*.38,hy*.35*up,0);B.head.rotation.set(up*.12,hy*.5*up,0);
      wag=damp(wag,patted?1:near?.35:0,3,dt);const w=Math.sin(t*9)*wag;B.t1.rotation.y=w*.28;B.t2.rotation.y=w*.3;B.t3.rotation.y=w*.35;const flick=((t*.13)%1)<.02?Math.sin(t*40)*.25:0;B.earL.rotation.z=flick;B.earR.rotation.z=-((t*.09+.4)%1<.015?Math.sin(t*38)*.25:0);
      const lids=Math.max(.28,up*.95)*(((t*.17)%1)<.014?.2:1);for(const e of balls)e.scale.y=lids}
    tick(.001,0,null);return {...f,tick}}
  // coat: brown (as painted), cream or pied. handles.head: the old head, whose nod says how far down she is grazing.
  async function goat(group,{head,coat='brown',size=.9}={}){
    const data=read(await fetched('goat')),c=data.g.attributes.color.array,p=data.g.attributes.position.array,k=data.g.attributes.fur.array;
    if(coat!=='brown')for(let i=0;i<k.length/2;i++){if(k[i*2+1])continue;const l=(c[i*3]*.4+c[i*3+1]*.4+c[i*3+2]*.2)/.16,x=p[i*3],y=p[i*3+1],z=p[i*3+2],patch=Math.sin(z*9+x*7+1)+Math.sin(y*13-z*5)*.7;const to=coat==='cream'||patch>.25?[.56,.49,.375]:[.1,.075,.055],s=coat==='cream'?.62+.38*Math.min(1.3,l):.7+.3*Math.min(1.3,l);for(let a=0;a<3;a++)c[i*3+a]=to[a]*s}
    const f=creature(data,'crusoe-goat',group,{fur:.05,near:2.1,sphere:[0,.6,0,.85]}),B=f.bones;f.mesh.scale.setScalar(size);f.eyes(ball('#b98f3a','#4a2f10','#c79a41',.17,.46,1.9),.0135,[[-.0445,.899,.462],[.0445,.899,.462]],B.head,{turn:1.15});
    const last=group.position.clone();let phase=Math.random()*6,go=0,down=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);f.shed(camera);const moved=Math.hypot(group.position.x-last.x,group.position.z-last.z);last.copy(group.position);go=damp(go,dt>0&&moved/dt>.008?1:0,4,dt);phase+=moved/size*PI*2/.3;
      const step=o=>{const a=((phase+o)/(PI*2)%1+1)%1;return a<.7?[1-2*a/.7,0]:[-1+2*(a-.7)/.3,Math.sin((a-.7)/.3*PI)]};for(const [n,o] of [['L',0],['R',PI]]){let [s,l]=step(o);B['arm'+n].rotation.x=-s*.17*go-l*.12*go;B['fore'+n].rotation.x=l*.5*go;B['paw'+n].rotation.x=l*.3*go;[s,l]=step(o+PI*.6);B['thigh'+n].rotation.x=-s*.15*go-l*.12*go;B['shin'+n].rotation.x=l*.42*go;B['hock'+n].rotation.x=-l*.42*go}
      const want=clamp(((head?.rotation.x??.05)-.2)/.42,0,1);down=damp(down,want,2,dt);B.neck.rotation.set(down*1.62,Math.sin(t*.4+phase*.02)*.18*(1-down*.6),0);B.head.rotation.set(-down*.5+Math.sin(t*6)*.025*down,Math.sin(t*.53)*.16*(1-down),0);
      B.beard.rotation.x=-(B.neck.rotation.x+B.head.rotation.x)*.8;B.chest.rotation.x=down*.07;B.tail.rotation.y=((t*.21+phase*.01)%1)<.09?Math.sin(t*26)*.5:0;const b=Math.sin(t*1.9+phase*.02);B.body.scale.set(1+b*.012,1,1)}
    tick(.001,0,null);return {...f,tick}}
  async function parrot(group,{head,size=1.3}={}){
    const f=creature(read(await fetched('parrot')),'poll',group,{fur:.016,near:1.8,sphere:[0,.1,0,.3]}),B=f.bones,v=new THREE.Vector3();f.mesh.scale.setScalar(size);const balls=f.eyes(ball('#c9772a','#3a1a08','#d98a30',.24,.46),.0068,[[-.0338,.274,.04],[.0338,.274,.04]],B.head,{turn:1.25});let hy=0,cock=0,to=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);const d=f.shed(camera),said=(head?.rotation.x||0);
      // parrots look at you with one eye: she turns her head side on, and tips it
      let ty=Math.sin(Math.floor(t*.4)*2.3)*.7;if(camera&&d<6){v.copy(f.seen(camera));const a=Math.atan2(v.x,v.z);ty=clamp(a+(a>0?-.75:.75),-1.5,1.5)}hy=damp(hy,ty,9,dt);to=Math.sin(Math.floor(t*.55)*1.7)*.3;cock=damp(cock,to,8,dt);
      B.body.rotation.set(Math.sin(t*.9)*.02+Math.abs(said)*.2,0,Math.sin(t*.5)*.03);B.neck.rotation.y=hy*.4;B.head.rotation.set(said*.5,hy*.6,cock);B.jaw.rotation.x=Math.abs(said)*2.2;const shut=((t*.27)%1)<.02;for(const e of balls)e.scale.y=shut?.15:1}
    tick(.001,0,null);return {...f,tick}}
  // A giant tortoise. handles.now() says what he is about: 'grazing', 'coming' or 'arrived'. `old` is Jonathan: his shell worn, his eyes
  // clouded over. Another tortoise is given a size, a colour of shell and a time of its own.
  // `saddle` is a tortoise of the drier Galápagos islands, as in the plate in the shelter there: the shell turned up in front like a
  // saddle, the neck and legs long. The same sculpture, bent; `rest` keeps where each point was, for the plates drawn on it.
  function saddled(g){const p=g.attributes.position,k=g.attributes.fur.array,s=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};g.setAttribute('rest',p.clone());for(let i=0;i<p.count;i++){if(k[i*2+1]!==1)continue;const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=s(-.12,.6,z),u=s(.33,.48,y);p.setXYZ(i,x*(1-.24*f*u)*(1-.05*u),y+.23*f*f*u-.05*s(.05,-.6,z)*u,z+.035*f*u)}
    const kept=g.attributes.normal.clone(),flat=new THREE.BufferGeometry();flat.setIndex(g.index);flat.setAttribute('position',p);flat.computeVertexNormals();const n=flat.attributes.normal;for(let i=0;i<p.count;i++)if(k[i*2+1]===1)kept.setXYZ(i,n.getX(i),n.getY(i),n.getZ(i));g.setAttribute('normal',kept)}
  async function tortoise(group,{now=()=>'grazing',old=false,tint=null,since=0,saddle=false}={}){
    const data=read(await fetched(lowPower?'tortoise-light':'tortoise'));if(tint){const c=data.g.attributes.color.array,k=data.g.attributes.fur.array;for(let i=0;i<k.length/2;i++)if(saddle||k[i*2+1]===1)for(let a=0;a<3;a++)c[i*3+a]*=tint[a]}
    if(saddle)saddled(data.g);const tall=saddle?.075:0;
    const f=creature(data,old?'jonathan':'tortoise',group,{kind:'hide',sphere:[0,.42,.1,1.05]}),B=f.bones,v=new THREE.Vector3(),R=n=>B[n].userData.rest;f.mesh.material.userData.u.worn.value=old?.95:.25;
    const balls=f.eyes(old?ball('#1d1813','#2a251f','#57564e',.27,.46):ball('#1d1510','#0d0907','#33241a',.24,.44),.0142,[[-.0515,.464,.908],[.0515,.464,.908]],B.head,{turn:1.2});
    if(saddle){for(const [n,k] of [['neck2',1.75],['neck3',1.75],['head',1.35]])B[n].position.multiplyScalar(k);for(const n of ['foreL','foreR','shinL','shinR'])B[n].position.y-=tall*.55}
    const last=group.position.clone();let face=group.rotation.y,phase=since,go=0,down=1,up=0,hy=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);t+=since;f.shed(camera);const size=group.scale.x,moved=Math.hypot(group.position.x-last.x,group.position.z-last.z)/size;let turned=group.rotation.y-face;turned=Math.abs(Math.atan2(Math.sin(turned),Math.cos(turned)));last.copy(group.position);face=group.rotation.y;
      const went=moved+turned*.3;go=damp(go,dt>0&&went/dt>.02?1:0,5,dt);phase+=went*PI*2/.34;
      // One foot at a time, each on the ground for three quarters of its step; the shell heaves over the feet that carry it.
      const leg=(o,a,b,fore)=>{const p=((phase/(PI*2)+o)%1+1)%1,s=p<.74?1-2*p/.74:-1+2*(p-.74)/.26,l=p<.74?0:Math.sin((p-.74)/.26*PI);B[a].rotation.x=(-s*.3-l*.16)*go;B[b].rotation.x=(s*.24+l*.42)*go;B[a].position.y=R(a).y-R('body').y-tall*.45+(l*.035+.012*(1-Math.abs(s)))*go;if(fore)B[a].rotation.y=0};
      leg(0,'thighL','shinL');leg(.25,'armL','foreL',true);leg(.5,'thighR','shinR');leg(.75,'armR','foreR',true);
      const b=Math.sin(t*.9);B.body.rotation.set(Math.sin(phase*2)*.012*go,Math.sin(phase)*.025*go,Math.sin(phase+.8)*.03*go);B.body.position.y=R('body').y+tall+b*.0022;
      // Grazing, his head is down in the grass for the most part, and comes up now and then to look about and swallow.
      const mode=now(),look=Math.sin(t*.13+3.4)+Math.sin(t*.071+3)>1.2,g=mode==='grazing'&&!look?1:0,a=mode==='arrived'?1:0;down=damp(down,g,1.1,dt);up=damp(up,a,.9,dt);
      let ty=mode==='grazing'?Math.sin(t*.23)*(g?.42:.75):0;if(camera&&mode!=='grazing'){v.copy(f.seen(camera));ty=clamp(Math.atan2(v.x,v.z-.4),-.7,.7)}hy=damp(hy,ty,1.4,dt);
      const tear=down*Math.max(0,Math.sin(t*1.5))**6,chew=Math.max(0,Math.sin(t*4.6))*(down*.6+(look?1:0)*(1-down)*(1-up));
      const high=saddle?1-down:0;B.neck.position.y=R('neck').y-R('body').y+(saddle?.05:0);const rise=Math.max(up,high);B.neck.rotation.set(saddle?down*.72-rise*.3:down*.48-up*.5,hy*(saddle?.12:.3),0);B.neck2.rotation.set(saddle?down*.28-rise*.62:down*.28-up*.42,hy*.32,0);B.neck3.rotation.set(down*.2-(saddle?rise*.3:up*.12),hy*.2,0);B.head.rotation.set(-down*.25+(saddle?rise*1.05:up*.95)-tear*.18,hy*.25,Math.sin(t*.31)*.03);
      B.neck.position.z=R('neck').z-R('body').z-.05*(1-Math.max(down,up,go,high))+.03*up+(saddle?.17*rise:0);B.jaw.rotation.x=.02+chew*.16+tear*.24;B.tail.rotation.y=Math.sin(phase)*.2*go+Math.sin(t*.4)*.05;
      const shut=((t*.071)%1)<.02||((t*.071+.4)%1)<.012;for(const e of balls)e.scale.y=shut?.15:1}
    tick(.001,0,null);return {...f,tick}}
  // The sea lion at Post Office Bay, who does not wake: she breathes, and now and then a flipper scratches or a dream goes through her.
  async function sealion(group,{tint=null}={}){
    const data=read(await fetched('sealion')),c=data.g.attributes.color.array;if(tint)for(let i=0;i<c.length;i++)c[i]*=tint[i%3];
    const f=creature(data,'sea-lion',group,{fur:.02,near:2.4,most:2,sphere:[0,.18,0,1.15]}),B=f.bones;
    function tick(dt,t,camera){f.shed(camera);const b=Math.max(0,Math.sin(t*1.05))**1.6,dream=((t*.043)%1)<.06?Math.sin(t*9):0,itch=((t*.029+.5)%1)<.07?Math.sin(t*11):0;
      B.body.scale.set(1+b*.022,1+b*.045,1);B.chest.scale.set(1+b*.012,1+b*.02,1);B.hips.rotation.y=-.16;B.neck.rotation.set(.02,.34+dream*.012,.1);B.head.rotation.set(-.02+dream*.02,.24,.2);B.foreL.rotation.set(0,itch*.09-.1,-Math.abs(itch)*.1);B.foreR.rotation.set(0,.12,0);B.hindL.rotation.y=.12+itch*.05;B.hindR.rotation.y=-.02}
    tick(.001,0,null);return {...f,tick}}
  // A rabbit's whiskers, from [x, y, z] at the side of the nose.
  function whiskers(B,[x,y,z],{long=.055,color=0xf0ece2,opacity=.3}){const w=[];for(const s of [-1,1])for(let i=0;i<5;i++)for(let k=0;k<4;k++)for(const e of [k/4,(k+1)/4])w.push(s*(x+long*e),y-.004*(i%3)+(.012-.006*i)*e*1.6-.012*e*e,z-.004*i-(.012+.006*i)*e);
    const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(w,3)),m=new THREE.LineBasicMaterial({color,transparent:true,opacity}),l=new THREE.LineSegments(g,m),r=B.head.userData.rest;l.position.set(-r.x,-r.y,-r.z);l.raycast=()=>{};l.userData.performanceDynamic=true;B.head.add(l);return {line:l,/* a line is a pixel wide however far off it is: thinned out with distance, or they look like straws */far(d){m.opacity=opacity*clamp(1.3-d*.72,0,1)},dispose(){g.dispose();m.dispose()}}}
  // A bound, for either rabbit: he lands on his forefeet, his back rounds and his hind feet come through past them; then he drives off and is stretched out in the air.
    function bound(B,u,c,go,t){const tuck=(.5+.5*c(.02))*go,reach=(.5+.5*c(.42))*go,b=Math.sin(t*5)*(1-go);
      B.body.rotation.x=(.1*c(.8))*go;B.loin.rotation.x=-.42*tuck+.2*reach;B.chest.rotation.x=.24*tuck-.12*reach;B.neck.rotation.x=-.05-.12*tuck+.42*reach;B.head.rotation.x=.08*tuck-.32*reach;
      for(const [n,s] of [['L',.03],['R',-.03]]){const fore=c(.62+s)*go;
        B['arm'+n].rotation.x=-1.0*fore-.12*go;B['fore'+n].rotation.x=(.25-.6*c(.5+s))*go;B['paw'+n].rotation.x=(.35-.5*c(.75+s))*go;
        const back=(.5+.5*c(.4+s*.6))*go;B['thigh'+n].rotation.x=.95*back-.45*tuck;B['shin'+n].rotation.x=.4*back-.25*tuck;B['foot'+n].rotation.x=1.0*back+.3*tuck;
        const e=(n==='L'?1:-1);B['ear'+n].rotation.set(-.62*go-.16*c(.2+s)*go+(1-go)*.05*Math.sin(t*1.3+e),0,e*(.05*go));B['tip'+n].rotation.x=-.2*go-.2*c(.38+s)*go}
      B.tail.rotation.x=.25*c(.1)*go;B.chest.scale.setScalar(1+b*.012);B.watch?.rotation.set((1.0+.42*c(.3))*go,0,(.28+.16*c(.1))*go)}
  // The White Rabbit of the Grand Hall, who is only ever seen running. game.js moves the old shapes (facing +x) and hops them along by the
  // clock, `HOP` hops to a second and in the air between; this keeps step with it. `at(t)` is where he is in a bound: 0 as he lands.
  const HOP=11/PI;
  async function rabbit(group,{size=1.8}={}){
    const f=creature(read(await fetched('rabbit')),'white-rabbit',group,{fur:.02,near:2.6,most:6,sphere:[0,.2,0,.42]}),B=f.bones;f.mesh.scale.setScalar(size);f.mesh.rotation.y=PI/2;f.mesh.material.userData.u.fine.value=2.4;
    f.eyes((c,S)=>{const g=c.createRadialGradient(S/2,S/2,S*.05,S/2,S/2,S*.5);g.addColorStop(0,'#4a1218');g.addColorStop(.36,'#6a1c24');g.addColorStop(.46,'#d08a8c');g.addColorStop(1,'#b8686c');c.fillStyle=g;c.fillRect(0,0,S,S);c.fillStyle='rgba(255,245,240,.9)';c.beginPath();c.arc(S*.6,S*.36,S*.06,0,PI*2);c.fill()},.0092,[[-.0335,.2835,.2065],[.0335,.2835,.2065]],B.head,{turn:1.2});
    // the watch's face, to the outside
    const face=new THREE.CircleGeometry(.0165,20),dial=iris((c,S)=>{c.fillStyle='#e8dfc8';c.fillRect(0,0,S,S);c.strokeStyle=c.fillStyle='#1c1712';c.lineWidth=S*.03;for(let i=0;i<12;i++){const a=i*PI/6;c.beginPath();c.moveTo(S/2+Math.cos(a)*S*.36,S/2+Math.sin(a)*S*.36);c.lineTo(S/2+Math.cos(a)*S*.45,S/2+Math.sin(a)*S*.45);c.stroke()}c.lineWidth=S*.045;c.beginPath();c.moveTo(S*.5,S*.16);c.lineTo(S/2,S/2);c.lineTo(S*.42,S*.24);c.stroke()},64),dialM=temper(new THREE.MeshStandardMaterial({map:dial,roughness:.4}),1,.6),d=small(face,dialM,local(B.watch,[.1005,.102,.045]),B.watch);d.rotation.y=PI/2;
    const hairs=whiskers(B,[.016,.246,.251],{});
    const last=group.position.clone();let go=0,face0=group.rotation.y,lean=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);hairs.far(f.shed(camera));const moved=Math.hypot(group.position.x-last.x,group.position.z-last.z);last.copy(group.position);go=damp(go,dt>0&&moved/dt>.4?1:0,9,dt);
      let turned=group.rotation.y-face0;face0=group.rotation.y;turned=Math.atan2(Math.sin(turned),Math.cos(turned));lean=damp(lean,dt>0?clamp(turned/dt*.12,-.3,.3):0,6,dt);
      const u=((t*HOP)%1+1)%1,c=k=>Math.cos((u-k)*PI*2);bound(B,u,c,go,t);f.mesh.rotation.z=-lean*go}
    tick(.001,0,null);return {...f,pose:(u,t=0)=>bound(B,u,k=>Math.cos((u-k)*PI*2),1,t),tick,dispose(){f.dispose();hairs.dispose();for(const o of [face,dial,dialM])o.dispose()}}}
  // The Velveteen Rabbit on his table, who faces -z like the old shape. handles.love(), 0 to 3: his spots fade, the pink of his ears
  // goes grey, his button eyes lose their polish and his whiskers go, and his ears loll.
  async function velveteen(group,{love=()=>0,size=1.2}={}){
    const f=creature(read(await fetched('velveteen')),'velveteen-rabbit',group,{fur:.0038,near:1.8,most:4,sphere:[0,.2,0,.32]}),B=f.bones,c=f.mesh.geometry.attributes.color,new_=c.array.slice(),k=f.mesh.geometry.attributes.fur.array;f.mesh.scale.setScalar(size);f.mesh.rotation.y=PI;f.mesh.material.userData.u.fine.value=8;
    const buttons=f.eyes((c,S)=>{c.fillStyle='#0b0806';c.fillRect(0,0,S,S);c.fillStyle='rgba(255,240,215,.55)';c.beginPath();c.arc(S*.6,S*.36,S*.07,0,PI*2);c.fill()},.0105,[[-.0445,.247,.0565],[.0445,.247,.0565]],B.head,{turn:.75}),hairs=whiskers(B,[.014,.219,.088],{long:.06,color:0xb8a888,opacity:.4});let worn=-1,loll=0;
    const FADED=[[.27,.19,.125],[.44,.39,.31],[.07,.045,.035],[.3,.22,.2]];
    function wear(n){worn=n;const u=Math.min(1,n/3);for(let i=0;i<k.length/2;i++){const to=FADED[k[i*2+1]]||FADED[0],l=.75+.5*Math.min(1,new_[i*3]);for(let a=0;a<3;a++)c.array[i*3+a]=lerp(new_[i*3+a],to[a]*l,u*.75)}c.needsUpdate=true;buttons[0].material.roughness=.2+.6*u;hairs.line.visible=n<3;f.mesh.material.userData.u.long.value=.0038*(1-.6*u)}
    function tick(dt,t,camera){dt=Math.min(dt,.1);hairs.far(f.shed(camera));const n=love();if(n!==worn)wear(n);loll=damp(loll,n/3,4,dt);B.earL.rotation.set(-.1*loll,0,-.1-.5*loll);B.earR.rotation.set(.06*loll,0,.1+.22*loll);B.tipL.rotation.z=-.95*loll;B.tipR.rotation.z=.4*loll;B.tipL.rotation.x=.25*loll;B.head.rotation.set(.1*loll,0,-.09*loll);B.body.rotation.z=.02*loll}
    tick(1,0,null);return {...f,tick,dispose(){f.dispose();hairs.dispose()}}}
  // And when he is Real. handles.step(): how many hops he has gone, or null as he rests; handles.up(): he is sitting up to look at a reader.
  async function realrabbit(group,{step=()=>null,up=()=>false,size=1.2}={}){
    const f=creature(read(await fetched('realrabbit')),'real-rabbit',group,{fur:.021,near:2.2,most:6,sphere:[0,.24,0,.46]}),B=f.bones,v=new THREE.Vector3(),R=n=>B[n].userData.rest;f.mesh.scale.setScalar(size);f.mesh.rotation.y=PI;f.mesh.material.userData.u.fine.value=2.4;
    f.eyes((c,S)=>{c.fillStyle='#0a0706';c.fillRect(0,0,S,S);c.fillStyle='rgba(255,246,230,.85)';c.beginPath();c.arc(S*.6,S*.36,S*.055,0,PI*2);c.fill()},.0096,[[-.0335,.2835,.2065],[.0335,.2835,.2065]],B.head,{turn:1.2});const hairs=whiskers(B,[.016,.246,.251],{long:.085,color:0xe6dcc8,opacity:.38});
    let go=0,sat=0,hy=0,u=0;
    function tick(dt,t,camera){dt=Math.min(dt,.1);const d=f.shed(camera),s=step();hairs.far(d);go=damp(go,s===null?0:.8,s===null?12:9,dt);if(s!==null)u=s-Math.floor(s);sat=damp(sat,s===null&&up()?1:0,3.2,dt);
      bound(B,u,k=>Math.cos((u-k)*PI*2),go,t);
      // up on his haunches, his forepaws hung before him, his head level; his hind feet stay flat where they were
      const a=.98*sat;B.body.rotation.x-=a;B.loin.rotation.x-=.12*sat;for(const n of ['L','R']){B['thigh'+n].rotation.x+=.52*sat;B['shin'+n].rotation.x+=.8*sat;B['foot'+n].rotation.x+=(a+.12-1.32)*sat;B['arm'+n].rotation.x+=.5*sat;B['fore'+n].rotation.x-=.55*sat;B['paw'+n].rotation.x+=.95*sat}
      B.neck.rotation.x+=.32*sat;B.head.rotation.x+=.55*sat;
      let ty=Math.sin(t*.37)*.3;if(camera&&d<6&&sat>.3){v.copy(f.seen(camera));ty=clamp(Math.atan2(v.x,v.z),-.9,.9)}hy=damp(hy,ty*(1-go),2.5,dt);B.neck.rotation.y=hy*.4;B.head.rotation.y=hy*.6;
      // his nose goes, and his ears twitch by themselves
      const still=1-Math.min(1,go*1.3),sniff=Math.sin(t*.7)>-.2?Math.sin(t*17)*.022:0,flick=(o,w)=>((t*o)%1)<w?Math.sin(t*38)*.2:0;B.head.rotation.x+=sniff*still;B.earL.rotation.z+=flick(.17,.025)*still;B.earR.rotation.y+=(flick(.11,.03)+.35*Math.max(0,Math.sin(t*.43)))*still;
      B.body.position.y=R('body').y;B.body.position.z=R('body').z;if(sat>.001){f.mesh.updateMatrixWorld(true);v.setFromMatrixPosition(B.footL.matrixWorld);f.mesh.worldToLocal(v);B.body.position.y+=R('footL').y-v.y;B.body.position.z+=(R('footL').z-v.z)*sat}}
    tick(.001,0,null);return {...f,tick,dispose(){f.dispose();hairs.dispose()}}}
  // The mountain chicken on Montserrat's verandah: his throat goes as he breathes, his skin is wet, and he turns a little to whoever comes near.
  async function frog(group){
    const f=creature(read(await fetched('frog')),'mountain-chicken',group,{kind:'hide',sphere:[0,.08,0,.22]}),B=f.bones,v=new THREE.Vector3();f.mesh.material.roughness=.42;let hy=0;
    const eye=(c,S)=>{c.fillStyle='#49351a';c.fillRect(0,0,S,S);for(let i=0;i<90;i++){const a=i*2.4;c.strokeStyle=i%3?'rgba(190,146,78,.42)':'rgba(48,28,8,.5)';c.lineWidth=S*.014;c.beginPath();c.moveTo(S/2+Math.cos(a)*S*.2,S/2+Math.sin(a)*S*.17);c.lineTo(S/2+Math.cos(a)*S*(.3+.12*(i%5)/4),S/2+Math.sin(a)*S*(.3+.12*(i%5)/4));c.stroke()}c.fillStyle='#060504';c.beginPath();c.ellipse(S/2,S*.51,S*.29,S*.235,0,0,PI*2);c.fill();c.fillStyle='rgba(235,238,240,.75)';c.beginPath();c.ellipse(S*.56,S*.37,S*.045,S*.03,-.4,0,PI*2);c.fill()},balls=f.eyes(eye,.0132,[[-.0445,.1475,.088],[.0445,.1475,.088]],B.head,{turn:1.08});
    function tick(dt,t,camera){dt=Math.min(dt,.1);const d=f.shed(camera),b=.5+.5*Math.sin(t*7.5),still=((t*.037)%1)<.2?.25:1;B.throat.scale.set(1+b*.07*still,1+b*.12*still,1+b*.05*still);B.throat.position.y=B.throat.userData.rest.y-B.head.userData.rest.y-b*.0025*still;B.body.scale.set(1+.012*Math.sin(t*1.9),1+.02*Math.sin(t*1.9),1);
      let to=0;if(camera&&d<4){v.copy(f.seen(camera));to=clamp(Math.atan2(v.x,v.z),-.3,.3)}hy=damp(hy,to,1.2,dt);B.head.rotation.set(-.03+.015*Math.sin(t*1.9),hy,0);const shut=((t*.083)%1)<.016;for(const e of balls)e.scale.y=shut?.15:1}
    tick(.001,0,null);return {...f,tick}}
  // The marine iguanas, all from one sculpture. list: [x, y, z, yaw, size, tint].
  async function iguanas(group,{list=[]}={}){
    const {g}=read(await fetched('iguana'));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');const m=temper(hide(),1,.6);m.userData.u?.worn&&(m.userData.u.worn.value=0);const mesh=new THREE.InstancedMesh(g,m,list.length),o=new THREE.Object3D(),c=new THREE.Color();
    list.forEach(([x,y,z,yaw=0,size=1,tint=0xffffff,tip=0],i)=>{o.position.set(x,y,z);o.rotation.set(tip,yaw,0,'YXZ');o.scale.setScalar(size);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,c.set(tint))});mesh.name='iguanas';mesh.raycast=()=>{};mesh.userData.performanceDynamic=true;group.add(mesh);
    return {mesh,tick(){},dispose(){g.dispose();m.dispose();mesh.dispose()}}}
  // Tristan da Cunha's sheep, and Norfolk Island's cattle: one sculpture for the whole flock, under the island's own light. list: [x, y, z, yaw, size, light].
  async function flock(group,{list=[],material,kind='sheep'}={}){
    const {g}=read(await fetched(kind));for(const k of ['skinIndex','skinWeight','fur','comb'])g.deleteAttribute(k);const mesh=new THREE.InstancedMesh(g,material,list.length),o=new THREE.Object3D(),c=new THREE.Color();
    list.forEach(([x,y,z,yaw=0,size=1,light=1],i)=>{o.position.set(x,y-.02,z);o.rotation.set(0,yaw,0);o.scale.setScalar(size);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,c.setRGB(light,light,light))});mesh.computeBoundingSphere();mesh.name='flock';mesh.raycast=()=>{};mesh.userData.performanceDynamic=true;group.add(mesh);
    return {mesh,tick(){},dispose(){g.dispose();mesh.dispose()}}}
  // Something carved or cast, which never moves: the wax bust of Holmes. One still mesh in the material given; `answers` lets the reader's look find it.
  async function statue(group,{name,material,gone=()=>false}={}){
    const {g}=read(await fetched(name));if(gone()){g.dispose();return null}const still=new THREE.BufferGeometry();still.setIndex(g.index);for(const k of ['position','normal','color'])still.setAttribute(k,g.attributes[k]);still.computeBoundingSphere();still.computeBoundingBox();
    const mesh=new THREE.Mesh(still,material);mesh.name='statue-'+name;group.add(mesh);return mesh}
  return {flock,statue,clio,kitten,librarian,crusoe,dog,goat,parrot,tortoise,sealion,frog,rabbit,velveteen,realrabbit,iguanas,read}};
