// The librarian: grey hair in a loose knot, spectacles, the cardigan, a long tweed skirt, and two books held against the
// chest. Faces +z, left side to +x, in metres, standing.
import {limb,egg,squash,turned,skinOf,mesh,trim,noise,mix,smooth,hill,clamp,V} from './sculpt.mjs';
export const JOINTS={hips:[0,.98,0],chest:[0,1.18,-.005],neck:[0,1.43,-.02],head:[0,1.52,-.008],legL:[.09,.92,0],shinL:[.095,.5,.01],footL:[.1,.09,-.01],legR:[-.09,.92,0],shinR:[-.095,.5,.01],footR:[-.1,.09,-.01]};
export const PARENT={hips:null,chest:'hips',neck:'chest',head:'neck',legL:'hips',shinL:'legL',footL:'shinL',legR:'hips',shinR:'legR',footR:'shinR'};
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R')),PI=Math.PI;
const oval=(c,rx,rz)=>p=>{const x=(p[0]-c[0])/rx,z=(p[2]-c[2])/rz,r=Math.hypot(x,z);return (r-1)*Math.min(rx,rz)*(r>1?1.1:1)};
// The skirt: an A-line hung from the waist, its folds deeper towards the hem.
const skirt=p=>{const y=p[1],t=clamp((1.0-y)/.78),a=Math.atan2(p[0],p[2]),r=.143+.135*Math.pow(t,.8),f=.02*t*(Math.sin(a*9+Math.sin(a*2)*1.3)*.6+Math.sin(a*15+1.7)*.4);const d=oval([0,0,-.005],r+f,(r+f)*.86)(p)*.93;return Math.max(d,y-1.03,.2-y)};
const cloth=[{bone:'hips',f:egg([0,.95,-.012],[.178,.14,.14]),k:.05},{bone:'chest',f:egg([0,1.13,-.002],[.15,.16,.116]),k:.12},{bone:'chest',f:egg([0,1.28,-.008],[.17,.155,.122]),k:.1},{bone:'chest',f:egg([0,1.24,.05],[.135,.08,.085]),k:.07},
  {bone:'chest',f:limb([-.13,1.385,-.02],[.13,1.385,-.02],.062,.062),k:.07},{bone:'chest',f:limb([0,1.4,-.03],[0,1.46,-.022],.075,.056),k:.05},
  {bone:'hips',f:p=>{const y=p[1],r=.185+.02*smooth(1.0,.76,y);return Math.max(oval([0,0,-.008],r,r*.84)(p),y-1.03,.74-y)},k:.05}];
const arms=both(s=>[{bone:'chest',f:limb([s*.165,1.375,-.02],[s*.232,1.11,.005],.069,.056),k:.045},{bone:'chest',f:limb([s*.232,1.11,.005],[s*.105,s>0?1.105:1.19,.235],.057,.04),k:.045}]);
const folds=p=>{// cloth creased at the elbow, the hem and the armpit; ribs at the welt and the cuffs
  const [x,y,z]=p,ax=Math.abs(x);let r=.0045*(noise(x*16,y*9,z*16)-.5);if(ax>.14){const e=hill(y-1.12,.05)*smooth(.19,.215,ax);r+=.004*e*Math.sin((y*.8+z)*120)}if(y<1.0)r+=.004*Math.sin(Math.atan2(x,z)*7+y*9);
  return r};
const FRONT=(x,y)=>{// how far a point on the front is inside the cardigan's edge: it opens in a deep V and then buttons
  const v=y>1.16?(y-1.16)*.36+.006:.006;return Math.abs(x)-v};
const bodyRelief=(p)=>{const [x,y,z]=p;let r=folds(p);if(z>.02&&y<1.46&&y>.75&&Math.abs(x)<.14){const e=FRONT(x,y);r+=.007*smooth(-.004,.003,e)*1+.0035*(smooth(-.001,.003,e)*smooth(.026,.022,e));
    if(y<1.15)for(let i=0;i<5;i++)r+=.004*smooth(.0085,.006,Math.hypot(x-.013,y-(1.13-i*.082)))}
  r+=.003*smooth(.795,.79,y);return r};
// ---- the head ----
const face=[{bone:'neck',f:limb([0,1.38,-.03],[0,1.53,-.014],.052,.045)},{bone:'head',f:egg([0,1.645,-.012],[.0745,.092,.094]),k:.03},{bone:'head',f:egg([0,1.585,.022],[.0565,.08,.071]),k:.04},{bone:'head',f:limb([-.0145,1.517,.069],[.0145,1.517,.069],.0185,.0185),k:.03},
  ...both(s=>[{bone:'head',f:limb([s*.0465,1.548,.0],[s*.02,1.518,.055],.0175,.016),k:.035},{bone:'head',f:egg([s*.037,1.577,.064],[.024,.022,.0225]),k:.03},{bone:'head',f:egg([s*.041,1.558,.034],[.021,.034,.042]),k:.03},{bone:'head',f:limb([s*.014,1.6225,.086],[s*.048,1.6215,.066],.0105,.009),k:.018},
    {bone:'head',f:egg([s*.0305,1.602,.0705],[.0168,.0135,.0166]),k:.009},{bone:'head',f:egg([s*.0125,1.5655,.0985],[.0085,.0072,.0105]),k:.007},{bone:'head',f:squash(egg([s*.075,1.592,-.008],[.012,.033,.0195]),[s*.075,1.592,-.008],[1,0,-.35*s],.8),k:.008}]),
  {bone:'head',f:limb([0,1.622,.088],[0,1.577,.1085],.0088,.0112),k:.014},{bone:'head',f:egg([0,1.5695,.111],[.0115,.0098,.0115]),k:.01},{bone:'head',f:egg([0,1.543,.0795],[.03,.023,.0185]),k:.02},
  {bone:'head',f:limb([-.0165,1.5445,.0915],[.0165,1.5445,.0915],.005,.005),k:.009},{bone:'head',f:egg([0,1.5452,.0958],[.0125,.0055,.0055]),k:.005},{bone:'head',f:egg([0,1.5355,.0935],[.0155,.0058,.0068]),k:.005}];
const faceCuts=[...both(s=>[{f:egg([s*.031,1.6045,.094],[.0165,.0062,.0135]),k:.006},{f:egg([s*.0065,1.5615,.11],[.0035,.0026,.006]),k:.004},{f:egg([s*.084,1.594,-.002],[.0055,.02,.0095]),k:.008}]),
  {f:limb([-.0215,1.5432,.0925],[0,1.5402,.1015],.001,.0012),k:.0035},{f:limb([0,1.5402,.1015],[.0215,1.5432,.0925],.0012,.001),k:.0035},{f:egg([0,1.527,.097],[.018,.0035,.006]),k:.007}];
const HAIRLINE=(p)=>{const [x,y,z]=p,ax=Math.abs(x);return Math.max(smooth(.006,-.004,z-(.056-(.0+Math.pow(ax/.075,2)*.034)-Math.max(0,1.66-y)*.35))*smooth(1.53,1.555,y+(z<-.02?.045:0)),0)*(y>1.675||z<.02?1:0)};
const hair=[{bone:'head',f:egg([0,1.654,-.015],[.0835,.0955,.1035])},...both(s=>[{bone:'head',f:limb([s*.066,1.665,.018],[s*.05,1.6,-.07],.0225,.028),k:.03}]),{bone:'head',f:limb([0,1.6,-.085],[0,1.585,-.112],.04,.035),k:.025},{bone:'head',f:egg([0,1.588,-.132],[.043,.04,.034]),k:.012}];
const hairSkin=skinOf(hair),hairShape=p=>{const [x,y,z]=p;// it is combed back over the ears from a line across the brow
  const line=.062-Math.pow(Math.abs(x)/.08,2)*.05+Math.max(0,y-1.7)*.4,ears=1.612-Math.max(0,-z)*.95;const hairline=1.687-.08*Math.pow(Math.abs(x)/.075,2.2);const A=Math.atan2(x,y-1.62),strand=.0045*(noise(A*5+9,z*9,2)-.5)+.0022*(noise(A*15,z*14,5)-.5);return Math.max(hairSkin(p)-strand,Math.min(z-line,(hairline-y)*.8),ears-y-(z<-.075?.1:0))};
hair.push();
// ---- the hands, spread on the front of the books ----
const BOOK={z:.246};
const hand=(s,wrist,palm,dir,spread)=>{const up=[0,1,0],d=V.norm(dir),q=V.norm([-d[1],d[0],0]),z=palm[2],at=(a,b,c=0)=>[palm[0]+d[0]*a+q[0]*b,palm[1]+d[1]*a+q[1]*b,z+c],f=[];
  f.push({bone:'chest',f:limb(wrist,at(-.03,0,.004),.0235,.0235)},{bone:'chest',f:squash(limb(at(-.024,0),at(.026,0),.034,.039),palm,[0,0,1],.4),k:.018});
  [[-.029,.052,.0083],[-.0098,.063,.0088],[.0098,.059,.0086],[.028,.045,.0076]].forEach(([b,l,r],i)=>{const k=spread*(i-1.5),e=(a,h)=>at(.034+a*Math.cos(k),b*1.02+a*Math.sin(k),h);f.push({bone:'chest',f:limb(e(-.012,.002),e(l*.45,.0065),r*1.08,r*.98),k:.009},{bone:'chest',f:limb(e(l*.45,.0065),e(l*.98,-.002),r*.98,r*.8),k:.003})});
  const t=-1;f.push({bone:'chest',f:limb(at(-.02,t*.026,.002),at(.012,t*.05,.004),.0128,.0105),k:.014},{bone:'chest',f:limb(at(.012,t*.05,.004),at(.036,t*.053,-.001),.0102,.0086),k:.004});return f};
// each hand's thumb is on its upper side
const hands=[hand(1,[.108,1.105,.238],[.05,1.112,.262],[-1,.06],.07),hand(-1,[-.108,1.19,.238],[-.05,1.2,.262],[1,.1],.07).map(o=>o)];
const flipY=(forms,y0)=>forms.map(o=>({...o,f:p=>o.f([p[0],2*y0-p[1],p[2]])}));
const L=hands[0],R=flipY(hand(-1,[-.108,1.19,.238],[-.05,1.18,.262],[1,-.1],.07),1.19);
const SKIN=[.6,.4,.315],WARM=[.55,.24,.19],WOOL=[.085,.135,.118],TWEED=[.2,.165,.13],GREY=[.36,.335,.305],LEATHER=[.075,.047,.034];
// kinds, for the shader: 0 plain, 2 knitted wool, 3 tweed, 4 skin, 5 hair, 6 linen, 7 leather
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*60,y*60,z*60),g=noise(x*14,y*14,z*14);let col,kind=0;const k=.86+.24*g;
  if(name==='skirt'){kind=3;const a=Math.atan2(x,z);const t=clamp((1-y)/.78),f=Math.sin(a*9+Math.sin(a*2)*1.3)*.6+Math.sin(a*15+1.7)*.4;col=TWEED.map(c=>c*(1+.42*f*t)*(y<.3?.8:1))}
  else if(name==='shoe'){kind=7;col=LEATHER}
  else if(name==='cloth'){kind=2;col=WOOL.map(c=>c*k);const cuff=smooth(.17,.185,z)*(ax>.05?1:0);col=col.map(c=>c*(1-.18*cuff));
    const pit=hill(ax-.165,.022)*smooth(1.0,1.1,y)*smooth(1.34,1.24,y);col=col.map(c=>c*(1-.25*pit))}
  else if(name==='hair'){kind=5;const s=noise(Math.atan2(x,y-1.62)*30,z*7,y*4);col=GREY.map((c,i)=>c*(.62+.62*s)*(1-.0*i));if(z<-.095&&z>-.11)col=col.map(c=>c*.7)}
  else{kind=4;const red=name==='hand'?.35*hill(z-.262,.02)+.2*w:.75*hill(Math.hypot(ax-.041,y-1.573,(z-.075)*.6),.017)+.8*hill(Math.hypot(x,y-1.567,z-.115),.012)+.7*smooth(.066,.078,ax)*(z<.03?1:0);col=SKIN.map((c,i)=>mix(c,WARM[i],red)*(.94+.12*w));
    if(name==='head'){const lip=smooth(.0052,.0025,Math.abs(y-1.5402-ax*.12)-.0045+.24*Math.max(0,ax-.006)*.6)*(z>.08?1:0)*smooth(.023,.017,ax);col=col.map((c,i)=>mix(c,[.45,.185,.16][i],lip*.8));const seam=hill(y-(1.5402+ax*.14),.0011)*(z>.085&&ax<.021?1:0);col=col.map(c=>c*(1-.6*seam));
      const brow=smooth(.0052,.002,Math.abs(y-(1.6285-Math.pow(Math.max(0,ax-.032),2)*9+.001))*1.0-.0008)*smooth(.011,.015,ax)*smooth(.053,.045,ax)*(z>.05?1:0);col=col.map((c,i)=>mix(c,[.21,.18,.155][i],brow*(.62+.3*w)));
      const lash=hill(y-(1.6105-Math.pow((ax-.031)/.017,2)*.005),.0016)*smooth(.0195,.016,Math.abs(ax-.031))*(z>.06?1:0);col=col.map(c=>c*(1-.62*lash));const soc=1.35*hill(Math.hypot(ax-.03,(y-1.6)*1.3),.019)*(z>.05?1:0);col=col.map((c,i)=>c*(1-[.2,.3,.3][i]*soc));const crow=.12*Math.sin((y-1.6)*900)*hill(ax-.056,.008)*hill(y-1.6,.013);col=col.map(c=>c*(1-Math.max(0,crow)));for(const b of [1.655,1.667])col=col.map(c=>c*(1-.1*hill(y-b-ax*ax*2,.0013)*(z>.05?1:0)*smooth(.045,.03,ax)));
      const nl=hill(ax-(.0225+(1.566-y)*.4),.0026)*smooth(1.537,1.546,y)*smooth(1.57,1.562,y);col=col.map(c=>c*(1-.13*nl));if(hill(Math.hypot(ax-.0065,y-1.5605),.0036)>.4&&z>.1)col=col.map(c=>c*.45);if(y<1.5)col=col.map(c=>c*mix(.72,1,smooth(1.44,1.5,y)))}
    else{for(const h of [0])if(z>.268)col=col.map(c=>c*(1.02))}}
  return {color:col.map(c=>Math.sqrt(clamp(c))),kind,fur:0,comb:[0,0,0]}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms,keep)=>{let m=mesh(f,lo,hi,h*q);if(keep)m=trim(m,keep);parts.push({...m,name,forms})};
  const legs=[{bone:'hips',f:egg([0,1,0],[.2,.09,.2]),soft:.12},...both((s,b)=>[{bone:'leg'+b,f:limb([s*.09,.7,0],[s*.1,.5,.01],.09,.09),soft:.09},{bone:'shin'+b,f:limb([s*.1,.5,.01],[s*.11,.15,0],.09,.12),soft:.09}])];
  add('skirt',skirt,[-.36,.17,-.32],[.36,.9,.32],.021,legs,p=>p[1]>.21||true);
  add('cloth',skinOf([...cloth,...arms],[],bodyRelief),[-.32,.72,-.18],[.32,1.5,.3],.0155,[...cloth,...arms]);
  add('head',skinOf(face,faceCuts),[-.1,1.41,-.115],[.1,1.75,.13],.0051,face,p=>p[1]>1.42&&!(p[1]>1.69&&p[2]<.03)&&!(p[2]<-.06&&p[1]>1.56));
  add('hair',hairShape,[-.115,1.52,-.185],[.115,1.765,.09],.0066,[hair[0]]);
  add('hand',skinOf(L),[-.09,1.05,.2],[.14,1.18,.29],.0055,L);add('hand',skinOf(R),[-.14,1.12,.2],[.09,1.26,.29],.0055,R);
  for(const s of [1,-1]){const b=s>0?'L':'R',f=[{bone:'foot'+b,f:egg([s*.1,.045,.075],[.044,.043,.12])},{bone:'foot'+b,f:limb([s*.1,.06,-.02],[s*.1,.2,-.015],.04,.036),k:.05},{bone:'foot'+b,f:egg([s*.1,.022,-.03],[.034,.03,.04]),k:.02}];add('shoe',p=>Math.max(skinOf(f)(p),.002-p[1]),[s*.1-.07,-.01,-.1],[s*.1+.07,.25,.22],.0125,f)}
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.03,box:[[-.5,-.1,-.4],[.5,1.9,.4]]}}
