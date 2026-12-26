// The figures of the Fighting School (26 December 2026, the owner's wish: they were tubes and balls, and looked like toys):
// a German harness of about 1480 with its fluted, overlapping plates, the armourer's dummy it goes on, and two scholars
// carved in limewood as such figures were carved then. combat-room.js stands them in the room and in the corridor.
//   harness(pose, only)   the eight pieces (PIECES, in the order they go on), each {steel, plain, mail} of merged geometry;
//   dummy(pose)     the dummy in its quilted doublet and hose, {plain, wood};
//   scholar()       the parts of a limewood figure, which combat-room.js moves: limbs one unit long, to be stretched;
//   merge(list)     such pieces as one geometry a finish, for a figure that never moves;
//   materials(...)  the finishes they share. Colour and the dark of the seams are in the vertices: no lights, no files.
// Everything is a surface bent out of a grid. A figure faces +z with its left side to +x, and stands on y 0, in metres.
(function(){
  'use strict';
  window.createCombatFigures=function({THREE}){
    const TAU=Math.PI*2,{sin,cos,abs,max,min,exp,pow,sqrt}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},hill=(v,w)=>exp(-(v/w)*(v/w)),sg=v=>v<0?-1:1;
    const TINT=Object.fromEntries(Object.entries({steel:0xffffff,edge:0xffffff,leather:0x4a3a2c,doublet:0x56625f,lace:0xa89a7c,hose:0x6a675e,shoe:0x3a3028,lime:0xffffff,shod:0xa89a88,peg:0x6f5434,black:0x080706}).map(([k,h])=>[k,new THREE.Color(h)]));
    // A line through points [at, a, b, c…], rounded: the shape of a limb or a body from one end to the other.
    const along=rows=>y=>{const n=rows.length;if(y<=rows[0][0])return rows[0].slice(1);if(y>=rows[n-1][0])return rows[n-1].slice(1);let i=0;while(rows[i+1][0]<y)i++;const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(n-1,i+2)],h=c[0]-b[0],t=(y-b[0])/h,t2=t*t,t3=t2*t;
      return b.slice(1).map((_,k)=>{k++;const m1=c===a?0:(c[k]-a[k])/((c[0]-a[0])||1)*h,m2=(d[k]-b[k])/((d[0]-b[0])||1)*h;return (2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m1+(3*t2-2*t3)*c[k]+(t3-t2)*m2})};

    // ---------- the bench: surfaces gathered into one geometry a finish ----------
    function bench(){
      const parts={},stack=[new THREE.Matrix4()],p=V(0,0,0),b={};
      const of=k=>parts[k]||=({pos:[],uv:[],col:[],idx:[],seams:[]});
      b.at=(m,fn)=>{stack.push(stack.at(-1).clone().multiply(m));fn();stack.pop();return b};
      b.both=fn=>{for(const s of [1,-1])b.at(new THREE.Matrix4().makeScale(s,1,1),()=>fn(s))};
      // fn(u,v) gives a point; shade(u,v) how light it is there. `round` joins the last column to the first.
      b.surface=(mat,tint,fn,nu,nv,{shade=1,round=false,uv=null,weld=false,fine=.7}={})=>{nu=nu>8?Math.ceil(nu*fine):nu;nv=nv>5?Math.ceil(nv*fine):nv;const g=of(mat),m=stack.at(-1),base=g.pos.length/3,c=TINT[tint],flip=m.determinant()<0;
        for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,q=fn(u,v),k=typeof shade==='function'?shade(u,v):shade;p.set(q[0],q[1],q[2]).applyMatrix4(m);g.pos.push(p.x,p.y,p.z);const t=uv?uv(u,v,q):[(u*.6+q[0]*.4)*2.2,q[1]*2.4];g.uv.push(t[0],t[1]);g.col.push(c.r*k,c.g*k,c.b*k)}
        const at=(i,j)=>base+j*(nu+1)+i;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at(i,j),e=at(i+1,j),f=at(i,j+1),h=at(i+1,j+1);if(flip)g.idx.push(a,f,e,e,f,h);else g.idx.push(a,e,f,e,h,f)}
        if(round)for(let j=0;j<=nv;j++)g.seams.push([at(0,j),at(nu,j)]);if(weld)g.seams.push(Array.from({length:nu+1},(_,i)=>at(i,nv)));return b};
      // A cord or a rolled edge along fn(t).
      b.cord=(mat,tint,fn,n,r,{shade=1,sides=4,closed=false,rope=0}={})=>{n=n>9?Math.ceil(n*(rope?.8:.55)):n;const P=Array.from({length:n+1},(_,i)=>V(...fn(i/n))),F=[];let nor=V(.31,.86,.4).normalize();for(let i=0;i<=n;i++){const t=P[closed?(i+1)%n:min(n,i+1)].clone().sub(P[closed?(i-1+n)%n:max(0,i-1)]).normalize();nor=nor.clone().addScaledVector(t,-nor.dot(t)).normalize();F.push([nor,t.clone().cross(nor)])}
        return b.surface(mat,tint,(u,v)=>{const i=Math.round(v*n),a=u*TAU,q=P[i],[x,y]=F[i],k=r*(1+rope*sin(a+v*n*1.4));return [0,1,2].map(d=>q.getComponent(d)+(x.getComponent(d)*cos(a)+y.getComponent(d)*sin(a))*k)},sides,n,{shade,round:true,fine:1})};
      b.dome=(mat,tint,x,y,z,r,{n=V(0,0,1),shade=1,flat=.6,seg=5}={})=>{const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),n.clone().normalize());return b.at(new THREE.Matrix4().compose(V(x,y,z),q,V(1,1,1)),()=>b.surface(mat,tint,(u,v)=>{const a=u*TAU,f=v*Math.PI/2;return [sin(a)*cos(f)*r,sin(f)*r*flat,cos(a)*cos(f)*r]},seg,seg>8?4:2,{shade:typeof shade==='number'?(u,v)=>shade*(.62+.38*v):shade,round:true}))};
      // Overlapping plates along a line: spine(s) gives the middle, which way is out, which way is across, and how big.
      b.lames=(spine,n,{arc=1.5,lift=.005,over=.3,nu=12,edge=.0022,cusp=0}={})=>{for(let i=0;i<n;i++){const a=i/n,z=min(1,(i+1+over)/n),f=(u,v)=>{const w=(u*2-1),q=spine(mix(a,z,v)-cusp*abs(w)*v/n),k=w*arc,h=q.h+lift*(v+.25),d=q.w+lift*(v+.25)*.8;return [0,1,2].map(c=>q.p[c]+q.n[c]*h*cos(k)+q.b[c]*d*sin(k))};b.surface('steel','steel',f,nu,3,{shade:(u,v)=>.42+.58*smooth(0,.42,v)*(1-.25*pow(abs(u*2-1),4))});if(edge)b.cord('steel','edge',t=>f(t,1),nu,edge,{sides:4,shade:1.12})}return b};
      // A fluted disc, a little hollow: the wings at the knee and elbow, and the roundels at the armpit.
      b.fan=(rx,ry,{rays=9,dome=.012,flute=.004,from=0}={})=>{const f=(u,v)=>{const a=u*TAU,k=pow(v,.8),e=1+.05*abs(cos(a*rays/2))*v,w=dome*(1-k*k)+flute*cos(a*rays)*smooth(from,.6,k)*(1-.3*k)+.006*smooth(.86,1,k);return [sin(a)*rx*k*e,cos(a)*ry*k*e,w]};
        b.surface('steel','steel',(u,v)=>f(u,1-v),rays*4,5,{round:true,weld:true,fine:1,shade:(u,v)=>.74+.26*cos(u*TAU*rays)*(1-v)+.1*v});b.cord('steel','edge',t=>f(t%1,1),rays*4,.0026,{sides:4,closed:true,shade:1.12});return b.dome('steel','edge',0,0,dome,.008,{shade:1.1})};
      b.done=()=>{const out={};for(const [k,g] of Object.entries(parts)){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2));q.setAttribute('color',new THREE.Float32BufferAttribute(g.col,3));q.setIndex(g.idx);q.computeVertexNormals();
        const n=q.attributes.normal;for(const s of g.seams){p.set(0,0,0);for(const i of s)p.add(new THREE.Vector3().fromBufferAttribute(n,i));p.normalize();for(const i of s)n.setXYZ(i,p.x,p.y,p.z)}out[k]=q}return out};
      return b;
    }
    // A limb's own frame: y from its lower end to its upper, +z to the front, and how long it is.
    function limb(lo,hi,front=[0,0,1]){const a=V(...lo),y=V(...hi).sub(a),L=y.length();y.normalize();const z=V(...front);z.addScaledVector(y,-z.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z);m.setPosition(a);return {m,L}}

    // ---------- the man the harness fits ----------
    const STAND={hip:[.09,.925,0],knee:[.112,.5,.018],ankle:[.126,.1,-.022],shoulder:[.182,1.385,-.006],elbow:[.262,1.142,-.022],wrist:[.282,.9,.05],fingers:[.02,-1,.12],back:[1,.05,-.18],curl:1.05};
    // The one in the corridor has both hands on his board.
    const HOLD={...STAND,elbow:[.272,1.155,.008],wrist:[.374,1.125,.244],fingers:[.02,-.02,1],back:[1,.12,0],curl:2.25};
    const BODY=along([[.84,.182,.128,0],[.9,.17,.12,0],[.96,.15,.109,0],[1.04,.134,.098,0],[1.14,.146,.108,.004],[1.27,.17,.122,.008],[1.36,.17,.112,.002],[1.415,.156,.09,-.006],[1.452,.092,.07,-.012],[1.49,.057,.056,-.012]]);
    const THIGH=along([[0,.056,.058,0],[.12,.066,.07,.002],[.3,.082,.086,.002],[.44,.078,.086,0]]),SHIN=along([[0,.034,.038,0],[.07,.034,.037,-.002],[.17,.046,.048,-.01],[.27,.054,.056,-.013],[.35,.05,.052,-.006],[.41,.054,.056,0]]);
    const oval=(a,[rx,rz,cz=0],k=0)=>{const s=sin(a),c=cos(a);return [sg(s)*pow(abs(s),.88)*(rx+k),sg(c)*pow(abs(c),.9)*(rz+k)+cz]};

    function dummy(pose=STAND){
      const b=bench();
      // The arming doublet, quilted in upright channels and laced down the front, with a short skirt to it.
      const quilt=(a,n)=>pow(abs(cos(a*n/2)),.55);
      b.surface('plain','doublet',(u,v)=>{const a=u*TAU,y=mix(.84,1.49,v),[x,z]=oval(a,BODY(y),.007*quilt(a,26)*(1-smooth(1.4,1.47,y))+.012*smooth(.95,.85,y));return [x,y,z]},104,24,{fine:.8,round:true,shade:(u,v)=>(.5+.62*quilt(u*TAU,26))*(.72+.28*smooth(0,.14,v))*(1-.35*smooth(.93,1,v))});
      b.cord('plain','doublet',t=>{const [x,z]=oval(t*TAU,BODY(1.04),.012);return [x,1.035,z]},40,.007,{closed:true,shade:.7});b.cord('plain','doublet',t=>[sin(t*TAU)*.062,1.488,cos(t*TAU)*.061-.012],28,.008,{closed:true,shade:.9});
      for(let i=0;i<9;i++){const y=1.08+i*.041,z=BODY(y)[1]+BODY(y)[2]+.0085,e=BODY(y+.041)[1]+BODY(y+.041)[2]+.0085;for(const s of [1,-1])if(i<8)b.cord('plain','lace',t=>[s*mix(-.02,.02,t),y+.041*t,mix(z,e,t)+.001],3,.0019,{sides:4});for(const s of [1,-1])b.dome('plain','lace',s*.021,y,z-.001,.0042,{seg:5})}
      // A turned head on a turned neck: something for a helmet to sit on.
      const HEAD=along([[1.46,.05,.05,-.012],[1.5,.043,.043,-.011],[1.53,.045,.045,-.008],[1.555,.06,.066,-.002],[1.6,.077,.087,.004],[1.66,.083,.097,.002],[1.715,.076,.09,-.002],[1.752,.05,.06,-.004],[1.768,.012,.014,-.004],[1.77,.001,.001,-.004]]),ring=y=>hill(y-1.69,.0035)+hill(y-1.6,.003)+hill(y-1.517,.004);
      b.surface('wood','lime',(u,v)=>{const y=mix(1.46,1.77,1-pow(1-v,1.35)),q=HEAD(y),a=u*TAU,k=-.0025*ring(y);return [sin(a)*(q[0]+k),y,cos(a)*(q[1]+k)+q[2]]},24,54,{round:true,weld:true,shade:(u,v)=>{const y=mix(1.46,1.77,1-pow(1-v,1.35));return 1-.55*ring(y)-.25*smooth(1.56,1.5,y)}});
      b.both(s=>{
        const arm=limb(pose.elbow,pose.shoulder),fore=limb(pose.wrist,pose.elbow,[.3,.4,1]),sleeve=(r,L,n)=>(u,v)=>{const a=u*TAU,[q]=r(v*L);const k=q+.004*quilt(a,n);return [sin(a)*k,v*L,cos(a)*k]},shade=n=>(u,v)=>.52+.6*quilt(u*TAU,n);
        const up=along([[0,.043],[.1,.05],[.18,.055],[.235,.054],[.265,.045],[.283,.026],[.29,.002]]);b.at(arm.m,()=>b.surface('plain','doublet',sleeve(up,.29,12),48,14,{round:true,weld:true,shade:shade(12)}));b.at(fore.m,()=>b.surface('plain','doublet',sleeve(along([[0,.031],[.1,.039],[.2,.043],[.25,.042]]),fore.L,10),40,8,{round:true,shade:shade(10)}));
        b.dome('plain','doublet',...pose.elbow,.046,{n:V(.3,0,-1),flat:1,seg:12});b.dome('plain','doublet',...pose.elbow,.046,{n:V(-.3,0,1),flat:1,seg:12});
        // The hand is a block of wood with a thumb.
        const h=limb(V(...pose.wrist).addScaledVector(V(...pose.fingers).normalize(),.125).toArray(),pose.wrist,pose.back);b.at(h.m,()=>{b.surface('wood','lime',(u,v)=>{const a=u*TAU,w=.031*pow(sin(clamp(.1+v*.86)*Math.PI),.45);return [sin(a)*w,v*h.L,cos(a)*.017*(v<.1?.7:1)-.02*pow(1-v,2)]},14,10,{round:true})});
        const th=limb(pose.knee,pose.hip),sh=limb(pose.ankle,pose.knee),seam=u=>1-.35*hill(abs(u-.5),.012);for(const [f,r] of [[th,THIGH],[sh,SHIN]])b.at(f.m,()=>b.surface('plain','hose',(u,v)=>{const [x,z]=oval(u*TAU,r(v*f.L));return [x,v*f.L,z]},22,14,{round:true,shade:(u,v)=>seam(u)*(.8+.2*v)}));
        b.dome('plain','hose',...pose.knee,.057,{flat:1.05,seg:14});b.dome('plain','hose',...pose.knee,.057,{n:V(0,0,-1),flat:.95,seg:14});shoe(b,pose.ankle,'shoe')});
      return b.done();
    }
    // A shoe with a modest point to it, from the ankle down; its toe turned a little out.
    function shoe(b,[x,y,z],tint,k=1,mat='plain',turn=.2){const top=along([[0,.012,.03],[.12,.03,.062],[.3,.036,.074],[.46,.036,.058],[.66,.04,.036],[.84,.03,.026],[.95,.013,.018],[1,.002,.012]]);
      b.at(new THREE.Matrix4().makeRotationY(turn).setPosition(x,0,z),()=>b.surface(mat,tint,(u,v)=>{const [w,h]=top(v),a=u*TAU,s=sin(a),c=cos(a);return [s*w*k,max(.004,(h/2+c*h/2*(c>0?1.12:1)))*k,(-.062+v*.295)*k]},16,20,{round:true,weld:true,shade:u=>.55+.45*smooth(-.9,.2,cos(u*TAU))}));
      b.surface(mat,tint,(u,v)=>[x+sin(u*TAU)*mix(.044,.04,v)*k,mix(.03,y+.03,v),z+(cos(u*TAU)*mix(.052,.043,v))*k],16,4,{round:true})}

    // ---------- the harness ----------
    const PIECES=['feet','shins','thighs','mail','breast','arms','hands','helm'];
    function harness(pose=STAND,only=PIECES){
      const strap=(b,r,y,from,to,cz=0)=>{b.surface('plain','leather',(u,v)=>{const a=mix(from,to,u),k=r+.0015+.003*sin(v*Math.PI);return [sin(a)*k,y+(v-.5)*.017,cos(a)*k+cz]},14,3,{shade:.9})},rivet=(b,x,y,z,n,r=.0042)=>b.dome('steel','edge',x,y,z,r,{n:V(...n),shade:1.2,seg:6}),
        plate=(b,f,nu,nv,o={})=>{b.surface('steel','steel',f,nu,nv,o);for(const [on,v,r] of o.rims||[[1,1,.0032],[1,0,.0032]])if(on)b.cord('steel','edge',t=>f(t,v),nu,r,{shade:1.12,closed:!!o.round,rope:o.rope||0});if(!o.round)for(const u of [0,1])b.cord('steel','edge',t=>f(u,t),nv,.0025,{sides:4,shade:1.05})};
      const make={
        // Pointed shoes of plate, eight lames over the foot and a cap at the toe.
        feet(b){b.both(()=>{const [x,y,z]=pose.ankle,top=along([[0,.128,.02,.05],[.2,.106,.05,.05],[.4,.082,.09,.049],[.6,.06,.13,.047],[.8,.042,.185,.036],[.93,.032,.235,.016],[1,.026,.275,.003]]),m=new THREE.Matrix4().makeRotationY(.2).setPosition(x,0,z);
          b.at(m,()=>{b.lames(s=>{const [h,q,w]=top(clamp(s)),[h2,q2]=top(clamp(s+.02)),[h1,q1]=top(clamp(s-.02)),t=V(0,h2-h1,q2-q1).normalize();return {p:[0,.012,q],n:[0,t.z*.9+.1,-t.y],b:[1,0,0],h:h-.006,w:w+.003}},8,{arc:1.56,lift:.0028,over:.35,nu:14,cusp:.35});
            b.surface('steel','steel',(u,v)=>{const a=mix(1.6,TAU-1.6,u),k=1+.06*v;return [sin(a)*.05*k,mix(.008,.125,v),cos(a)*.062*k-.004]},16,5,{shade:(u,v)=>.7+.3*v});b.cord('plain','leather',t=>[mix(-.05,.05,t),.012,.03],4,.006)})})},
        shins(b){b.both(()=>{const f=limb(pose.ankle,pose.knee);b.at(f.m,()=>{const R=(a,y,k=.011)=>{const q=SHIN(y),[x,z]=oval(a,q,k+.008*hill(a>Math.PI?a-TAU:a,.13)+.012*smooth(.06,.0,y));return [x,y,z]};
          plate(b,(u,v)=>R(u*TAU,mix(.0,.345,v)),40,16,{round:true,shade:u=>1-.5*hill(abs(abs(u-.5)-.25),.008)});for(const y of [.1,.27]){strap(b,SHIN(y)[0]+.012,y,.95,2.25,SHIN(y)[2]);for(const a of [.95,2.25]){const q=R(a,y,.014);rivet(b,...q,[sin(a),0,cos(a)])}}for(const y of [.05,.3])rivet(b,...R(-1.57,y,.013),[-1,0,0])});knee(b,pose)})},
        thighs(b){b.both(()=>{const f=limb(pose.knee,pose.hip),top=a=>.335+.045*smooth(-.2,1.7,a)-.03*smooth(-1.1,-1.9,a),R=(a,y,k=.013)=>{const [x,z]=oval(a,THIGH(y),k+.007*hill(a-.08,.09));return [x,y,z]},flute=(a,y)=>.0035*cos(a*15)*smooth(.17,.24,y)*smooth(top(a),top(a)-.03,y)*smooth(1.5,1,abs(a));
          b.at(f.m,()=>{const g=(u,v)=>{const a=mix(-1.95,1.95,u),y=mix(.075,top(a),v);return R(a,y,.013+flute(a,y))};plate(b,g,62,18,{fine:.85,rope:.35,rims:[[1,1,.0055],[1,0,.003]],shade:(u,v)=>{const a=mix(-1.95,1.95,u),y=mix(.075,top(a),v);return .86+.14*flute(a,y)/.0035}});
            // a stop-rib, so that a point sliding up the thigh goes somewhere else
            b.cord('steel','edge',t=>{const a=mix(-1.3,1.45,t);return R(a,.29+.028*abs(a-.08),.016)},22,.0034,{shade:1.1});for(const y of [.13,.26]){strap(b,THIGH(y)[0]+.013,y,1.8,TAU-1.8);rivet(b,...R(1.72,y,.015),[1,0,-.15]);rivet(b,...R(-1.72,y,.015),[-1,0,-.15])}})})},
        mail(b){const R=along([[.7,.226,.186,0],[.8,.2,.165,0],[.9,.172,.138,0],[1.02,.142,.107,0]]);b.surface('mail','steel',(u,v)=>{const a=u*TAU,y=mix(1.02,.695+.018*abs(cos(a*9)),v),[x,z]=oval(a,R(y),.0075*sin(a*11+sin(a*3))*smooth(.2,1,v));return [x,y,z]},108,14,{round:true,shade:(u,v)=>.72+.28*sin(u*TAU*11+sin(u*TAU*3))*v,uv:(u,v)=>[u*34,v*9]})},
        breast(b){
          const Y=along([[.985,.15,.117,0],[1.04,.144,.112,.002],[1.1,.152,.123,.006],[1.2,.176,.146,.012],[1.29,.186,.152,.012],[1.37,.182,.134,.006],[1.42,.168,.108,0],[1.46,.13,.084,-.006]]),W=1.72;
          const edge=a=>1.432-.185*smooth(.62,1.45,abs(a))+.012*smooth(.25,.6,abs(a)),fan=(a,y,n,lo,hi)=>cos(a*n/(.62+.5*(y-1)/.4))*smooth(lo,lo+.06,y)*smooth(hi,hi-.04,y)*smooth(1.35,.95,abs(a));
          const front=(k,ext)=>(a,y)=>{const [x,z]=oval(a,Y(y),k+ext(a,y)+.0075*hill(a,.075));return [x,y,z]},f1=front(0,(a,y)=>.0032*fan(a,y,17,1.24,edge(a)));
          plate(b,(u,v)=>{const a=mix(-W,W,u);return f1(a,mix(.985,edge(a),v))},84,24,{fine:.85,rope:.35,rims:[[1,1,.0062]],shade:(u,v)=>{const a=mix(-W,W,u);return .85+.15*fan(a,mix(.985,edge(a),v),17,1.24,edge(a))}});
          // The lower breast laps over it and runs up to a point, and fans out from the waist.
          const E2=a=>1.095+.165*hill(a,.3)+.016*abs(cos(a*4.5)),fl2=(a,y)=>cos(a*19/(.5+1.2*(y-.98)/.3))*smooth(1.0,1.05,y)*smooth(E2(a),E2(a)-.025,y),f2=front(.0065,(a,y)=>.0034*fl2(a,y));
          plate(b,(u,v)=>{const a=mix(-W,W,u);return f2(a,mix(.98,E2(a),v))},100,16,{fine:.85,rims:[[1,1,.0032]],shade:(u,v)=>{const a=mix(-W,W,u);return .84+.18*fl2(a,mix(.98,E2(a),v))}});rivet(b,0,1.235,.178,[0,.2,1],.008);
          // The back, in three plates.
          for(const [lo,hi,k] of [[1.22,1.44,0],[1.09,1.25,.004],[.985,1.12,.008]]){const top=a=>hi===1.44?1.44-.18*smooth(.62,1.4,abs(a)):hi+.03*hill(a,.3),g=(u,v)=>{const a=mix(-W,W,u),y=mix(lo,top(a),v),q=oval(a,Y(y),-.006+k+.0025*cos(a*13)*smooth(1.1,.8,abs(a)));return [-q[0],y,-(q[1]*.93)+.006]};plate(b,g,60,8,{fine:.85,rims:[[1,1,.003]],shade:(u,v)=>.7+.3*v})}
          b.both(()=>{for(const y of [1.02,1.2]){const [rx,,z]=Y(y);b.surface('plain','leather',(u,v)=>{const a=mix(1.35,1.85,u),q=oval(a,Y(y),.011);return [q[0],y+(v-.5)*.02,q[1]]},6,1);rivet(b,rx+.012,y,z+.02,[1,0,.1])}});
          b.surface('plain','leather',(u,v)=>{const [x,z]=oval(u*TAU,Y(1.03),.0135+.002*sin(v*Math.PI)+.009*(hill(u,.03)+hill(u-1,.03)));return [x,1.018+v*.022,z]},48,3,{round:true});b.cord('steel','edge',t=>{const a=t*TAU;return [.045+sin(a)*.015,1.029+cos(a)*.017,.139-.004*abs(sin(a))]},12,.0028,{closed:true});
          // The skirt of hoops, each cusped along its lower edge, and a fluted tasset over each thigh.
          const S=along([[.86,.206,.17,0],[.93,.18,.146,0],[1.01,.152,.12,0]]);for(let i=3;i>=0;i--){const hi=1.012-i*.034,lo=hi-.048,g=(u,v)=>{const a=u*TAU,y=mix(hi,lo-.008*abs(cos(a*4)),v),[x,z]=oval(a,S(y),.002+.006*v);return [x,y,z]};plate(b,g,56,3,{round:true,rims:[[1,1,.003]],shade:(u,v)=>.5+.5*smooth(0,.5,v)})}
          b.both(()=>b.at(new THREE.Matrix4().compose(V(.104,.875,.158),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12,.38,.03)),V(1,1,1)),()=>{const w=t=>.074*(1+.12*sin(t*2.6))*sqrt(max(0,1-pow(t,4.2)))+.004,g=(u,v)=>{const x=u*2-1;return [x*w(v),-.19*v,.022*(1-x*x)+.012*v+.0035*cos(x*11)*smooth(.06,.2,v)*smooth(1,.8,v)+.006*hill(x,.09)]};plate(b,g,44,14,{fine:.85,rims:[[1,0,.003]],shade:(u,v)=>.78+.22*cos((u*2-1)*11)*smooth(.06,.2,v)});for(const x of [-.045,.045]){b.surface('plain','leather',(u,v)=>[x+(u-.5)*.016,mix(.035,-.022,v),mix(.0,.02,v)],1,3);rivet(b,x,-.014,.023,[0,0,1])}}))},
        arms(b){b.both(()=>{const arm=limb(pose.elbow,pose.shoulder),fore=limb(pose.wrist,pose.elbow,[.3,.4,1]);
          b.at(arm.m,()=>{plate(b,(u,v)=>{const a=u*TAU,y=mix(.05,.2,v),k=.053+.012*v;return [sin(a)*k,y,cos(a)*k]},28,5,{round:true});for(const s of [-.5,.5])rivet(b,.06,.1,s*.06,[1,0,s])});
          b.at(fore.m,()=>{const L=fore.L,R=along([[0,.036],[.08,.042],[.17,.052],[.24,.05]]);plate(b,(u,v)=>{const a=u*TAU,y=mix(.02,L-.03,v),[q]=R(y),k=q+.005*hill(a>Math.PI?a-TAU:a,.16)+.0025;return [sin(a)*k,y,cos(a)*k]},32,10,{round:true});strap(b,.047,.1,1.2,2.4)});
          // The elbow: a cup drawn to a point behind, and a fluted wing at the outside.
          const e=V(...pose.elbow),y=V(...pose.shoulder).sub(V(...pose.wrist)).normalize(),back=e.clone().sub(V(...pose.shoulder).add(V(...pose.wrist)).multiplyScalar(.5));back.addScaledVector(y,-back.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(y.clone().cross(back),y,back).setPosition(e);
          b.at(m,()=>{const cup=(u,v)=>{const a=mix(-2.15,2.15,u),t=v*2-1,k=.058*sqrt(1-.32*t*t)+.022*hill(a,.42)*(1-t*t);return [sin(a)*k,t*.058,cos(a)*k]};plate(b,cup,30,10,{shade:(u,v)=>.8+.2*(1-abs(v*2-1))});for(const s of [-1,1])plate(b,(u,v)=>{const a=mix(-1.9,1.9,u),k=.056-.002*v;return [sin(a)*k,s*mix(.05,.074,v),cos(a)*k]},22,2,{rims:[[1,1,.0026]],shade:.8})});
          b.at(new THREE.Matrix4().compose(e.clone().add(V(.062,0,pose===HOLD?-.012:.004)),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(1,.05,pose===HOLD?-.35:.12).normalize()),V(1,1,1)),()=>b.fan(.05,.062,{rays:9,dome:.006}));
          // The shoulder: six plates from the neck, over the point of it, and down the arm.
          const line=along([[0,.112,1.418,.052,.068],[.22,.16,1.412,.054,.086],[.45,.205,1.39,.057,.1],[.68,.238,1.335,.054,.098],[1,.254,1.215,.05,.07]]),out=s=>{const a=line(clamp(s-.03)),c=line(clamp(s+.03)),t=V(c[0]-a[0],c[1]-a[1],0).normalize();return [-t.y,t.x,0]};
          b.lames(s=>{const q=line(s);return {p:[q[0],q[1],-.004],n:out(s),b:[0,0,1],h:q[2],w:q[3]}},6,{arc:1.62,lift:.0055,over:.32,nu:18,cusp:.25});for(let i=0;i<6;i++)for(const k of [-1.12,1.12]){const q=line((i+.7)/6),n=out((i+.7)/6);rivet(b,q[0]+n[0]*(q[2]+.006)*cos(k),q[1]+n[1]*(q[2]+.006)*cos(k),-.004+(q[3]+.005)*sin(k),[n[0]*cos(k),n[1]*cos(k),sin(k)],.0034)}
          b.at(new THREE.Matrix4().compose(V(.168,1.322,.142),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(.42,.02,1).normalize()),V(1,1,1)),()=>b.fan(.05,.05,{rays:11,dome:.01}))})},
        hands(b){b.both(()=>{const d=V(...pose.fingers).normalize(),n=V(...pose.back);n.addScaledVector(d,-n.dot(d)).normalize();const side=n.clone().cross(d),w=V(...pose.wrist),P=(a,c,e)=>w.clone().addScaledVector(d,a).addScaledVector(n,c).addScaledVector(side,e).toArray(),arr=v=>v.toArray(),fore=limb(pose.wrist,pose.elbow,pose.back);
          // The cuff flares up the forearm to a point; the thumb is to `sideways`, whichever side is forward or up.
          b.at(fore.m,()=>{const top=a=>.085+.055*hill(a>Math.PI?a-TAU:a,.75),fl=(a,v)=>.0028*cos(a*13)*smooth(.15,.5,v);plate(b,(u,v)=>{const a=u*TAU,k=mix(.041,.068,pow(v,1.25))+fl(a,v);return [sin(a)*k*.96,mix(-.012,top(a),v),cos(a)*k]},52,8,{fine:.85,round:true,rope:.3,rims:[[1,1,.0045]],shade:(u,v)=>.84+.16*cos(u*TAU*13)*smooth(.15,.5,v)})});
          b.lames(s=>({p:P(-.006+s*.092,-.012,0),n:arr(n),b:arr(side),h:.03+.004*s,w:.036+.007*sin(s*2.4)}),4,{arc:1.45,lift:.003,over:.3,nu:12});
          b.surface('plain','leather',(u,v)=>P(-.01+v*.1,-.016+cos(u*TAU)*.014,sin(u*TAU)*.036*(.86+.14*v)),12,3,{round:true});
          const thumb=side.dot(pose===HOLD?V(0,1,0):V(0,0,1))>0?1:-1,finger=(a0,c0,e0,L,r,curl,lead)=>{const spine=s=>{let a=a0,c=c0;const N=8,st=clamp(s)*N;for(let i=0;i<st;i++){const g=lead+curl*(i+.5)/N,k=min(1,st-i)*L/N;a+=cos(g)*k;c-=sin(g)*k}return [a,c,lead+curl*clamp(s)]};
            b.lames(s=>{const [a,c,g]=spine(s),o=n.clone().multiplyScalar(cos(g)).addScaledVector(d,sin(g));return {p:P(a,c,e0),n:arr(o),b:arr(side),h:r*(1.1-.2*s),w:r*(1.05-.2*s)}},5,{arc:1.7,lift:.0016,over:.3,nu:6,edge:0});b.cord('plain','leather',t=>{const [a,c]=spine(t);return P(a,c,e0)},7,r*.8,{sides:5});const [a,c,g]=spine(1);b.dome('steel','steel',...P(a,c,e0),r*.92,{n:d.clone().multiplyScalar(cos(g)).addScaledVector(n,-sin(g)),flat:1,seg:6,shade:.9})};
          for(let i=0;i<4;i++)finger(.084-.004*abs(i-1.3),.004,(i-1.5)*.0205*-thumb,[.082,.09,.086,.07][i],.0112,pose.curl,.12);finger(.02,-.014,.036*thumb,.075,.0125,pose.curl*.45,.1)})},
        helm(b){
          // The bevor, buckled round the throat and standing up in front of the chin.
          const N=along([[1.38,.14,.153,.006],[1.42,.118,.13,.004],[1.46,.076,.084,0],[1.5,.072,.082,.004],[1.55,.088,.106,.01],[1.6,.097,.12,.012],[1.635,.098,.121,.01]]),A=1.95,g=(u,v)=>{const a=mix(-A,A,u),lo=1.455-.075*hill(a,.5),hi=1.545+.085*smooth(1.7,.5,abs(a)),y=mix(lo,hi,v),q=oval(a,N(y),.011*hill(a,.1));return [q[0],y,q[1]]};plate(b,g,48,18,{shade:(u,v)=>.7+.3*smooth(.1,.75,v)});
          b.cord('steel','edge',t=>{const a=mix(-1.5,1.5,t),q=oval(a,N(1.525),.004);return [q[0],1.525-.012*hill(a,.4),q[1]]},30,.003,{shade:1.1});b.surface('plain','leather',(u,v)=>{const a=mix(A-.1,TAU-A+.1,u),q=oval(a,N(1.49),.002);return [q[0],1.48+v*.02,q[1]*.9]},16,1);
          // A quilted cap under it all, so that no bare head shows between the two.
          b.surface('plain','leather',(u,v)=>{const a=mix(.9,TAU-.9,u),y=mix(1.49,1.7,v),k=.004*pow(abs(cos(a*9)),.6);return [sin(a)*(mix(.066,.099,smooth(0,.4,v))+k),y,cos(a)*(mix(.066,.112,smooth(0,.4,v))+k)-.002]},44,6,{shade:.75});
          // The sallet: one piece of steel, from the brow back over the skull and down into a long tail.
          const back=a=>pow(max(0,-cos(a)),1.4),skull=(a,t,k=0)=>{const c=cos(a),s=sin(a),B=back(a);if(t>0){const f=t*Math.PI/2,r=pow(cos(f),.92);return [s*(.115+k)*r,1.668+(.142+k)*sin(f),(c>0?c*(.134+k):c*(.142+k))*r-.004]}const d=-t;return [s*(.115+k+.007*d*d+.004*B*d),1.668-(.047+.068*B+.016*s*s)*d+.012*B*d*d,(c>0?c*(.134+k+.008*d):c*(.142+k)-.142*B*pow(d,1.25))-.004]};
          plate(b,(u,v)=>skull(u*TAU,v*1.38-.38<0?(v*1.38-.38)/.38:(v*1.38-.38)),52,26,{round:true,weld:true,rope:.25,rims:[[1,0,.0045]],shade:(u,v)=>.82+.18*smooth(0,.3,v)});
          b.cord('steel','edge',t=>{if(t<.35){const d=1-t/.35;return skull(Math.PI,-d,.001)}const f=(t-.35)/.65*Math.PI;return [0,1.668+.143*sin(f),(f<Math.PI/2?-.143:.135)*pow(abs(cos(f)),.92)-.004]},40,.0062,{sides:7});
          const visor=(u,v)=>{const a=mix(-1.62,1.62,u),t=mix(-1,.42+.1*hill(a,.35),v);return skull(a,t,.0065+.006*hill(a,.06))};plate(b,visor,44,12,{rims:[[1,1,.0032],[1,0,.0042]],shade:(u,v)=>.86+.14*v});
          b.surface('plain','black',(u,v)=>{const a=mix(-.98,.98,u),t=mix(-.12,.075,v);return skull(a,t,.0085+.006*hill(a,.06))},30,2);for(const [t,k] of [[-.17,.0095],[.11,.0095]])b.cord('steel','edge',s=>skull(mix(-1.02,1.02,s),t,k+.005*hill(mix(-1.02,1.02,s),.06)),30,.0033,{shade:1.12});
          b.both(()=>{b.dome('steel','edge',...skull(1.52,.12,.007),.013,{n:V(1,.1,0),flat:.45,seg:10});for(const a of [1.8,2.15,2.5,2.85]){const q=skull(a,.02,.0005);rivet(b,...q,[sin(a),0,cos(a)])}})}
      };
      return Object.fromEntries(only.map(k=>{const b=bench();make[k](b);return [k,b.done()]}));
    }
    // The knee goes on with the greave: a cup with a ridge, a lame above and below it, and a fluted wing outside.
    function knee(b,pose){b.at(new THREE.Matrix4().makeTranslation(...pose.knee),()=>{const cup=(u,v)=>{const a=mix(-1.75,1.75,u),t=v*2-1;const k=.066*sqrt(1-.3*t*t)+.02*hill(a,.3)*(1-t*t)+.006*hill(a,.09);return [sin(a)*k,t*.052,cos(a)*k+.004]};
      b.surface('steel','steel',cup,40,10,{shade:(u,v)=>.8+.2*(1-abs(v*2-1))});for(const v of [0,1])b.cord('steel','edge',t=>cup(t,v),30,.003,{shade:1.1});for(const s of [-1,1]){const f=(u,v)=>{const a=mix(-1.7,1.7,u),k=.0655+.006*hill(a,.1)-.001*v;return [sin(a)*k,s*mix(.044,.076+.012*hill(a,.25),v),cos(a)*k+(s>0?-.001:.002)]};b.surface('steel','steel',f,30,2,{shade:.84});b.cord('steel','edge',t=>f(t,1),30,.0026,{shade:1.1})}
      b.at(new THREE.Matrix4().compose(V(.068,0,-.006),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(1,0,-.12).normalize()),V(1,1,1)),()=>b.fan(.046,.056,{rays:9,dome:.007}));b.surface('plain','leather',(u,v)=>{const a=mix(1.7,TAU-1.7,u);return [sin(a)*.062,(v-.5)*.02,cos(a)*.062]},14,1)})}

    // ---------- the scholars ----------
    // Each part about its own joint, facing +z; the limbs a unit long from the lower end (y −½) to the upper (y ½).
    function scholar(){
      const one=fn=>{const b=bench();fn(b);return b.done().wood},S=(b,f,nu,nv,o={})=>b.surface('wood',o.tint||'lime',f,nu,nv,{uv:(u,v,q)=>[u*1.6+q[1]*.1,q[1]*1.7],round:true,...o});
      const pole=(r,o={})=>one(b=>S(b,(u,v)=>{const a=u*TAU,[x,z,c]=r(v);const k=1+.018*sin(a*7+v*19)*sin(v*31+a*3);return [sin(a)*x*k,v-.5,cos(a)*z*k+c]},18,16,o));
      const joint=(r,peg)=>one(b=>{S(b,(u,v)=>{const a=u*TAU,f=(v-.5)*Math.PI;return [sin(a)*cos(f)*r,sin(f)*r,cos(a)*cos(f)*r]},16,10);for(const s of [-1,1])b.dome('wood','peg',s*(r*.93),0,0,peg,{n:V(s,0,0),flat:.5,seg:9})});
      const pleat=(a,n)=>pow(abs(sin(a*n/2)),.7);
      return {
        thigh:pole(along([[0,.052,.054,0],[.25,.064,.068,.004],[.6,.078,.084,.004],[1,.082,.088,0]]),{shade:(u,v)=>.76+.12*v}),
        shin:pole(along([[0,.031,.034,0],[.18,.031,.035,-.002],[.45,.046,.05,-.012],[.68,.054,.058,-.016],[.88,.049,.052,-.006],[1,.052,.054,0]]),{shade:(u,v)=>.76+.1*v}),
        // A sleeve gathered at the shoulder, and tight from the elbow down with a row of buttons.
        upper:one(b=>S(b,(u,v)=>{const a=u*TAU,[r]=along([[0,.04],[.3,.046],[.62,.062],[.85,.068],[1,.05]])(v),k=r+.005*(pleat(a,13)-.6)*smooth(.3,.75,v);return [sin(a)*k,v-.5,cos(a)*k]},52,14,{shade:(u,v)=>1-.42*(1-pleat(u*TAU,13))*smooth(.3,.75,v)})),
        lower:one(b=>{const R=along([[0,.029],[.1,.031],[.5,.038],[.8,.044],[1,.041]]);S(b,(u,v)=>{const a=u*TAU,k=R(v)[0]*(1+.015*sin(a*5+v*17));return [sin(a)*k,v-.5,cos(a)*k]},16,12);for(let i=0;i<6;i++){const y=.08+i*.09;b.dome('wood','lime',0,y-.5,-R(y)[0],.0055,{n:V(0,0,-1),shade:.8,seg:6})}S(b,(u,v)=>{const a=u*TAU,k=.034+.004*sin(v*Math.PI);return [sin(a)*k,mix(-.5,-.43,v),cos(a)*k]},16,4,{shade:.9})}),
        knee:joint(.055,.017),elbow:joint(.043,.013),shoulder:joint(.062,.016),
        // The doublet: pleats cut in the wood from the chest to the belt, a laced front and a standing collar. Its foot is at the pelvis.
        trunk:one(b=>{const R=along([[.06,.142,.108,0],[.15,.126,.095,0],[.24,.142,.108,.004],[.38,.17,.126,.01],[.47,.172,.114,.002],[.53,.144,.09,-.006],[.565,.09,.07,-.01],[.595,.058,.058,-.006],[.63,.056,.058,.002]]),deep=y=>smooth(.12,.2,y)*smooth(.53,.42,y);
          S(b,(u,v)=>{const a=u*TAU,y=mix(.06,.63,v),d=.011*deep(y),[x,z]=oval(a,R(y),d*(pleat(a,18)-.75)*(abs(cos(a))>.18?1:.5));return [x,y,z]},108,34,{shade:(u,v)=>1-.5*(1-pleat(u*TAU,18))*deep(mix(.06,.625,v))-.2*smooth(.58,.6,mix(.06,.625,v))});
          S(b,(u,v)=>{const [x,z]=oval(u*TAU,R(.135),.007+.004*sin(v*Math.PI));return [x,.12+v*.03,z]},40,4,{shade:.72});b.cord('wood','lime',t=>[.0+sin(t*TAU)*.019,.135+cos(t*TAU)*.02,R(.135)[1]+.013],14,.0035,{closed:true,shade:1});
          b.cord('wood','lime',t=>[sin(t*TAU)*.057,.629,cos(t*TAU)*.059+.002],26,.006,{closed:true,shade:.95});for(let i=0;i<7;i++){const y=.2+i*.05,q=R(y);b.dome('wood','lime',0,y,q[1]+q[2]+.001,.007,{shade:.95,seg:7})}}),
        skirt:one(b=>S(b,(u,v)=>{const a=u*TAU,k=pleat(a,16),R=along([[0,.182,.188,0],[.5,.16,.146,0],[1,.128,.098,0]])(v),[x,z]=oval(a,R,.012*(k-.7)*(1-v));return [x,mix(-.075,.135,v),z]},96,8,{shade:(u,v)=>1-.5*(1-pleat(u*TAU,16))*(1-v*.6)})),
        hips:one(b=>S(b,(u,v)=>{const a=u*TAU,f=(v-.5)*Math.PI;return [sin(a)*cos(f)*.135,sin(f)*.1-.01,cos(a)*cos(f)*.1]},20,10,{shade:.75})),
        foot:one(b=>{shoe(b,[0,.07,-.02],'shod',1,'wood',0);b.cord('wood','shod',t=>[sin(t*TAU)*.042,.1,cos(t*TAU)*.045-.02],14,.006,{closed:true,shade:.9})}),
        // A closed hand, about a grip that runs up through it; and the same hand for the other arm, closed on nothing.
        fist:one(b=>{S(b,(u,v)=>{const a=u*TAU,y=mix(-.043,.043,v),k=(.029+.0048*pow(abs(sin(v*Math.PI*4)),.6)*smooth(-.5,.3,cos(a-.3)))*pow(sin(clamp(.07+v*.86)*Math.PI),.28);return [sin(a)*k*1.05,y,cos(a)*k*1.18+.006]},22,24,{shade:(u,v)=>.68+.32*pow(abs(sin(v*Math.PI*4)),.5)});b.cord('wood','lime',t=>[mix(-.03,.012,t),.036+.006*sin(t*3),.012+.034*sin(t*2.4)],7,.0105,{sides:7})}),
        head:one(b=>{
          // The face is only what the gouge leaves: a brow, a nose, the hollow of the eyes and a chin.
          const across=t=>sg(t)*Math.PI*pow(abs(t),1.75);
          S(b,(u,v)=>{const a=across(u*2-1),y=mix(-.118,.118,v),h=pow(max(0,1-pow(abs(y)/.1185,2.5)),.5),jaw=1-.26*smooth(-.02,-.115,y),x=sin(a)*.077*h*jaw;let z=cos(a)*(cos(a)>0?.09:.1)*h*(1-.06*smooth(-.03,-.11,y));
            if(cos(a)>0){const X=abs(x);z+=.0235*hill(x,.0105+.004*smooth(.01,-.03,y))*smooth(.028,-.026,y)*smooth(-.041,-.03,y)+.0065*hill(y-.027,.0085)*smooth(.06,.035,X)-.0105*hill(X-.031,.0165)*hill(y-.007,.0125)+.0035*hill(X-.04,.017)*hill(y+.022,.016)+.0045*hill(x,.02)*hill(y+.057,.011)+.009*hill(x,.02)*hill(y+.092,.014)-.003*hill(x,.03)*hill(y+.073,.006)}return [x,y,z]},56,48,{shade:(u,v)=>{const a=across(u*2-1),y=mix(-.118,.118,v),X=abs(sin(a)*.077);return cos(a)>0?1-.42*hill(X-.03,.015)*hill(y-.007,.009)-.3*hill(y+.045,.005)*hill(X,.014)-.22*hill(y+.074,.006)*hill(X,.03)-.2*smooth(-.095,-.118,y):.8}});
          S(b,(u,v)=>{const a=u*TAU,y=mix(-.2,-.07,v);return [sin(a)*mix(.053,.046,v),y,cos(a)*mix(.054,.048,v)-mix(.036,.014,v)]},18,5,{shade:(u,v)=>.86-.3*v});
          // Hair cut level with the jaw, in locks, and a round felt cap with its brim turned up.
          const lock=(a,v)=>pow(abs(sin(a*9+1.6*sin(v*4.2+a))),.6);S(b,(u,v)=>{const a=mix(.98,TAU-.98,u),y=mix(.075,-.13,v),k=(.012+.02*smooth(.1,.9,v)+.0065*lock(a,v))*smooth(-.03,.07,min(u,1-u))-.05*smooth(.9,1,v),h=sqrt(1-pow(y/.19,2));return [sin(a)*(.078+k)*h,y,cos(a)*(.092+k)*h-.004]},90,18,{round:false,shade:(u,v)=>(.5+.5*lock(mix(.98,TAU-.98,u),v))*(1-.2*v)});
          S(b,(u,v)=>{const a=u*TAU,q=along([[0,.088,.052],[.12,.107,.05],[.28,.111,.074],[.4,.098,.08],[.5,.093,.084],[.68,.09,.104],[.84,.068,.121],[.95,.03,.129],[1,.001,.13]])(v),k=q[0]*(1+.012*sin(a*3+1));return [sin(a)*k*.95,q[1]+.007*cos(a)+.012*sin(a+.5)*smooth(.45,.9,v),cos(a)*k*1.08-.006]},30,26,{weld:true,shade:(u,v)=>.86-.36*hill(v-.45,.05)+.1*hill(v-.28,.08)})})
      };
    }

    function merge(list){const by={};for(const g of list)for(const k in g)(by[k]||=[]).push(g[k]);return Object.fromEntries(Object.entries(by).map(([k,gs])=>{const out=new THREE.BufferGeometry(),n=gs.reduce((a,g)=>a+g.attributes.position.count,0);
      for(const [name,size] of [['position',3],['normal',3],['uv',2],['color',3]]){const all=new Float32Array(n*size);let at=0;for(const g of gs){all.set(g.attributes[name].array,at);at+=g.attributes[name].array.length}out.setAttribute(name,new THREE.BufferAttribute(all,size))}
      const idx=[];let base=0;for(const g of gs){for(const i of g.index.array)idx.push(i+base);base+=g.attributes.position.count}out.setIndex(idx);return [k,out]}))}

    // ---------- the finishes ----------
    function materials(canvasTexture,own=m=>m){
      let q=1480;const r=()=>(q=q*16807%2147483647)/2147483647,turn=t=>{if(THREE.RepeatWrapping)t.wrapS=t.wrapT=THREE.RepeatWrapping;return own(t)},streak=(c,W,H,n,dark,light,up)=>{for(let i=0;i<n;i++){const x=r()*W,y=r()*H,l=(up?30:8)+r()*(up?120:34);c.strokeStyle=r()>.5?dark:light;c.lineWidth=.6+r()*1.6;for(const o of [-H,0,H]){c.beginPath();c.moveTo(x,y+o);if(up)c.quadraticCurveTo(x+(r()-.5)*5,y+o+l/2,x+(r()-.5)*4,y+o+l);else c.lineTo(x+(r()-.5)*l,y+o+(r()-.5)*l);c.stroke()}}};
      const blot=(c,W,H,n,col,s)=>{for(let i=0;i<n;i++){const x=r()*W,y=r()*H,k=s*(.4+r());for(const ox of [-W,0,W])for(const oy of [-H,0,H]){const g=c.createRadialGradient(x+ox,y+oy,1,x+ox,y+oy,k);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x+ox-k,y+oy-k,k*2,k*2)}}};
      const steel=turn(canvasTexture((c,W,H)=>{c.fillStyle='#d9d8d2';c.fillRect(0,0,W,H);blot(c,W,H,26,'rgba(58,48,36,.2)',46);blot(c,W,H,16,'rgba(250,250,244,.2)',40);blot(c,W,H,40,'rgba(84,54,30,.24)',7);streak(c,W,H,210,'rgba(40,38,34,.16)','rgba(255,255,250,.2)',false)},256,256));
      const wood=turn(canvasTexture((c,W,H)=>{c.fillStyle='#e0d6c2';c.fillRect(0,0,W,H);blot(c,W,H,20,'rgba(96,64,34,.13)',52);streak(c,W,H,230,'rgba(88,58,30,.24)','rgba(255,246,224,.2)',true);for(let i=0;i<34;i++){c.fillStyle='rgba(70,44,22,.1)';c.beginPath();c.ellipse(r()*W,r()*H,2+r()*4,7+r()*14,(r()-.5)*.5,0,TAU);c.fill()}},256,256));
      const cloth=turn(canvasTexture((c,W,H)=>{c.fillStyle='#d8d2c6';c.fillRect(0,0,W,H);for(let i=0;i<W;i+=4){c.fillStyle=`rgba(60,48,36,${.1+.12*r()})`;c.fillRect(i,0,1.4,H);c.fillRect(0,i,W,1.4)}blot(c,W,H,14,'rgba(60,44,28,.2)',44)},256,256));
      const rings=turn(canvasTexture((c,W,H)=>{c.fillStyle='#2b2a27';c.fillRect(0,0,W,H);for(let j=-1;j<5;j++)for(let i=-1;i<5;i++){c.lineWidth=5;c.strokeStyle=(i+j)%2?'#b9b8b0':'#8f8e88';c.beginPath();c.ellipse((i+(j%2)*.5+.5)*W/4,(j+.5)*H/4,W*.13,H*.15,0,0,TAU);c.stroke()}},128,128));
      const M=o=>own(new THREE.MeshStandardMaterial({vertexColors:true,...o})),both=THREE.DoubleSide;
      const metal={color:0x8b8c88,map:steel,bumpMap:steel,bumpScale:.35,metalness:.72,roughness:.4,side:both};
      // `bare` is the same steel for things made elsewhere, with no colours of their own.
      return {steel:M(metal),bare:M({...metal,vertexColors:false}),plain:M({map:cloth,roughness:.92,side:both}),mail:M({color:0xc4c3bc,map:rings,metalness:.45,roughness:.6,side:both}),wood:M({color:0xa09076,map:wood,bumpMap:wood,bumpScale:.9,roughness:.68,side:both})};
    }
    return {harness,dummy,scholar,merge,materials,PIECES,STAND,HOLD};
  };
})();
