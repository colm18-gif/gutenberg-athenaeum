// The wax bust of Sherlock Holmes from The Empty House (27 December 2026): "a wax-coloured model" by Oscar Meunier of Grenoble, on "a small
// pedestal table with an old dressing-gown of Holmes's" draped round it. After A Study in Scarlet's description of him: a thin, hawk-like nose,
// and a chin with "the prominence and squareness which mark the man of determination". Colonel Moran's bullet went in at the back of the head.
// Faces +z, in metres, life size; y = 0 is the top of its table, and the gown hangs a little below. It never moves: one bone.
import {limb,egg,squash,skinOf,mesh,trim,noise,mix,smooth,hill,clamp,V} from './sculpt.mjs';
const both=fn=>[1,-1].flatMap(s=>fn(s)),{hypot,max,min,abs,sin,cos,atan2,pow,sqrt}=Math,TOP=1.17,B='bust';
const F=(f,k)=>({bone:B,f,k});
const face=[F(limb([0,1.3,-.03],[0,1.54,-.012],.056,.0465)),F(egg([0,1.654,-.014],[.0715,.0955,.099]),.03),F(egg([0,1.588,.018],[.0505,.086,.07]),.035),F(limb([-.0175,1.508,.074],[.0175,1.508,.074],.0195,.0195),.022),
  ...both(s=>[F(limb([s*.05,1.553,-.006],[s*.026,1.51,.056],.0165,.0165),.028),F(egg([s*.0395,1.583,.055],[.0215,.0175,.0225]),.034),F(limb([s*.01,1.6265,.0885],[s*.049,1.6255,.064],.0112,.0092),.016),
    F(egg([s*.0305,1.603,.0685],[.0162,.0135,.0166]),.008),F(egg([s*.0105,1.5665,.1015],[.0075,.0082,.0115]),.007),F(squash(egg([s*.0725,1.594,-.008],[.012,.036,.0205]),[s*.0725,1.594,-.008],[1,0,-.35*s],.8),.008),
    F(limb([s*.05,1.545,-.045],[s*.014,1.355,.035],.0135,.011),.03),F(limb([s*.012,1.345,.034],[s*.13,1.375,.0],.0125,.012),.03)]),
  F(limb([0,1.63,.09],[0,1.604,.1115],.0086,.0088),.014),F(limb([0,1.604,.1115],[0,1.573,.1185],.0088,.0086),.012),F(egg([0,1.5685,.1165],[.0092,.0088,.01]),.01),
  F(egg([0,1.5435,.082],[.026,.021,.0165]),.018),F(limb([-.016,1.5405,.0925],[.016,1.5405,.0925],.0036,.0036),.007),F(limb([-.012,1.5335,.0915],[.012,1.5335,.0915],.0045,.0045),.006),F(egg([0,1.44,.022],[.012,.018,.016]),.02),
  F(egg([0,1.27,-.01],[.15,.13,.105]),.08),F(limb([-.12,1.36,-.025],[.12,1.36,-.025],.05,.05),.06)];
const cuts=[...both(s=>[{f:egg([s*.0062,1.5605,.1125],[.0034,.0025,.006]),k:.004},{f:egg([s*.082,1.596,-.002],[.0058,.0215,.0098]),k:.008},{f:egg([s*.068,1.55,.052],[.0135,.028,.036]),k:.04},{f:egg([s*.0725,1.632,.05],[.0135,.024,.03]),k:.028}]),
  {f:limb([-.017,1.5372,.0985],[.017,1.5372,.0985],.0016,.0016),k:.003},{f:limb([.012,1.655,-.13],[.012,1.655,-.1],.013,.008),k:.005}];
const EYE=(x,y)=>{const u=(abs(x)-.0305)/.0152,v=y-1.6025;return {in:(1-u*u)*(v>0?.0052:.0042)-abs(v+.0012*u*u),u,v}};
const skinRelief=p=>{const [x,y,z]=p,ax=abs(x);let r=0;if(z>.05&&y>1.52&&y<1.65){const e=EYE(x,y);r+=-.0011*smooth(-.0004,.0012,e.in)+.0013*hill(e.in,.0011)*(e.v>0?1:.5);r-=.0011*hill(ax-(.019+(1.566-y)*.36),.003)*smooth(1.53,1.54,y)*smooth(1.572,1.56,y)}
  r-=.0007*(z>.06?1:0)*hill(ax-.0045,.0014)*hill(y-1.6285,.008);/* the frown between the brows */r+=.0035*hill(y-1.66,.02)*0;return r};
// Hair brushed straight back from a high forehead, receding at the temples.
const shell=skinOf([F(egg([0,1.6575,-.017],[.0775,.0985,.105])),F(egg([0,1.597,-.058],[.06,.075,.05]),.03),...both(s=>[F(limb([s*.0655,1.655,.0],[s*.0655,1.6,.001],.0135,.0105),.02)])],[{f:limb([.012,1.655,-.14],[.012,1.655,-.1],.0155,.0105),k:.004}]);
const hair=p=>{const [x,y,z]=p,ax=abs(x),edge=.0035*(noise(ax*120,y*60,3)-.5),line=mix(mix(.07,.036,smooth(.016,.048,ax)),.012,smooth(1.672,1.648,y))+edge,low=(z>-.012?1.585:mix(1.612,1.553,smooth(-.02,-.06,z)))+edge;
  const g=atan2(x,y-1.63),strand=.0042*(noise(g*15,z*7,2)-.5)+.0022*(noise(g*42,z*10,5)-.5)-.003*hill(x-.028,.0028)*(z>-.05&&y>1.7?1:0);return max(shell(p)-strand,z-line,low-y)};
// The gown: over the shoulders, wrapped across, and hanging in folds past the edge of the table.
const ring=(y)=>{const t=smooth(1.36,.93,y);return [mix(.215,.325,t),mix(.135,.325,t)]};
const fold=(a,y)=>{const k=smooth(1.34,1.0,y);return k*(.017*sin(a*9+1.7*sin(a*2+.6)+y*3)+.008*sin(a*17+y*9+2))};
const skirt=p=>{const [x,y,z]=p,[a,b]=ring(y),r=hypot(x/a,(z+.012)/b),d=(r-1)*min(a,b)*.8-fold(atan2(x,z),y);const e=y-1.35,k=.09,h=max(k-abs(d-e),0)/k;return max(max(d,e)+h*h*k*.25,.955+.018*sin(atan2(x,z)*5)-y)};
const V0=1.235,open=(x,y)=>(y-V0)*.44-abs(x+.02*(1-smooth(V0,1.4,y)));// how far inside the opening
const gown=skinOf([F(skirt),F(egg([0,1.27,-.012],[.182,.135,.128]),.07),F(limb([-.158,1.352,-.026],[.158,1.352,-.026],.066,.066),.06),F(limb([0,1.36,-.05],[0,1.425,-.052],.085,.07),.05)],[],p=>{const [x,y,z]=p,ax=abs(x);let r=.005*(noise(x*11,y*8,z*11)-.5);
  if(z>-.02){const o=open(x,y);r+=.0095*smooth(-.072,-.052,o)*smooth(-.001,-.008,o)*smooth(V0-.035,V0+.01,y)}if(z>0)r+=.007*smooth(.008,-.008,x+.02+(V0-y)*.12)*smooth(.0,.05,z)*smooth(.25,.12,ax)*smooth(V0+.005,V0-.045,y);return r});
const cloth=p=>{const [x,y,z]=p;return max(gown(p),(z>-.03&&y>V0-.02)?min(open(x,y)+0,.05):-1,(z<=-.03&&y>1.36)?.052-hypot(x,(z+.02)*.9):-1,y-(1.452+.02*smooth(0,-.08,z)))};
const WAX=[.185,.112,.058],HAIR=[.0085,.0062,.005],MOUSE=[.05,.042,.036],LAPEL=[.024,.0105,.012];
function paint(p,n,name){const [x,y,z]=p,ax=abs(x),g=noise(x*24,y*24,z*24),w=noise(x*90,y*90,z*90);let c;
  if(name==='hair'){const a=atan2(x,y-1.63),s=noise(a*34,z*9,1);c=HAIR.map(q=>q*(.55+1*s))}
  else if(name==='gown'){const a=atan2(x,z),o=open(x,y),lap=z>-.05?smooth(-.07,-.056,o)*smooth(V0-.036,V0-.014,y):0;const k=1+20*fold(a,y);c=MOUSE.map((q,i)=>mix(q,LAPEL[i],lap)*(.8+.3*g)*clamp(k,.45,1.4));}
  else{c=WAX.map(q=>q*(.95+.08*g));const tint=(k,t)=>c=c.map((q,i)=>mix(q,t[i],k));
    if(z>.05&&y>1.5){tint(.45*smooth(.0195,.016,ax)*hill(y-1.5365,.0062)*(z>.085?1:0),[.17,.055,.035]);tint(.16*hill(hypot(ax-.041,y-1.572),.016),[.2,.075,.042]);
      const e=EYE(x,y);tint(.4*hill(hypot((ax-.0305)*.8,(y-1.6045)*1.3),.0125),[.1,.052,.03]);if(e.in>0){const r=hypot(ax-.0305-(x>0?-.0006:.0006),e.v-.0004);c=r<.0021?[.012,.012,.012]:r<.0052?[.045,.052,.054]:[.2,.18,.145]}c=c.map(q=>q*(1-.8*hill(e.in,.0008)*(e.v>0&&abs(e.u)<1.02?1:.25)));
      const arch=1.6285+.0045*smooth(.01,.034,ax)-.007*smooth(.034,.054,ax);tint(.9*smooth(.0036,.0014,abs(y-arch))*smooth(.0085,.013,ax)*smooth(.056,.046,ax)*(.6+.4*w),HAIR);if(hypot(ax-.0062,(y-1.561)*1.2)<.0034&&z>.1)c=c.map(q=>q*.3)}
    if(z<-.05)c=c.map(q=>q*(1-.95*smooth(.0135,.009,hypot(x-.012,y-1.655))));c=c.map(q=>q*mix(.55,1,smooth(1.2,1.42,y)))}
  return {color:c.map(q=>sqrt(clamp(q))),kind:0,fur:0,comb:[0,0,0]}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,keep)=>{let m=mesh(f,lo,hi,h*q);if(keep)m=trim(m,keep);parts.push({...m,name,forms:[{bone:B,f:()=>0}]})};
  add('head',skinOf(face,cuts,skinRelief),[-.1,1.47,-.125],[.1,1.765,.14],.0042,p=>p[1]>1.478&&!(p[1]>1.705&&p[2]<.0)&&!(p[2]<-.055&&p[1]>1.575&&hypot(p[0]-.012,p[1]-1.655)>.03));
  add('head',skinOf(face,cuts,skinRelief),[-.2,1.17,-.13],[.2,1.52,.13],.0105,p=>p[1]<1.487&&p[1]>1.2);
  add('hair',hair,[-.11,1.53,-.14],[.11,1.785,.1],.0058);add('gown',cloth,[-.37,.92,-.35],[.37,1.5,.35],.0118);
  return {parts,joints:{[B]:[0,0,0]},parent:{[B]:null},paint,soft:.03,warp:p=>[p[0],p[1]-TOP,p[2]],box:[[-.42,-.3,-.42],[.42,.68,.42]]}}
