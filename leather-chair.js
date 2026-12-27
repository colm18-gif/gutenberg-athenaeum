// Old leather armchairs (27 December 2026, the owner's wish: Watson's and Holmes's were four boxes each).
// A Victorian library chair, deep-buttoned: the back and wings are quilted in the geometry, the arms scroll over, a loose
// cushion sags where it is sat on, and the leather is dark in its creases and rubbed pale where hands and heads have been.
//
// createLeatherChair(options) returns { leather, frame }: two meshes facing +x (as the room's chairs do), feet on the floor,
// about 1.2 m square. `high` gives it the taller back and the wings. No files, no light.
(function(){
  'use strict';
  const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};

  window.createLeatherChair=function({THREE,own=v=>v,color=0x4a2a1c,high=false,seed=3,grain=null}){
    let n=seed*7919;const rnd=()=>{n=n*16807%2147483647;return n/2147483647};
    const sink=()=>({pos:[],nor:[],col:[],uv:[],index:[]}),hide=sink(),wood=sink(),E=.0015;
    // A surface: f(u,v) gives its point, shade(u,v) how light it is, `tint` its colour (white is the leather's own).
    function skin(to,nu,nv,f,shade=()=>1,tint=[1,1,1]){
      const at=to.pos.length/3;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=f(Math.min(1,u+E),v),b=f(Math.max(0,u-E),v),c=f(u,Math.min(1,v+E)),d=f(u,Math.max(0,v-E)),s=a.map((q,k)=>q-b[k]),t=c.map((q,k)=>q-d[k]);
        const m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],len=Math.hypot(...m),l=len>1e-10?len:1,k=shade(u,v);if(len<=1e-10)m[2]=1;/* where a surface comes to a point */const ax=Math.abs(m[0]/l),ay=Math.abs(m[1]/l),grainAt=ay>.7?[p[0],p[2]]:ax>.7?[p[2],p[1]]:[p[0],p[1]];
        to.pos.push(...p);to.nor.push(m[0]/l,m[1]/l,m[2]/l);to.col.push(tint[0]*k,tint[1]*k,tint[2]*k);to.uv.push(grainAt[0]*1.7,grainAt[1]*1.7)}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;to.index.push(a,b,d,a,d,c)}
    }
    const dome=(to,x,y,z,r,axis,shade,tint)=>skin(to,6,3,(u,v)=>{const g=u*TAU,h=v*Math.PI/2,p=Math.cos(g)*Math.cos(h)*r,q=Math.sin(g)*Math.cos(h)*r,o=Math.sin(h)*r*.7;return axis==='x'?[x+o,y+p,z+q]:axis==='-x'?[x-o,y+p,z+q]:[x+p,y+q,z+o]},()=>shade,tint);
    // A cord of leather sewn along an edge.
    const cord=(path,N,r,shade=.8)=>skin(hide,N,6,(u,v)=>{const p=path(u),a=path(Math.min(1,u+.004)),b=path(Math.max(0,u-.004)),t=a.map((q,k)=>q-b[k]),l=Math.hypot(...t)||1,d=t.map(q=>q/l),ref=Math.abs(d[1])>.8?[1,0,0]:[0,1,0];
      let s=[d[1]*ref[2]-d[2]*ref[1],d[2]*ref[0]-d[0]*ref[2],d[0]*ref[1]-d[1]*ref[0]];const sl=Math.hypot(...s)||1;s=s.map(q=>q/sl);const w=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]],g=v*TAU;return p.map((q,k)=>q+(s[k]*Math.cos(g)+w[k]*Math.sin(g))*r)},()=>shade);

    // ---------- deep buttoning: buttons in a diamond lattice, the leather puffed between them and pleated from one to the next ----------
    const PX=.108,PY=.104;
    const puff=(a,b)=>{const p=(a/PX+b/PY)/2,q=(a/PX-b/PY)/2;return Math.pow(Math.pow(Math.sin(Math.PI*p)*Math.sin(Math.PI*q),2)+.004,.23)};
    const pit=(a,b)=>{const i=Math.round(a/PX),near=(j)=>{const da=a-i*PX,db=b-j*PY;return (i+j)%2===0?Math.exp(-(da*da+db*db)/.00042):0};const j=Math.round(b/PY);return Math.max(near(j),near(j+1),near(j-1))};
    const DEEP=.036;

    // ---------- the back ----------
    const top=high?1.5:1.27,seat=.5,rake=high?.17:.2;
    // Its line from the seat up, leaning, then rolling over behind: distance along it gives [z,y] and the way it faces.
    const LINE=top-seat,ROLL=.062,ARC=ROLL*3.5,LONG=LINE+ARC;
    const line=s=>{if(s<LINE){const t=s/LINE;return {z:-.27-rake*Math.pow(t,1.15)+.03*Math.sin(t*Math.PI),y:seat+s,nz:.98,ny:.18}}const g=(s-LINE)/ROLL,z0=-.27-rake;return {z:z0-ROLL+ROLL*Math.cos(g),y:top+ROLL*Math.sin(g),nz:Math.cos(g),ny:Math.sin(g)}};
    const crown=u=>high?.045*(1-u*u):.05*(1-u*u)*(1-u*u),half=s=>mix(.41,.45,smooth(0,LINE,s));
    const back=(u,v,lift=1)=>{const a=u*2-1,s=v*LONG,l=line(s),x=a*half(s),k=smooth(0,.05,s)*(1-smooth(LINE+.05,LINE+.16,s))*smooth(1,.93,Math.abs(a))*lift,d=(puff(x,s-.07)-pit(x,s-.07)*.75)*DEEP*k,hug=.11*Math.pow(Math.abs(a),3.2)*(1-smooth(LINE-.1,LINE+.04,s)*.6),grow=crown(a)*smooth(LINE*.55,LINE,s);
      return [x*(1-.03*(1-k)),l.y+grow+l.ny*d,l.z+hug+l.nz*d]};
    skin(hide,80,Math.round(LONG/.0125),back,(u,v)=>{const s=v*LONG,x=(u*2-1)*half(s),k=1-smooth(LINE+.05,LINE+.16,s);return mix(.85,.3+.78*puff(x,s-.07),k)*(1+.42*Math.exp(-Math.pow((s-LINE+.1)/.13,2)-x*x/.045)*puff(x,s-.07))});
    for(let j=0;j*PY+.07<LINE+.03;j++)for(let i=-3;i<=3;i++)if((i+j)%2===0){const s=j*PY+.07,u=(i*PX/half(s)+1)/2;if(s<.1||u<.06||u>.94)continue;const p=back(u,s/LONG);dome(hide,p[0],p[1],p[2]-.002,.013,'z',.82)}
    // Its outside, plain and nailed along the edge.
    const zBack=line(LONG).z,yBack=line(LONG).y;skin(hide,10,8,(u,v)=>{const a=u*2-1;return [a*mix(.44,.46,1-v),mix(.25,yBack+crown(a),v),mix(-.47,zBack,v)+.04*Math.pow(Math.abs(a),4)]},(u,v)=>.6+.2*v);
    // Its two sides are closed by the scroll seen end on.
    for(const e of [0,1]){skin(hide,40,3,(u,v)=>{const p=back(e,u),q=[p[0],mix(.3,yBack-.015,u),mix(-.46,zBack+.012,u)];return [mix(p[0],q[0],v)+(e*2-1)*.012*Math.sin(v*Math.PI),mix(p[1],q[1],v),mix(p[2],q[2],v)]},(u,v)=>.68);cord(t=>{const p=back(e,t);return [p[0]+(e*2-1)*.004,p[1],p[2]]},54,.0075)}

    // ---------- the arms: up from the seat, over in a scroll, and down outside ----------
    const R=.082,ARM=[-.42,.47],rise=z=>.115*Math.pow(clamp((.3-z)/.72),1.6),height=.8;
    const section=t=>{// t 0..1 round the arm's outline: [x from the seat's side, y, out x, out y]
      const up=.55,over=TAU*.62,L=up+over*R+.5,d=t*L;if(d<up)return [.415+.012*Math.sin(d/up*Math.PI),height-up+d,-1,0];
      if(d<up+over*R){const g=Math.PI-(d-up)/R;return [.415+R+R*Math.cos(g),height+R*Math.sin(g),Math.cos(g),Math.sin(g)]}
      const k=(d-up-over*R)/.5,g=Math.PI-over,x0=.415+R+R*Math.cos(g),y0=height+R*Math.sin(g);return [mix(x0,.535,smooth(0,.3,k)),mix(y0,.25,k),1,0]};
    for(const s of [-1,1]){
      const arm=(u,v)=>{const [x,y,ox,oy]=section(v),z=mix(ARM[0],ARM[1],u),soft=.009*Math.sin(u*9+s+v*4)*smooth(.4,.5,v)*(1-smooth(.63,.72,v)),pleat=.012*(Math.pow(Math.abs(Math.sin(u*Math.PI*5)),.35)-1)*(1-smooth(.33,.42,v));return [s*(x+ox*(soft+pleat)),y+rise(z)*smooth(.25,.5,v)*(1-smooth(.75,.95,v))+oy*soft,z]};
      skin(hide,40,46,arm,(u,v)=>{const worn=Math.exp(-Math.pow((v-.51)/.08,2))*smooth(.35,.9,u);return (v<.4?.55+.3*Math.pow(Math.abs(Math.sin(u*Math.PI*5)),.35):.86)*(1+.6*worn)*(1-.25*smooth(.75,1,v))});
      // The front of the arm: a panel the shape of its outline, padded, corded and nailed.
      const rim=t=>{const [x,y]=section(t);return [s*x,y+rise(ARM[1]),ARM[1]]},heart=t=>{const q=section(t),y=Math.min(q[1],height);return [s*.49,mix(.25,height,clamp((y-.25)/(height-.25))),ARM[1]]};
      skin(hide,46,5,(u,v)=>{const p=rim(u),q=heart(u);return [mix(p[0],q[0],v),mix(p[1],q[1],v),ARM[1]+.02*Math.sqrt(1-(1-v)*(1-v))]},(u,v)=>.72+.2*v);
      cord(t=>{const p=rim(t);return [p[0],p[1],p[2]+.004]},70,.0085,.7);
      for(let i=0;i<26;i++){const t=.05+i/25*.93,p=rim(t),q=heart(t),d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;dome(wood,p[0]+(q[0]-p[0])/d*.02,p[1]+(q[1]-p[1])/d*.02,ARM[1]+.012,.0068,'z',1,[.5,.36,.16])}
      // Behind, the arm runs into the back: closed flat, from its outline in to the back's edge.
      skin(hide,46,2,(u,v)=>{const [x,y]=section(u),z=ARM[0];return [s*mix(x,.43,v),mix(y+rise(z)*smooth(.25,.5,u)*(1-smooth(.75,.95,u)),mix(.25,height,1-u),v*.6),z-.03*v]},()=>.55);
      // The wings, for a chair to sit out a draught in.
      if(high){const y0=height+.05,y1=top-.015,deep=y=>{const t=(y-y0)/(y1-y0);return .27*Math.pow(1-Math.pow(t,3),.55)*(.82+.25*Math.sin(t*2.6))+.03};
        const wing=(u,v)=>{const y=mix(y0,y1,v),t=line(y-seat),L=deep(y),g=u*TAU,c=Math.cos(g),q=Math.sin(g),quilt=q*s<0?Math.pow(Math.abs(Math.sin((y-y0)/.13*Math.PI)),.4)*.012:.006;return [s*.452+s*.05*smooth(-.2,1,c)+q*(.026+quilt)*Math.pow(Math.abs(q),.0),y,t.z-.03+L*(c*.5+.5)]};
        skin(hide,26,34,wing,(u,v)=>.62+.3*Math.pow(Math.abs(Math.sin((mix(y0,y1,v)-y0)/.13*Math.PI)),.4));cord(t=>{const p=wing(0,t);return [p[0],p[1],p[2]+.003]},34,.0075,.75)}
    }

    // ---------- the cushion, sat in for years, and the border under it ----------
    const cx=.408,z0=-.3,z1=.5,cy=.475,ch=.085;
    const pow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
    const cushion=(u,v)=>{const g=u*TAU,h=(v-.5)*Math.PI,r=pow(Math.cos(h),.34),x=pow(Math.cos(g),.3)*r,z=pow(Math.sin(g),.3)*r,y=pow(Math.sin(h),.62),sag=y>0?.05*Math.exp(-(x*x*2.2+Math.pow(z+.15,2)*2)):0,wrinkle=y>0?.0035*Math.sin(x*23+z*9+Math.sin(z*7)*2)*(1-r*.4):0;return [x*cx,cy+y*ch+.028*(1-x*x)*(1-z*z)*(y>0?1:0)-sag+wrinkle,mix(z0,z1,(z+1)/2)]};
    skin(hide,56,26,cushion,(u,v)=>{const p=cushion(u,v),x=p[0]/cx,z=(p[2]-.1)/.4;return v>.5?.86+.5*Math.exp(-(x*x*2+z*z*1.6)):.6});
    for(const y of [-1,1])cord(t=>{const g=t*TAU;return [pow(Math.cos(g),.3)*cx*.985,cy+y*ch*.62,mix(z0,z1,(pow(Math.sin(g),.3)*.985+1)/2)]},72,.0075,.7);
    skin(hide,20,8,(u,v)=>[mix(-.42,.42,u),mix(.24,.41,v),.455+.022*Math.sin(v*Math.PI)],(u,v)=>.6+.25*v);for(let i=0;i<30;i++)dome(wood,mix(-.4,.4,i/29),.252,.462,.0068,'z',1,[.5,.36,.16]);
    skin(hide,1,1,(u,v)=>[mix(-.53,.53,u),.255,mix(-.46,.45,v)],()=>.25);

    // ---------- the legs: turned mahogany in front on brass castors, plain and raked behind ----------
    const turn=(x,z,prof,tint)=>skin(wood,14,prof.length-1,(u,v)=>{const q=v*(prof.length-1),i=Math.min(prof.length-2,Math.floor(q)),k=q-i,r=mix(prof[i][0],prof[i+1][0],k),y=mix(prof[i][1],prof[i+1][1],k),g=u*TAU;return [x+Math.cos(g)*r,y,z+Math.sin(g)*r]},(u,v)=>.8+.25*v,tint);
    const MAHOGANY=[.05,.022,.014],BRASS=[.3,.2,.085];
    for(const s of [-1,1]){turn(s*.46,.4,[[.017,.055],[.021,.075],[.02,.085],[.032,.1],[.036,.115],[.028,.13],[.034,.17],[.043,.2],[.045,.215],[.034,.222],[.05,.235],[.05,.262]],MAHOGANY);turn(s*.46,.4,[[.012,.04],[.024,.045],[.024,.07],[.019,.078]],BRASS);
      skin(wood,12,8,(u,v)=>{const g=u*TAU,h=v*Math.PI,e=pow(Math.cos(h),1);return [s*.46+e*.011,.026+Math.cos(g)*Math.sin(h)*.025,.4+Math.sin(g)*Math.sin(h)*.025]},()=>1,BRASS);
      skin(wood,4,1,(u,v)=>{const g=u*TAU+Math.PI/4,r=mix(.026,.038,v);return [s*.42+Math.cos(g)*r,v*.262,mix(-.53,-.43,v)+Math.sin(g)*r]},()=>1,MAHOGANY)}

    const make=(from,mat)=>{const g=own(new THREE.BufferGeometry());for(const [k,a,s] of [['position',from.pos,3],['normal',from.nor,3],['color',from.col,3],['uv',from.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(from.index);const m=new THREE.Mesh(g,own(mat));m.rotation.y=Math.PI/2;return m};
    return {leather:make(hide,new THREE.MeshStandardMaterial({color,vertexColors:true,roughness:.68,map:grain,bumpMap:grain,bumpScale:.6,side:THREE.DoubleSide})),frame:make(wood,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,side:THREE.DoubleSide}))};
  };

  // The hide itself: a fine grain and a little mottling, in greys, so one drawing does for every colour.
  window.createLeatherChair.grain=(c,w,h)=>{let n=41;const r=()=>(n=n*16807%2147483647)/2147483647;c.fillStyle='#d2d0cd';c.fillRect(0,0,w,h);
    for(let i=0;i<150;i++){const x=r()*w,y=r()*h,q=14+r()*46,g=c.createRadialGradient(x,y,0,x,y,q),k=r()<.5?'70,62,56':'255,250,240';g.addColorStop(0,`rgba(${k},.13)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;for(const ox of [0,w,-w])for(const oy of [0,h,-h])c.fillRect(x+ox-q,y+oy-q,q*2,q*2)}
    for(let i=0;i<9000;i++){c.fillStyle=r()<.55?'rgba(50,42,36,.13)':'rgba(255,252,244,.13)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}};
})();
