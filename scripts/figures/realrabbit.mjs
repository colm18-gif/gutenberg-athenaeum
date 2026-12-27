// What the Velveteen Rabbit became: the White Rabbit's own form without his clothes, in brown fur, soft and shiny, with strange markings
// under it where he was once spotted, and round black eyes (late-rooms.js).
import {shape} from './rabbit.mjs';import {smooth,mix,noise,V} from './sculpt.mjs';
const BROWN=[.23,.128,.064],DARK=[.085,.048,.027],PALE=[.5,.42,.31],SPOT=[.47,.34,.21],SPOTS=[[.05,.21,-.12,.042],[-.06,.17,-.05,.04],[.06,.17,.03,.03],[-.05,.2,-.17,.036],[.0,.245,-.05,.03],[-.03,.2,.09,.028]];
export default (q=1)=>shape(q,(p,n,name,plain)=>{const o=plain(p,n,name);if(o.kind)return name==='ear'?{...o,color:o.color.map((c,i)=>c*[.86,.84,.8][i])}:o;const [x,y,z]=p,ax=Math.abs(x),w=noise(x*60,y*60,z*60),tick=noise(x*150,y*150,z*150),m=(a,c,t)=>a.map((v,i)=>mix(v,c[i],t));let c=m(BROWN,DARK,.5*smooth(.45,.8,tick)+.2*smooth(.18,.26,y));
  let d=1;for(const [a,b,e,r] of SPOTS)d=Math.min(d,V.len(V.sub(p,[a,b,e]))-r);if(name==='trunk')c=m(c,SPOT,.72*smooth(.008,-.008,d+.02*(w-.5)));
  const under=name==='trunk'?smooth(-.45,-.85,n[1])*smooth(.15,.1,y):name==='head'?.8*smooth(-.35,-.8,n[1]):name==='legs'?.55*smooth(.04,.015,y):name==='tail'?smooth(.225,.205,y)*.9+.1:0;c=m(c,PALE,under);
  if(name==='head'){const e=V.len(V.sub([ax,y,z],[.0385,.2835,.2065]));c=m(c,PALE,.6*smooth(.0225,.0165,e))}if(name==='ear')c=m(c,DARK,.5*smooth(.43,.455,y));
  return {...o,color:c.map(v=>Math.sqrt(v*(.85+.3*w)))}});
