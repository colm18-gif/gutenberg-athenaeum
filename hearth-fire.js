// A log fire that looks like one (27 December 2026, the owner's wish: the Evening Room's was three plain cones).
// A brick firebox with splayed sides and soot up its back, two iron firedogs, charred logs with the fire in their cracks,
// a bed of embers and ash, and flames worked out in a shader: soft tongues that lick round the logs, not shapes.
//
// createHearthFire(options) builds it in the parent's own metres. x, y, z is the middle of the opening at the floor, on
// the face of the chimney breast; the box goes back from there (-z). It is one mesh for everything solid and three panes
// for the flames, lit by its own shader, so it adds no light and brings no files. Each thing made goes through `own`.
(function(){
  'use strict';
  const NOISE=`
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return noise(p)*.54+noise(p*2.03+7.1)*.29+noise(p*4.1+3.7)*.17;}`;
  const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
  const BRICK=1,BARK=2,ASH=3,IRON=4,COAL=6;

  window.createHearthFire=function({THREE,own=v=>v,parent,x=0,y=0,z=0,width=1.8,height=1.53,depth=.6,scale=1,coal=false}){
    // `scale` makes the logs and flames larger for a great hearth; the bricks stay the size bricks are.
    // `coal` burns coal in an iron basket grate, as a town house did, in place of logs on firedogs.
    width/=scale;height/=scale;depth/=scale;
    const group=new THREE.Group();group.name='hearth-fire';group.position.set(x,y,z);group.scale.setScalar(scale);parent.add(group);
    const time={value:3},glow={value:1};
    let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

    // ---------- what is solid: one mesh, each corner knowing what it is made of and how hot it is ----------
    const pos=[],nor=[],about=[],index=[];
    // A surface bent out of a grid; f(u,v) gives its point, hot(u,v) its heat.
    function grid(nu,nv,kind,f,hot=()=>0){
      const at=pos.length/3,e=.001;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e),s=a.map((q,k)=>q-b[k]),t=c.map((q,k)=>q-d[k]);
        const n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n)||1;pos.push(...p);nor.push(n[0]/l,n[1]/l,n[2]/l);about.push(kind,hot(u,v))}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;index.push(a,b,d,a,d,c)}
    }
    const TAU=Math.PI*2,W=width/2,back=W*.72,Z=-depth;
    // The firebox: its sides close in towards the back, as they should to throw the heat out.
    grid(1,1,BRICK,(u,v)=>[-back+2*back*u,v*height,Z]);
    grid(1,1,BRICK,(u,v)=>[-W+(W-back)*u,v*height,Z*u]);
    grid(1,1,BRICK,(u,v)=>[back+(W-back)*u,v*height,Z*(1-u)]);
    grid(1,1,IRON,(u,v)=>[-W+width*u,height,Z*(1-v)]);
    // A bed of ash, heaped under the logs, with the fire showing through the middle of it.
    const heap=(a,b)=>.012+.075*Math.exp(-(a*a*5+Math.pow((b+depth*.55)*4.2,2)))+.012*Math.sin(a*31+b*17)*Math.sin(b*43);
    grid(36,14,ASH,(u,v)=>{const b=Z*.98*(1-v)+.03*v,a=(u*2-1)*(back+(W-back)*(1+b/depth))*.98;return [a,heap(a,b),b]},(u,v)=>{const a=(u*2-1)*W;return (coal?.2:1)*Math.max(0,1-Math.hypot(a*1.5,((1-v)*depth-depth*.55)*3.2))});
    // Logs, never quite round or straight, burnt thinner in the middle, their ends pale where the saw went.
    function log(a,b,r,k,heat){
      const d=[0,1,2].map(i=>b[i]-a[i]),L=Math.hypot(...d),t=d.map(q=>q/L);let s=[-t[2],0,t[0]];const sl=Math.hypot(...s);s=s.map(q=>q/sl);const n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];
      const point=(u,v)=>{const g=u*TAU,m=1-Math.pow(v*2-1,2),knot=Math.exp(-Math.pow((v-.3)*14,2)-Math.pow((u-.4)*7,2)),q=r*(1-.2*m+.05*Math.sin(g*3+k*2+v*5)+.035*Math.sin(g*7+v*23+k)+.03*Math.sin(v*38+k*3+g)+.3*knot),bend=.02*Math.sin(v*4+k);
        return [0,1,2].map(i=>a[i]+d[i]*v+(s[i]*Math.cos(g)+n[i]*Math.sin(g))*q+n[i]*bend)};
      grid(22,30,BARK,point,(u,v)=>heat*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,v))),1.3)*(.7+.3*Math.sin(u*TAU+k)));
      for(const end of [0,1])grid(22,3,IRON+1,(u,v)=>{const p=point(end?u:1-u,end),m=point(0,end),o=point(.5,end);return p.map((q,i)=>q+((m[i]+o[i])/2-q)*v)});
    }
    const mid=Z*.55;
    if(coal)grate();else logs();
    function logs(){
    log([-.6,.2,mid-.13],[.57,.22,mid-.1],.105,1.3,.8);
    log([-.52,.18,mid+.1],[.6,.17,mid+.07],.08,4.1,1);
    log([-.42,.3,mid+.06],[.36,.385,mid-.11],.066,2.6,.85);
    log([.46,.09,mid+.17],[-.06,.35,mid+.03],.044,5.2,.7);
    // Embers dropped between them.
    for(let i=0;i<46;i++){const a=rnd()*TAU,q=Math.sqrt(rnd()),r=.014+rnd()*.024,cx=Math.cos(a)*q*.46,cz=mid+Math.sin(a)*q*.15,cy=heap(cx,cz)+r*.45,k=rnd()*9;
      grid(6,4,BARK,(u,v)=>{const g=u*TAU,h=v*Math.PI,w=r*(1+.22*Math.sin(g*2+k)+.18*Math.sin(h*3+k));return [cx-Math.cos(g)*Math.sin(h)*w*1.3,cy-Math.cos(h)*w*.8,cz+Math.sin(g)*Math.sin(h)*w]},()=>1.1-q*.7)}
    // Two iron firedogs.
    for(const s of [-1,1]){
      const X=s*.43,rod=(p,q,r,n=8)=>{const d=q.map((v,i)=>v-p[i]),flat=Math.abs(d[1])<Math.abs(d[2]);grid(n,1,IRON,(u,v)=>{const g=u*TAU,c=Math.cos(g)*r,e=Math.sin(g)*r;return flat?[p[0]+c,p[1]+e,p[2]+d[2]*v]:[p[0]-c,p[1]+d[1]*v,p[2]+e]})};
      rod([X,.085,mid+.24],[X,.085,mid-.2],.014);rod([X,0,mid+.24],[X,.34,mid+.24],.016);rod([X,0,mid-.18],[X,.085,mid-.18],.014);
      grid(12,8,IRON,(u,v)=>{const g=u*TAU,h=v*Math.PI;return [X-Math.cos(g)*Math.sin(h)*.036,.37-Math.cos(h)*.036,mid+.24+Math.sin(g)*Math.sin(h)*.036]});
    }
    }
    // A basket of bars bowed out to the front, on four short legs, heaped with broken coal: black on top, alight between and beneath.
    function grate(){
      const A=.36,low=.15,top=.37,B=.14,bow=u=>mid+B*.8+.055*(1-Math.pow(u*2-1,2));
      const bar=(p,r)=>grid(18,6,IRON,(u,v)=>{const q=p(u),g=v*TAU;return [q[0],q[1]+Math.sin(g)*r,q[2]+Math.cos(g)*r]});
      for(let i=0;i<5;i++){const y=low+(top-low)*i/4;bar(u=>[-A+2*A*u,y,bow(u)],i===4?.0125:.009)}
      const post=(X,y0,y1,z,r)=>grid(8,1,IRON,(u,v)=>{const g=u*TAU;return [X-Math.cos(g)*r,y0+(y1-y0)*v,z+Math.sin(g)*r]});
      const ball=(X,y,z,r)=>grid(12,8,IRON,(u,v)=>{const g=u*TAU,h=v*Math.PI;return [X-Math.cos(g)*Math.sin(h)*r,y-Math.cos(h)*r,z+Math.sin(g)*Math.sin(h)*r]});
      for(const s of [-1,1]){post(s*A,.01,top+.07,mid+B*.8,.017);ball(s*A,top+.1,mid+B*.8,.032);ball(s*A,.031,mid+B*.8,.03);post(s*A,.01,top+.02,mid-B,.014);
        for(let i=0;i<3;i++){const y=low+(top-low)*i/2;grid(6,1,IRON,(u,v)=>{const g=u*TAU;return [s*A+Math.cos(g)*.009,y+Math.sin(g)*.009,mid-B+B*1.8*v]})}}
      grid(1,1,IRON,(u,v)=>[-A+2*A*u,low-.012,mid-B+B*1.9*(1-v)]);grid(1,1,IRON,(u,v)=>[-A+2*A*u,low+(top+.05-low)*v,mid-B-.012]);
      const lump=(cx,cy,cz,r,heat)=>{const k=rnd()*9,j=rnd()*9,w=.75+rnd()*.5,d=.75+rnd()*.5;
        grid(7,5,COAL,(u,v)=>{const g=u*TAU,h=v*Math.PI,q=r*(1.04+.27*Math.sin(g*2+k)*Math.sin(h)+.2*Math.sin(h*3+j)+.15*Math.sin(g*3+j)*Math.sin(h));return [cx-Math.cos(g)*Math.sin(h)*q*w,cy-Math.cos(h)*q*.85,cz+Math.sin(g)*Math.sin(h)*q*d]},()=>heat)};
      // Laid in courses from the bottom, the hottest in the middle; the last few on top have not caught yet.
      for(let layer=0;layer<5;layer++)for(let i=0;i<11;i++)for(let j=0;j<4;j++){const a=(i+.5)/11*2-1+(rnd()-.5)*.1,b=(j+.5)/4*2-1+(rnd()-.5)*.25,rise=(1-a*a*.8)*(1-b*b*.45),y=low+.03+layer*.062*(.72+.4*rise);
        if(layer<4||rnd()<rise*.8)lump(a*(A-.03),y+(rnd()-.5)*.02,mid+b*B*.86+.012,.032+rnd()*.017,Math.max(.08,(1-a*a*.75)*(layer>2?.28+rnd()*.45:.75+rnd()*.35)))}
      // A few that fell through the bars, in the ash.
      for(let i=0;i<9;i++){const a=(rnd()*2-1)*.34,z=mid+rnd()*.2;lump(a,heap(a,z)+.012,z,.012+rnd()*.012,rnd()*.7)}
    }
    const solid=own(new THREE.BufferGeometry());solid.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));solid.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));solid.setAttribute('about',new THREE.Float32BufferAttribute(about,2));solid.setIndex(index);
    const stuff=own(new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uTime:time,uGlow:glow,uFire:{value:new THREE.Vector3(0,coal?.52:.42,mid)},uTop:{value:height},uScale:{value:scale}},
      vertexShader:'attribute vec2 about;varying vec3 vP,vN;varying vec2 vA;void main(){vP=position;vN=normal;vA=about;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uTime,uGlow,uTop,uScale;uniform vec3 uFire;varying vec3 vP,vN;varying vec2 vA;${NOISE}
        void main(){
          float kind=floor(vA.x+.5),heat=vA.y,rough=fbm(vP.xy*26.+vP.z*31.);vec3 n=normalize(vN),col,burn=vec3(0.);
          vec3 to=uFire-vP;float far=length(to);
          if(kind<1.5){
            // brick, laid in courses, blackened up the middle where the smoke goes
            float across=abs(n.z)>.9?vP.x:vP.z*1.12;vec2 b=uScale*vec2(across/.215,vP.y/.072);b.x+=mod(floor(b.y),2.)*.5;vec2 f=fract(b),c=floor(b);
            float joint=smoothstep(.0,.045,min(f.x,1.-f.x)*1.)*smoothstep(.0,.13,min(f.y,1.-f.y));
            col=mix(vec3(.2,.17,.14),mix(vec3(.33,.13,.075),vec3(.44,.21,.12),hash(c)),joint)*(.7+.5*rough);
            float soot=smoothstep(.75,.1,abs(vP.x)+.16*(noise(vP.xy*5.)-.5)-vP.y*.22)*smoothstep(-.1,.7,vP.y);col*=1.-.86*soot;
          }else if(kind<2.5){
            // bark burnt to charcoal, checked across the grain, with the fire in the cracks
            float checks=noise(vec2(vP.x*34.,vP.y*52.+vP.z*47.)),fine=noise(vec2(vP.x*80.,vP.y*96.-vP.z*70.));
            col=mix(vec3(.17,.095,.05),vec3(.035,.028,.025),clamp(heat*1.25,0.,1.))*(.6+.8*fine);
            col=mix(col,vec3(.36,.33,.3),smoothstep(.62,.9,rough+n.y*.16)*heat*.45);
            float crack=smoothstep(.46,.2,checks),under=.35+.65*smoothstep(.5,-.7,n.y),breath=.72+.5*noise(vP.xz*7.+vec2(uTime*.5,-uTime*.34));
            float hot=heat*under*breath*(crack*.95+.16*smoothstep(.75,1.3,heat+under*.4));
            burn=mix(vec3(.8,.07,.008),vec3(1.15,.33,.04),smoothstep(.35,1.1,hot))*hot*1.05;
          }else if(kind<3.5){
            col=mix(vec3(.19,.175,.16),vec3(.32,.29,.27),rough)*(.3+.2*noise(vP.xz*60.));
            float hot=heat*smoothstep(.42,.72,noise(vP.xz*30.)+heat*.3)*(.7+.5*noise(vP.xz*8.+uTime*.45));burn=vec3(.8,.12,.012)*hot;
          }else if(kind<4.5)col=vec3(.03,.028,.027)*(.7+.6*rough);
          else if(kind>5.5){
            // coal: black, with a dull shine on its broken faces, the fire showing in its cracks and where the lumps meet
            float flaw=noise(vP.xy*41.+vP.z*37.),fine=noise(vP.zy*90.+vP.x*70.);col=vec3(.034,.032,.034)*(.6+.9*fine);col+=vec3(.05)*smoothstep(.55,.9,n.y*.6+flaw*.6);
            col=mix(col,vec3(.24,.22,.21),smoothstep(.6,.9,rough+n.y*.2)*heat*.16);
            float breath=.7+.5*noise(vP.xy*8.+vec2(uTime*.34,-uTime*.5)),hot=heat*breath*(smoothstep(.56,.24,flaw)*.8+.62*smoothstep(.35,-.75,n.y)+.12);
            burn=mix(vec3(.75,.055,.006),vec3(1.2,.36,.045),smoothstep(.3,1.05,hot))*hot*1.1;
          }else col=mix(vec3(.36,.24,.14),vec3(.2,.12,.07),step(.5,fract(length(vP.yz-uFire.yz)*60.)))*(.6+.6*rough);
          // the light of the flames, and a little of the room's on what faces it
          float facing=.35+.65*max(0.,dot(kind<1.5?(dot(n,to)<0.?-n:n):n,normalize(to)));
          vec3 lit=vec3(1.,.52,.2)*uGlow*facing*1.05/(.35+far*far*2.6)+vec3(.12,.1,.085)*smoothstep(-.6,.05,vP.z);
          lit*=1.-.6*smoothstep(uTop*.55,uTop,vP.y);
          gl_FragColor=vec4(col*lit+burn,1.);${OUT}`}));
    const body=new THREE.Mesh(solid,stuff);body.userData.performanceDynamic=true;group.add(body);

    // ---------- the flames ----------
    const pane=own(new THREE.PlaneGeometry(1,1));pane.translate(0,.5,0);
    [[1.12,.98,mid-.12,1.7],[1.0,.86,mid-.005,5.3],[.86,.52,mid+.125,9.1]].forEach(([w,h,back,k],i)=>{
      const m=own(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uTime:time,uSeed:{value:k},uPart:{value:i===2?.6:.85}},
        vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`uniform float uTime,uSeed,uPart;varying vec2 vUv;${NOISE}
          void main(){
            float x=vUv.x*2.-1.,y=vUv.y,t=uTime;
            // the air pulls each tongue about, more the higher it goes
            x+=(noise(vec2(uSeed+y*1.7-t*1.15,t*.35))-.5)*.62*y;x+=(noise(vec2(x*5.+uSeed,y*4.6-t*3.1))-.5)*.2*sqrt(y);
            float reach=(.3+.95*pow(noise(vec2(x*3.1+uSeed*3.,t*.75)),1.35)+.22*(noise(vec2(x*7.5-uSeed,t*1.7))-.5))*(1.-pow(abs(x),2.4));
            float torn=fbm(vec2(x*5.2+uSeed,y*3.1-t*2.1)),d=reach-y+(torn-.5)*.5*y;
            float body=smoothstep(0.,.2,d)*smoothstep(0.,.07,y)*smoothstep(1.,.82,abs(vUv.x*2.-1.))*smoothstep(1.,.86,y);
            float inner=smoothstep(.1,.5,d-abs(torn-.5)*.35);
            vec3 col=mix(vec3(.8,.13,.015),vec3(1.12,.43,.06),smoothstep(.05,.6,body));col=mix(col,vec3(1.28,.82,.32),inner*.85);
            float a=body*uPart*(.42+.58*smoothstep(.25,.7,torn+inner*.4));
            // sparks, a few, going up
            vec2 q=vec2(vUv.x*9.+sin(y*7.+uSeed)*.35,y*4.-t*.62);vec2 c=floor(q);float s=step(.93,hash(c+uSeed)),r=length((fract(q)-.5)*vec2(1.,1.9));float spark=s*smoothstep(.055,.015,r)*smoothstep(.95,.5,y)*smoothstep(.95,.6,abs(vUv.x*2.-1.));
            gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>
            gl_FragColor=vec4(gl_FragColor.rgb*a+vec3(1.,.55,.2)*spark,a*.72);
          }`}));
      const f=new THREE.Mesh(pane,m);f.scale.set(w*(coal?.72:1),h*(coal?.6:1),1);f.position.set(i===1?.03:-.02,coal?.33:.1,coal?mid+(back-mid)*.8:back);f.renderOrder=3+i;f.userData.performanceDynamic=true;group.add(f);
    });
    // Less motion: the fire holds still.
    function update(t,reduced=false){time.value=reduced?3:t%3600;glow.value=reduced?1:1+Math.sin(t*7)*.07+Math.sin(t*13.7)*.05+Math.sin(t*3.1)*.05}
    return {group,update};
  };
})();
