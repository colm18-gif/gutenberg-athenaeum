// Crusoe's dog, "now grown old and crazy": a rough-coated ship's dog lying with his chin on his paws, white about the muzzle.
// Faces +z, in metres, lying down.
import {limb,egg,squash,skinOf,mesh,noise,mix,smooth,hill,V} from './sculpt.mjs';
export const JOINTS={body:[0,.13,-.3],chest:[0,.16,.02],neck:[0,.19,.22],head:[0,.15,.37],earL:[.058,.178,.392],earR:[-.058,.178,.392],t1:[0,.09,-.44],t2:[.08,.045,-.55],t3:[.17,.035,-.63]};
export const PARENT={body:null,chest:'body',neck:'chest',head:'neck',earL:'head',earR:'head',t1:'body',t2:'t1',t3:'t2'};
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R'));
const trunk=[{bone:'body',f:egg([0,.13,-.31],[.125,.125,.15])},{bone:'body',f:egg([0,.12,-.14],[.112,.115,.2]),k:.08},{bone:'chest',f:egg([0,.145,.1],[.122,.14,.19]),k:.1},{bone:'chest',f:limb([0,.225,.05],[0,.2,-.3],.05,.05),k:.09},{bone:'neck',f:limb([0,.19,.2],[0,.16,.36],.088,.07),k:.07},
  ...both(s=>[{bone:'body',f:egg([s*.125,.1,-.27],[.052,.098,.135]),k:.035},{bone:'body',f:limb([s*.145,.045,-.34],[s*.165,.03,-.12],.032,.025),k:.02},{bone:'body',f:egg([s*.168,.026,-.085],[.032,.026,.05]),k:.02},{bone:'chest',f:egg([s*.105,.13,.13],[.05,.1,.085]),k:.04},{bone:'chest',f:limb([s*.115,.055,.08],[s*.08,.034,.5],.042,.029),k:.025},{bone:'chest',f:egg([s*.077,.029,.555],[.035,.028,.055]),k:.02},...[-1,0,1].map(i=>({bone:'chest',f:egg([s*.077+i*.02,.024,.592],[.0135,.019,.024]),k:.008}))]),
  {bone:'t1',f:limb([0,.09,-.42],[.08,.045,-.55],.034,.025),k:.03},{bone:'t2',f:limb([.08,.045,-.55],[.17,.035,-.63],.025,.02),k:.02},{bone:'t3',f:limb([.17,.035,-.63],[.27,.035,-.65],.02,.009),k:.02}];
const head=[{bone:'neck',f:limb([0,.175,.27],[0,.16,.38],.07,.062)},{bone:'head',f:egg([0,.16,.405],[.07,.063,.08]),k:.05},{bone:'head',f:limb([0,.128,.46],[0,.112,.575],.045,.032),k:.035},{bone:'head',f:egg([0,.133,.595],[.021,.016,.017]),k:.008},...both(s=>[{bone:'head',f:egg([s*.034,.18,.452],[.021,.013,.02]),k:.02},{bone:'head',f:limb([s*.016,.112,.585],[s*.034,.092,.5],.018,.016),k:.012},{bone:'head',f:egg([s*.05,.135,.425],[.03,.035,.045]),k:.03}])];
const cuts=[...both(s=>[{f:egg([s*.0405,.1605,.4735],[.0135,.0085,.014]),k:.005},{f:egg([s*.0105,.131,.612],[.0045,.004,.007]),k:.003}]),{f:limb([0,.107,.62],[0,.112,.596],.0025,.0025),k:.004}];
const ear=(s,b)=>[{bone:'ear'+b,f:squash(limb([s*.06,.18,.385],[s*.098,.105,.405],.026,.036),[s*.08,.14,.395],[s*.9,.42,.1],.3)},{bone:'ear'+b,f:squash(limb([s*.098,.105,.405],[s*.1,.062,.425],.034,.02),[s*.1,.085,.41],[s*.95,.25,.1],.28),k:.02}];
const TAN=[.3,.18,.09],BROWN=[.12,.07,.038],WHITE=[.62,.56,.47],NOSE=[.012,.01,.01];
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*22,y*22,z*22),m=noise(x*6+2,y*6,z*6+5);let t=smooth(.38,.62,m+.25*(y-.12)*4),col=TAN.map((c,i)=>mix(c,BROWN[i],t)),fur=.8,kind=0,comb=[x*1.5,-.35,-1];
  const pale=z>.42&&name==='head'?smooth(.44,.54,z+.35*(w-.5)*.2)*(1-.0):0,feet=name==='trunk'&&y<.075&&(z>.42||z<0&&z>-.16&&ax>.13)?smooth(.075,.05,y):0,bib=hill(x,.045)*smooth(.1,.2,z)*smooth(.17,.1,y);const grizzle=.35*smooth(.6,.8,noise(x*70,y*70,z*70));
  let wh=Math.max(pale*.92,feet,bib,grizzle);if(name==='head')wh=Math.max(wh,.7*hill(ax-.034,.02)*hill(y-.187,.012)*(z>.43?1:0),.75*hill(x,.012)*smooth(.42,.46,z));col=col.map((c,i)=>mix(c,WHITE[i],wh));
  if(name==='head'){fur=mix(.45,.1,smooth(.4,.52,z));comb=[x*6,-.2,-1];if(z>.52)comb=[x*8,-.5,-1];if(Math.hypot(ax*.9,(y-.134)*1.2,z-.6)<.021){col=NOSE;fur=0;kind=2}else if(z>.5&&Math.abs(y-(.1035+ax*.12))<.0022&&ax>.0){col=NOSE.map(c=>c*3);fur=0}const e=Math.min(...[-1,1].map(s=>V.len(V.sub(p,[s*.0405,.1605,.4735]))));if(e<.0165){col=NOSE.map(c=>c*2);fur=0;kind=2}}
  else if(name==='ear'){col=BROWN.map(c=>c*(.8+.6*w));fur=.62;comb=[0,-1,.1]}
  else{if(ax>.05&&y<.07&&(z>.3||z<0))fur=.25;if(z<-.44){fur=.85;comb=[.8,-.2,-.6]}if(z>.18&&y>.12)comb=[x*2,-.6,-.8];if(z>.57&&y<.05){fur=.12;for(const i of [-1,0,1])if(z>.606&&Math.abs(ax-.077-i*.02)<.005&&y<.024){col=BROWN;fur=0}}}
  return {color:col.map(c=>Math.sqrt(c*(.85+.3*w))),fur,kind,comb:V.norm(comb)}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms});
  add('trunk',p=>Math.max(skinOf(trunk,[],p=>.006*(noise(p[0]*20,p[1]*20,p[2]*20)-.5))(p),.004-p[1]),[-.26,-.03,-.72],[.32,.34,.66],.0165,trunk);add('head',skinOf(head,cuts),[-.12,.05,.2],[.12,.26,.65],.0082,head);
  for(const [s,b] of [[1,'L'],[-1,'R']])add('ear',skinOf(ear(s,b)),[Math.min(s*.02,s*.16),.02,.33],[Math.max(s*.02,s*.16),.23,.48],.0095,ear(s,b));
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.035,box:[[-.5,-.1,-.9],[.5,.5,.9]]}}
