// A kitten, made from Clio's own form: a big round head on a short body and shorter legs, and a stub of a tail. Painted as
// Marmalade, a ginger tabby with a white chest and socks; residents.js turns the ginger to grey for the kitten of the lullaby.
// Colours are told apart by `kind`: 0 the coat, 1 white, 2 skin (nose, ears, the rims of the eyes).
import clio,{JOINTS as BIG,PARENT,EYE} from './clio.mjs';
import {smooth,mix,noise,hill,V} from './sculpt.mjs';
export const HEAD=[1.17,1.24,1.3];
const H=BIG.head,small=([x,y,z])=>[x>-.6?x*.86:-.516+(x+.6)*.6,y-.14*smooth(.04,.6,y),z*.97];
export const warp=p=>{const a=small(p),h=small(H),t=p[0]>.3?smooth(1.3,1.56,p[0]+p[1]):0;return a.map((v,i)=>mix(v,h[i]+(p[i]-H[i])*HEAD[i],t))};
const turn=(p,n)=>{const e=.002,c=[0,1,2].map(i=>{const q=[0,0,0];q[i]=e;return V.mul(V.sub(warp(V.add(p,q)),warp(V.sub(p,q))),1/(2*e))}),x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  return V.norm(V.add(V.add(V.mul(x(c[1],c[2]),n[0]),V.mul(x(c[2],c[0]),n[1])),V.mul(x(c[0],c[1]),n[2])))};
const GINGER=[.58,.265,.075],DEEP=[.33,.115,.028],PALE=[.74,.45,.2],PINK=[.62,.3,.25];
export default function make(q=1){const f=clio(1.3*q);
  const paint=(p,n,name)=>{const [x,y,z]=p,az=Math.abs(z),c=f.paint(p,n,name),out={...c,fur:c.fur*.92};if(c.kind===1){out.color=[.93,.9,.85];return out}
    const w=noise(x*17,y*17,z*17)-.5;let s;
    if(name==='head'){// the tabby's M on the brow, and lines back from the eyes
      s=y>1.14?smooth(.25,.75,Math.sin(az*88+w*2+.6)*.5+.5)*smooth(1.13,1.17,y):smooth(.45,.8,Math.sin((y-1.05)*95+w*2)*.5+.5)*smooth(.8,.7,x);if(x>.86)s=0}
    else if(x<-.58&&y>.6)s=smooth(.35,.7,Math.sin(x*36+w)*.5+.5);// rings on the tail
    else if(y<.5)s=smooth(.4,.75,Math.sin(y*46+w*2)*.5+.5)*.8;
    else s=Math.max(smooth(.42,.75,Math.sin((x+.1*Math.sin(y*7))*31+w*3)*.5+.5)*smooth(.02,.07,az),hill(az,.022)*(n[1]>.2?1:0));
    let col=GINGER.map((g,i)=>mix(mix(g,DEEP[i],s*.8),PALE[i],.55*smooth(.62,.48,y)*(1-s)+(name==='head'&&x>.84?.45:0)));
    if(name==='head'){
      if(Math.hypot(x-.94,(y-1.053)*1.25,z*.85)<.0165){col=PINK.map(c=>c*.8);out.kind=2;out.fur=0}
      else if(y>1.19&&c.fur<.05){col=PINK;out.kind=2}
      else{const e=Math.min(...[-1,1].map(k=>V.len(V.sub(p,[.862,1.117,k*.074]))));if(e<.037){col=[.17,.1,.055];out.kind=2}}}
    out.color=col.map(Math.sqrt);return out};
  return {...f,paint,warp,turn,joints:Object.fromEntries(Object.entries(BIG).map(([k,p])=>[k,warp(p)])),box:[[-1.4,-.1,-.5],[1.2,1.6,.5]]}}
