// The sculptor's bench for the library's own people (Clio and the librarian). A figure is described as rounded forms that
// melt into one another (`forms`, each tied to the bone that moves it) and hollows cut out of them; this finds its skin on
// a grid, and writes it with its bones' weights, its colours and the lie of its fur. Run by scripts/figures/make.mjs.
export const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}};
const {sqrt,abs,min,max,exp,floor,sin,hypot}=Math;
export const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},hill=(v,w)=>exp(-(v/w)*(v/w));
const hash=(x,y,z)=>{let n=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-floor(n)};
export function noise(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z),f=v=>v*v*(3-2*v),u=f(x-X),v=f(y-Y),w=f(z-Z);let s=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)s+=hash(X+i,Y+j,Z+k)*(i?u:1-u)*(j?v:1-v)*(k?w:1-w);return s}
// ---- forms: each a function giving the distance from a point to its surface ----
export function limb(a,b,r1,r2,flat){const ba=V.sub(b,a),l2=V.dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
  const f=p=>{const pa=V.sub(p,a),y=V.dot(pa,ba),z=y-l2,q=[pa[0]*l2-ba[0]*y,pa[1]*l2-ba[1]*y,pa[2]*l2-ba[2]*y],x2=V.dot(q,q),y2=y*y*l2,z2=z*z*l2,k=Math.sign(rr)*rr*rr*x2;
    if(Math.sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(Math.sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return (sqrt(x2*a2*il2)+y*rr)*il2-r1};
  return flat?squash(f,V.mul(V.add(a,b),.5),flat[0],flat[1]):f}
export function squash(f,c,n,s){n=V.norm(n);return p=>{const k=V.dot(V.sub(p,c),n)*(1/s-1);return f([p[0]+n[0]*k,p[1]+n[1]*k,p[2]+n[2]*k])*(s<1?s:1)}}
export const egg=(c,r)=>p=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k0=hypot(x,y,z),k1=hypot(x/r[0],y/r[1],z/r[2]);return k1?k0*(k0-1)/k1:-min(...r)};
export const turned=(f,c,ax,ang)=>{const s=Math.sin(-ang),k=Math.cos(-ang),[i,j]=ax==='x'?[1,2]:ax==='y'?[2,0]:[0,1];return p=>{const q=V.sub(p,c),a=q[i],b=q[j];q[i]=a*k-b*s;q[j]=a*s+b*k;return f(V.add(q,c))}};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
// forms: [{f,bone,k}] joined in order; cuts: [{f,k}] taken away; relief(p) raises (+) or lowers the skin.
export function skinOf(forms,cuts=[],relief=null){return p=>{let d=1e3;for(const o of forms)d=d>900?o.f(p):smin(d,o.f(p),o.k||.03);for(const c of cuts)d=smax(d,-c.f(p),c.k||.01);return relief?d-relief(p,d):d}}

// The skin as a mesh: naive surface nets, each point then drawn onto the surface.
export function mesh(f,lo,hi,h){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,at=(i,j,k)=>i+nx*(j+ny*k),D=new Float32Array(nx*ny*nz);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[at(i,j,k)]=f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
  const C=[];for(let c=0;c<8;c++)C.push([c&1,c>>1&1,c>>2&1]);const E=[];for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if([1,2,4].includes(a^b))E.push([a,b]);
  const grad=p=>{const e=h*.25;return V.norm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])])};
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=C.map(c=>D[at(i+c[0],j+c[1],k+c[2])]);let m=0;for(const x of v)if(x<0)m++;if(!m||m===8)continue;
    let s=[0,0,0],c=0;for(const [a,b] of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);s=V.add(s,[mix(C[a][0],C[b][0],t),mix(C[a][1],C[b][1],t),mix(C[a][2],C[b][2],t)]);c++}
    let p=[lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h];for(let q=0;q<3;q++){const g=grad(p),d=clamp(f(p),-h*.4,h*.4);p=V.sub(p,V.mul(g,d*.8))}
    id[at(i,j,k)]=P.length;P.push(p)}
  const quad=(a,b,c,d,flip)=>{if(min(a,b,c,d)<0)return;const l=(x,y)=>V.len(V.sub(P[x],P[y]));if(l(a,c)<l(b,d))flip?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d);else flip?I.push(a,d,b,b,d,c):I.push(a,b,d,b,c,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[at(i,j,k)]<0;
    if(a!==D[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],!a);
    if(a!==D[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],!a);
    if(a!==D[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],!a)}
  return {P,I,N:P.map(grad)}}
// Cut a mesh down to what `keep(p)` keeps (a part that runs on inside another).
export function trim(m,keep){const map=new Int32Array(m.P.length).fill(-1),I=[],P=[],N=[];for(let t=0;t<m.I.length;t+=3){const a=m.I.slice(t,t+3);if(!a.some(i=>keep(m.P[i])))continue;for(const i of a){if(map[i]<0){map[i]=P.length;P.push(m.P[i]);N.push(m.N[i])}I.push(map[i])}}return {P,I,N}}
// How much each bone moves a point: by how near it is to the forms that belong to that bone.
export function weigh(p,forms,bones,soft){const w={};for(const o of forms){const d=max(0,o.f(p)),v=exp(-d/(o.soft||soft));if(v>(w[o.bone]||0))w[o.bone]=v}
  let top=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4);const m=top[0][1];top=top.map(([b,v])=>[bones.indexOf(b),Math.pow(v/m,2.2)]).filter(x=>x[1]>.02);const s=top.reduce((a,x)=>a+x[1],0);return top.map(([b,v])=>[b,v/s])}

// Pack: positions as steps of a small grid, everything told as the change from the point before, so that it squeezes well.
// `warp` and `turn`, if given, reshape the finished skin and its normals.
export function pack({parts,joints,parent,paint,forms,soft,box,warp=p=>p,turn=(p,n)=>n}){
  const bones=Object.keys(joints);
  const P=[],N=[],I=[],W=[],C=[],F=[];for(const m of parts){const base=P.length;for(let i=0;i<m.P.length;i++){const p=m.P[i];P.push(warp(p));N.push(turn(p,m.N[i]));W.push(weigh(p,m.forms||forms,bones,soft));const q=paint(p,m.N[i],m.name);C.push(q.color);F.push([q.fur||0,q.kind||0,...(q.comb||[0,0,0])])}for(const i of m.I)I.push(base+i)}
  const n=P.length,[lo,hi]=box,out=[];const u16=a=>{const b=Buffer.alloc(a.length*2);a.forEach((v,i)=>b.writeUInt16LE(v&65535,i*2));return Buffer.concat([Buffer.from(a.map((_,i)=>b[i*2])),Buffer.from(a.map((_,i)=>b[i*2+1]))])},delta=a=>a.map((v,i)=>(v-(i?a[i-1]:0)+65536)&65535);
  for(let a=0;a<3;a++)out.push(u16(delta(P.map(p=>Math.round(clamp((p[a]-lo[a])/(hi[a]-lo[a]))*65535/16)))));
  const b8=(fn)=>out.push(Buffer.from(P.map((_,i)=>fn(i)&255)));for(let a=0;a<3;a++)b8(i=>Math.round(N[i][a]*127));for(let a=0;a<3;a++)b8(i=>Math.round(clamp(C[i][a])*255));b8(i=>Math.round(clamp(F[i][0])*255));b8(i=>F[i][1]);for(let a=0;a<3;a++)b8(i=>Math.round(clamp(F[i][2+a],-1,1)*127));
  for(let a=0;a<4;a++)b8(i=>W[i][a]?.[0]??0);for(let a=0;a<4;a++)b8(i=>Math.round((W[i][a]?.[1]??0)*255));out.push(u16(delta(I)));
  const head=Buffer.from(JSON.stringify({n,i:I.length,box,bones:bones.map(b=>[b,bones.indexOf(parent[b]),...joints[b]])}));const len=Buffer.alloc(4);len.writeUInt32LE(head.length);return {buffer:Buffer.concat([len,head,...out]),n,tris:I.length/3}}
