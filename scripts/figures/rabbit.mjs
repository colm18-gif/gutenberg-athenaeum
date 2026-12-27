// The White Rabbit who crosses the Grand Hall at midnight, and whom Clio now and then chases: a real white rabbit with pink eyes, as
// Alice first sees him, running on his four feet; and, as she notices a moment later, with a waistcoat-pocket and a watch to take out of
// it. Faces +z, in metres, standing. Colours are told apart by `kind`: 0 the coat, 2 skin, 9 the waistcoat's cloth, 10 its brass and horn.
import {limb,egg,squash,turned,skinOf,mesh,noise,mix,smooth,hill,V,rigid,tube,trim} from './sculpt.mjs';
export const JOINTS={body:[0,.165,-.01],loin:[0,.18,-.05],tail:[0,.185,-.215],chest:[0,.175,.02],neck:[0,.205,.125],head:[0,.262,.165],earL:[.021,.31,.15],earR:[-.021,.31,.15],tipL:[.034,.385,.123],tipR:[-.034,.385,.123],
  armL:[.046,.15,.1],armR:[-.046,.15,.1],foreL:[.05,.088,.07],foreR:[-.05,.088,.07],pawL:[.046,.026,.1],pawR:[-.046,.026,.1],
  thighL:[.055,.17,-.125],thighR:[-.055,.17,-.125],shinL:[.077,.088,-.055],shinR:[-.077,.088,-.055],footL:[.072,.03,-.165],footR:[-.072,.03,-.165],watch:[.083,.165,.045]};
export const PARENT={body:null,loin:'body',tail:'loin',chest:'body',neck:'chest',head:'neck',earL:'head',earR:'head',tipL:'earL',tipR:'earR',armL:'chest',armR:'chest',foreL:'armL',foreR:'armR',pawL:'foreL',pawR:'foreR',thighL:'loin',thighR:'loin',shinL:'thighL',shinR:'thighR',footL:'shinL',footR:'shinR',watch:'chest'};
export const EYE=s=>[s*.0365,.2835,.2065];
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R')),B=(bone,f,k)=>({bone,f,k});
const torso=[B('loin',egg([0,.168,-.125],[.076,.092,.108])),B('body',egg([0,.165,-.03],[.071,.079,.115]),.06),B('chest',egg([0,.158,.065],[.063,.07,.085]),.06)];
const trunk=[...torso,B('neck',limb([0,.178,.1],[0,.245,.165],.053,.041),.05),B('chest',egg([0,.143,.125],[.036,.044,.034]),.04),
  ...both((s,b)=>[B('thigh'+b,turned(egg([s*.056,.135,-.115],[.035,.073,.066]),[s*.056,.135,-.115],'x',.35),.03),B('chest',egg([s*.043,.15,.085],[.029,.046,.041]),.03)])];
const legs=both((s,b)=>[B('arm'+b,limb([s*.046,.145,.095],[s*.05,.088,.07],.028,.0185),.02),B('fore'+b,limb([s*.05,.088,.07],[s*.046,.03,.1],.0175,.0125),.012),B('paw'+b,limb([s*.046,.018,.1],[s*.046,.0145,.13],.0145,.0135),.01),...[-1,0,1].map(i=>B('paw'+b,egg([s*.046+i*.0075,.0125,.1415],[.0062,.0095,.0115]),.004)),
  B('thigh'+b,limb([s*.066,.13,-.115],[s*.077,.085,-.06],.05,.031),.03),B('shin'+b,limb([s*.077,.085,-.06],[s*.072,.035,-.165],.028,.0145),.018),B('foot'+b,limb([s*.072,.02,-.168],[s*.072,.015,-.045],.0165,.0155),.012),...[-1,0,1].map(i=>B('foot'+b,egg([s*.072+i*.0085,.013,-.03],[.0072,.0105,.014]),.005))]);
const head=[B('neck',limb([0,.215,.13],[0,.25,.165],.045,.04)),B('head',egg([0,.27,.183],[.041,.044,.05]),.035),B('head',limb([0,.262,.206],[0,.2475,.246],.036,.022),.03),B('head',egg([0,.254,.2575],[.0125,.011,.011]),.012),...both(s=>[B('head',egg([s*.0135,.2425,.248],[.0145,.0125,.0155]),.01),B('head',egg([s*.024,.253,.2],[.021,.026,.032]),.02),B('head',egg([s*.029,.2955,.205],[.012,.008,.019]),.014)]),B('head',egg([0,.227,.23],[.0135,.01,.018]),.014)];
const cuts=[...both(s=>[{f:egg([s*.0405,.2835,.2075],[.0095,.0098,.0118]),k:.004},{f:limb([s*.0035,.2545,.272],[s*.0085,.2585,.2655],.0014,.0012),k:.0015}]),{f:limb([0,.2495,.27],[0,.2395,.263],.0013,.0013),k:.002}];
// Ears: long, back a little, rolled at the root and open to the front and side.
const ear=(s,b)=>{const root=[s*.02,.302,.155],mid=[s*.033,.385,.123],tip=[s*.043,.462,.098],face=V.norm([s*.55,.3,.8]),c=V.mul(V.add(root,tip),.5);return {forms:[B('ear'+b,squash(limb(root,mid,.0165,.0255),c,face,.4)),B('tip'+b,squash(limb(mid,tip,.0255,.0095),c,face,.4),.02)],cut:[{f:squash(limb(V.add(mid,V.add(V.mul(face,.0105),[0,-.052,.02])),V.add(tip,V.add(V.mul(face,.0105),[0,-.018,.005])),.0125,.006),V.add(c,V.mul(face,.0105)),face,.55),k:.006}],face}};
// The waistcoat: his own shape let out a little, from the root of the neck to the waist, open over the breast. His legs come through it.
const coatForms=[...torso,B('chest',egg([0,.143,.125],[.036,.044,.034]),.04),...both(s=>[B('chest',egg([s*.043,.15,.085],[.029,.046,.041]),.03)])];
const body=skinOf(coatForms),hem=p=>-.062-.02*hill(p[0],.03)*(p[1]<.12?1:0),collar=p=>.121+(p[1]-.17)*-.34;
const cloth=p=>{const d=body(p)-.0085;return Math.max(d,-(body(p)+.004),hem(p)-p[2],p[2]-collar(p),(p[2]>.03&&p[1]<.15?(.02*smooth(.075,.13,p[2])-Math.abs(p[0])):-1))};
const WHITE=[.93,.91,.86],CREAM=[.76,.71,.62],PINK=[.52,.29,.25],DEEP=[.27,.1,.085],WOOL=[.17,.045,.032],BRASS=[.36,.22,.07];
const painted=dressed=>function(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*60,y*60,z*60),m=(a,c,t)=>a.map((q,i)=>mix(q,c[i],t));let col=m(WHITE,CREAM,.35*noise(x*14+3,y*14,z*14)+.35*smooth(.1,-.6,n[1])),fur=.62,kind=0,comb=[x*1.2,-.3,-1];
  if(name==='coat')return {color:WOOL.map(c=>Math.sqrt(c*(.85+.3*w)*(1-.45*smooth(-.052,-.062,z)))),fur:0,kind:9,comb:[0,0,-1]};
  if(name==='brass')return {color:BRASS.map(c=>Math.sqrt(c*(.8+.4*w))),fur:0,kind:10,comb:[0,0,1]};
  if(name==='tail'){fur=1;comb=[x*6,.5,-1]}
  else if(name==='ear'){const s=Math.sign(x),f=ear(s,'').face,inside=smooth(.35,.7,V.dot(n,f))*smooth(.312,.375,y);col=m(col,PINK,inside*.85);col=m(col,DEEP,inside*.35*smooth(.42,.33,y));fur=mix(.16,.03,inside);kind=inside>.55?2:0;if(kind)fur=0;comb=[0,1,-.3]}
  else if(name==='legs'){fur=y>.08?.4:y>.03?.2:.13;comb=[0,-1,.15];if(y<.03)comb=[0,-.2,1]}
  else if(name==='head'){fur=mix(.5,.07,smooth(.18,.235,z));comb=[x*7,y>.27?.15:-.25,-1];
    const e=V.len(V.sub([ax,y,z],[.0385,.2835,.2065]));if(e<.0135){col=m(PINK,DEEP,.35);fur=0;kind=2}else col=m(col,PINK,.4*smooth(.02,.0135,e));
    const nose=Math.hypot(ax*.85,(y-.2545)*1.1,(z-.2665)*.9);if(nose<.0085){col=PINK;fur=0;kind=2}else if(z>.245&&ax<.0016+.0&&y<.25){col=DEEP;fur=0;kind=2}else if(z>.236&&Math.abs(y-(.2375+ax*.22))<.0016&&ax<.02){col=m(DEEP,PINK,.4);fur=0;kind=2}}
  else{if(z>.07)fur=.72;const under=smooth(.004,.022,z-collar(p));if(dressed&&z>-.06)fur*=under}// flat under the waistcoat, and left smooth and white before it: his collar
  return {color:col.map(c=>Math.sqrt(c*(.88+.22*w))),fur,kind,comb:V.norm(comb)}}
export default (q=1)=>shape(q);
// `coat`, if given, paints him some other rabbit, with no clothes on (realrabbit.mjs).
export function shape(q=1,coat=null){const plain=painted(!coat),paint=coat?(p,n,name)=>coat(p,n,name,plain):plain,done=parts=>({parts,joints:JOINTS,parent:PARENT,paint,soft:.02,box:[[-.2,-.05,-.35],[.2,.55,.35]]});const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms});
  add('trunk',skinOf(trunk,[],p=>.0035*(noise(p[0]*30,p[1]*30,p[2]*30)-.5)),[-.13,.03,-.26],[.13,.31,.23],.0105,trunk);
  add('legs',p=>Math.max(skinOf(legs)(p),.0015-p[1]),[-.14,-.01,-.21],[.14,.21,.17],.0076,legs);
  add('head',skinOf(head,cuts),[-.06,.16,.08],[.06,.33,.285],.005,head);
  for(const [s,b] of [[1,'L'],[-1,'R']]){const e=ear(s,b);add('ear',skinOf(e.forms,e.cut),[Math.min(0,s*.085),.27,.05],[Math.max(0,s*.085),.49,.2],.0058,e.forms)}
  const tail=[B('tail',egg([0,.2,-.238],[.028,.033,.027])),B('tail',egg([0,.224,-.236],[.018,.021,.017]),.02)];add('tail',skinOf(tail),[-.05,.14,-.29],[.05,.27,-.18],.0085,tail);
  if(coat)return done(parts);
  add('coat',cloth,[-.12,.05,-.1],[.12,.26,.18],.0074,coatForms);const c=parts.at(-1);Object.assign(c,trim(c,p=>body(p)>.001));
  // The watch-chain: from a button on the breast to the pocket, and out of the pocket to the watch, which hangs at his side and flies out as he runs.
  const out=p=>{let a=[...p];for(let i=0;i<12;i++){const d=body(a)-.0115;if(Math.abs(d)<1e-4)break;a[0]+=-d*.9*Math.sign(p[0]||1)}return a};
  const links=(path,bone)=>parts.push(rigid(tube(path,v=>.0017*(1+.5*Math.sin(v*95)),30,4),'brass',bone));
  links([out([.05,.125,.105]),out([.07,.118,.085]),out([.08,.135,.06]),out([.08,.165,.045])],'chest');links([[.084,.165,.045],[.09,.145,.044],[.092,.122,.045]],'watch');
  for(let i=0;i<4;i++){const c=out([.05,.118-.004*i,.09-.04*i]);parts.push({...mesh(egg(c,[.0045,.0045,.0045]),V.sub(c,[.006,.006,.006]),V.add(c,[.006,.006,.006]),.0022),name:'brass',forms:[{bone:'chest',f:()=>0}]})}
  const w=[.0935,.102,.045];parts.push({...mesh(egg(w,[.0065,.0205,.0205]),V.sub(w,[.01,.024,.024]),V.add(w,[.01,.024,.024]),.0024),name:'brass',forms:[{bone:'watch',f:()=>0}]});
  return done(parts)}
