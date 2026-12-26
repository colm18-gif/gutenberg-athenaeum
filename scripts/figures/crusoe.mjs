// Robinson Crusoe as he sketches himself in his own book (texts/pg521.txt, "Be pleased to take a sketch of my figure"): a great
// high shapeless cap of goat's skin with a flap hanging down behind; a short jacket of the same, its skirts to the middle of the
// thighs; open-kneed breeches whose hair hangs to the middle of his legs; a kind of buskins; a broad belt with a little saw and a
// hatchet; another over his shoulder with two pouches under the left arm; his basket at his back, his gun on his shoulder, and the
// umbrella; the beard cut pretty short, and the moustachios "of a length and shape monstrous enough". Faces +z, his left to +x, metres.
import {limb,egg,squash,skinOf,mesh,trim,noise,mix,smooth,hill,clamp,V,rigid,sheet,tube,plate} from './sculpt.mjs';
import {JOINTS,PARENT,face,faceCuts} from './librarian.mjs';
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R')),PI=Math.PI,cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// ---- his clothes ----
const legs=[{bone:'hips',f:egg([0,.9,-.01],[.17,.14,.135])},...both((s,b)=>[{bone:'leg'+b,f:limb([s*.085,.88,0],[s*.108,.5,.008],.105,.108),k:.03,soft:.05}])];
const shins=both((s,b)=>[{bone:'shin'+b,f:limb([s*.103,.52,.0],[s*.105,.3,-.012],.056,.06)},{bone:'shin'+b,f:limb([s*.105,.3,-.012],[s*.105,.09,-.012],.064,.052),k:.02},{bone:'foot'+b,f:egg([s*.112,.04,.065],[.05,.042,.125]),k:.03},{bone:'foot'+b,f:egg([s*.106,.04,-.035],[.042,.045,.05]),k:.03}]);
const coat=[{bone:'hips',f:egg([0,.95,-.012],[.186,.15,.15])},{bone:'chest',f:egg([0,1.13,-.002],[.165,.17,.128]),k:.12},{bone:'chest',f:egg([0,1.29,-.008],[.185,.15,.132]),k:.1},{bone:'chest',f:limb([-.15,1.385,-.02],[.15,1.385,-.02],.07,.07),k:.07},{bone:'chest',f:limb([0,1.4,-.03],[0,1.455,-.02],.088,.07),k:.05},
  {bone:'hips',f:p=>{const y=p[1],r=.178+.062*smooth(.98,.64,y),x=p[0]/r,z=(p[2]+.008)/(r*.86);return Math.max((Math.hypot(x,z)-1)*r*.86,y-1.05,.64+.02*Math.sin(Math.atan2(p[0],p[2])*5)-y)},k:.05}];
const HL=[.262,1.265,.3],HR=[-.178,1.12,.285];
const sleeves=[{bone:'chest',f:limb([.18,1.375,-.02],[.292,1.15,.045],.078,.066),k:.05},{bone:'chest',f:limb([.292,1.15,.045],[.268,1.235,.235],.066,.055),k:.045},{bone:'chest',f:limb([-.18,1.375,-.02],[-.262,1.11,.02],.078,.066),k:.05},{bone:'chest',f:limb([-.262,1.11,.02],[-.19,1.105,.225],.066,.055),k:.045}];
const BELT=y=>hill(y-1.0,.028),strapN=V.norm([.74,.67,0]),STRAP=p=>V.dot(V.sub(p,[.02,1.2,0]),strapN);// from the right shoulder to under the left arm
const onStrap=p=>smooth(.03,.024,Math.abs(STRAP(p)))*(p[1]>1.03&&p[1]<1.47&&Math.abs(p[0])<.185?1:0),onBelt=p=>smooth(.036,.03,Math.abs(p[1]-1.0))*(Math.hypot(p[0]/.24,p[2]/.22)<1?1:0),opens=p=>hill(p[0]-.004*Math.sin(p[1]*40),.006)*(p[2]>.04?1:0);
const coatRelief=p=>{const [x,y,z]=p,b=onBelt(p),s=onStrap(p);return -.02*BELT(y)*(Math.abs(x)<.2?1:0)+.011*Math.max(b,s)-.01*opens(p)*(1-b)*(1-s)+.012*(noise(x*11,y*8,z*11)-.5)*(1-b)};
// ---- his hands, closed on the umbrella and the gun ----
function fist(c,axis,palm,r,side){const a=V.norm(axis),b=V.norm(V.sub(palm,V.mul(a,V.dot(palm,a)))),d=V.mul(cross(a,b),side),at=(k,ang,R)=>V.add(c,V.add(V.mul(a,k),V.add(V.mul(b,Math.cos(ang)*R),V.mul(d,Math.sin(ang)*R)))),f=[{bone:'chest',f:squash(limb(at(-.024,0,r+.017),at(.026,0,r+.017),.03,.034),at(0,0,r+.017),b,.62)}];
  for(let j=0;j<4;j++){const k=(j-1.5)*.0205,R=r+.0085,w=[.0098,.0104,.01,.0088][j];f.push({bone:'chest',f:limb(at(k,.55,R+.008),at(k,1.55,R+.004),w*1.12,w),k:.007},{bone:'chest',f:limb(at(k,1.55,R+.004),at(k,2.6,R),w,w*.92),k:.003},{bone:'chest',f:limb(at(k,2.6,R),at(k,3.5,R),w*.92,w*.8),k:.003})}
  f.push({bone:'chest',f:limb(at(.034,-.3,r+.018),at(.05,-1.3,r+.012),.0135,.0115),k:.012},{bone:'chest',f:limb(at(.05,-1.3,r+.012),at(.038,-2.3,r+.009),.0112,.0092),k:.004});return f}
const APEX=[.09,2.4,.02],SHAFT=V.norm(V.sub(APEX,HL)),GUN=V.norm([.0,.79,-.61]);
const handL=[...fist(HL,SHAFT,[.25,-.3,-1],.0125,-1),{bone:'chest',f:limb([.267,1.24,.24],V.add(HL,[.004,-.008,-.03]),.028,.026),k:.02}],handR=[...fist(HR,GUN,[-.45,-.5,-.6],.017,1),{bone:'chest',f:limb([-.19,1.106,.23],V.add(HR,[-.012,-.012,-.022]),.028,.026),k:.02}];
// ---- his head: weathered and lean; the hair and beard are his own, the cap is the goat's ----
const look=[...face,{bone:'head',f:limb([0,1.612,.098],[0,1.578,.116],.0082,.0118),k:.012},...both(s=>[{bone:'head',f:limb([s*.012,1.6265,.0925],[s*.05,1.6245,.07],.0085,.007),k:.012},{bone:'head',f:egg([s*.044,1.583,.063],[.019,.014,.018]),k:.02}])],lookCuts=[...faceCuts,...both(s=>[{f:egg([s*.062,1.552,.066],[.012,.022,.02]),k:.03}])];
const beard=[{bone:'head',f:limb([-.02,1.516,.074],[.02,1.516,.074],.026,.026)},...both(s=>[{bone:'head',f:limb([s*.022,1.518,.07],[s*.056,1.553,.022],.026,.02),k:.02},{bone:'head',f:limb([s*.056,1.553,.022],[s*.0715,1.625,.012],.02,.013),k:.02}])],beardCut=[{f:egg([0,1.546,.108],[.021,.0095,.03]),k:.006}];
const tache=both(s=>[{bone:'head',f:limb([s*.004,1.5575,.113],[s*.036,1.549,.106],.0105,.0125)},{bone:'head',f:limb([s*.036,1.549,.106],[s*.08,1.522,.08],.0125,.0105),k:.008},{bone:'head',f:limb([s*.08,1.522,.08],[s*.122,1.523,.056],.0105,.0065),k:.008},{bone:'head',f:limb([s*.122,1.523,.056],[s*.142,1.546,.044],.0065,.0025),k:.006}]).map((o,i)=>i%4?o:{...o,k:.004});
const locks=[{bone:'head',f:egg([0,1.62,-.045],[.083,.085,.07])},{bone:'neck',f:egg([0,1.515,-.062],[.078,.07,.045]),k:.04},...both(s=>[{bone:'head',f:limb([s*.072,1.655,.012],[s*.078,1.56,-.02],.017,.019),k:.02}])];
const cap=[{bone:'head',f:egg([0,1.692,-.012],[.104,.05,.122])},{bone:'head',f:limb([0,1.71,-.014],[-.012,1.8,-.03],.103,.092),k:.03},{bone:'head',f:limb([-.012,1.8,-.03],[-.05,1.875,-.075],.09,.062),k:.05},{bone:'head',f:limb([-.05,1.875,-.075],[-.1,1.86,-.12],.06,.034),k:.03},{bone:'head',f:squash(limb([0,1.68,-.115],[0,1.5,-.15],.1,.115),[0,1.59,-.132],[0,.18,1],.2),k:.04}];
const capRelief=p=>.03*(noise(p[0]*12+4,p[1]*11,p[2]*12)-.5)+.007*Math.sin(p[1]*62-p[0]*50)*smooth(1.74,1.83,p[1]);
// ---- the umbrella: skins stretched over eight ribs, "the hair outwards", tied off unevenly at the edge ----
const [UX,UZ]=(()=>{const x=V.norm(cross(SHAFT,[0,0,1]));return [x,V.norm(cross(x,SHAFT))]})(),canopy=(r,th,lift=0)=>{const k=8*th/(2*PI),w=Math.abs(k-Math.round(k))*2,edge=.66*(1-.075*Math.sin(w*PI/2)**1.5)+.012*Math.sin(th*23)+.008*Math.sin(th*41),R=r*edge,h=-.02-.31*r**1.75-.03*r*r*w**1.3+lift;return V.add(V.add(APEX,V.mul(SHAFT,h)),V.add(V.mul(UX,Math.cos(th)*R),V.mul(UZ,Math.sin(th)*R)))};
const HIDE=[.26,.155,.08],DARK=[.105,.062,.034],CREAM=[.5,.4,.27],RUST=[.3,.15,.065],SKIN=[.5,.27,.175],RED=[.46,.17,.115],BEARD=[.17,.095,.05],GREY=[.4,.36,.3],IRON=[.16,.155,.15],WOOD=[.13,.065,.034],THONG=[.21,.12,.065],WICKER=[.34,.22,.1];
const patch=(x,y,z,s=5)=>{const a=noise(x*s+3,y*s*.8,z*s+7);return a>.6?mix3(HIDE,CREAM,smooth(.6,.7,a)):mix3(HIDE,DARK,smooth(.42,.3,a))},mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),g=noise(x*40,y*40,z*40);let col,fur=0,comb=[0,-1,0],kind=0;
  if(name==='coat'){const b=Math.max(onBelt(p),onStrap(p));col=patch(x,y,z);fur=.62*(1-b)*(1-.7*opens(p));if(b>.3){col=THONG;if(onBelt(p)>.3&&Math.min(Math.abs(ax-.022),9)<.006&&z>0)col=DARK}else if(opens(p)>.5)col=DARK;
    if(y>1.05&&ax>.13&&z>.02)comb=[0,-.3,1];const cuff=z>.2&&ax>.12?smooth(.2,.23,z):0;col=mix3(col,CREAM,cuff*.6)}
  else if(name==='breeches'){col=mix3(patch(x,y,z,6),RUST,.5).map(c=>c*(.6+.55*smooth(.4,.75,y)));fur=y<.62?1:.7}
  else if(name==='buskin'){if(y>.375){col=SKIN.map(c=>c*.8)}else{col=mix3(HIDE,DARK,.35+.3*g);fur=.3;const lace=ax>.105&&Math.abs(z+.012)<.03&&y>.1;if(lace&&Math.abs(((y*26+Math.sign(z+.012)*(z+.012)*20)%1+1)%1-.5)<.14){col=CREAM.map(c=>c*.8);fur=0}if(y<.02){col=DARK;fur=0}}}
  else if(name==='cap'){col=mix3(patch(x,y+3,z,7),HIDE,.4);fur=.75;if(y>1.72)comb=[x*4,-1,z*4]}
  else if(name==='canopy'){const q=V.sub(p,APEX),a=Math.atan2(V.dot(q,UZ),V.dot(q,UX)),k=((Math.round(8*a/(2*PI)-.5)%8)+8)%8,tint=[HIDE,CREAM,RUST,HIDE,DARK,HIDE,CREAM,RUST][k],w=Math.abs(8*a/(2*PI)-Math.round(8*a/(2*PI))),seam=smooth(.05,.02,w);col=mix3(mix3(tint,patch(x*1.3,y,z*1.3,4),.45),DARK,seam*.6);fur=.62*(1-.8*seam);comb=V.sub(q,V.mul(SHAFT,V.dot(q,SHAFT)+.12))}
  else if(name==='under'){const a=Math.atan2(V.dot(V.sub(p,APEX),UZ),V.dot(V.sub(p,APEX),UX));col=mix3([.36,.25,.15],[.24,.15,.085],noise(x*9,y*9,z*9)).map(c=>c*(1-.35*smooth(.06,.0,Math.abs(8*a/(2*PI)-Math.round(8*a/(2*PI))))))}
  else if(name==='wood'){col=WOOD.map(c=>c*(.8+.5*noise(x*90,y*14,z*14)))}
  else if(name==='stick'){col=[.3,.2,.11].map(c=>c*(.75+.4*g))}
  else if(name==='iron'){col=mix3(IRON,[.2,.09,.04],smooth(.55,.8,g)*.6)}
  else if(name==='wicker'){const a=Math.atan2(x,z+.27),row=Math.floor((y-1)*60),weave=Math.sin(a*30+row*PI);col=WICKER.map(c=>c*(.55+.45*smooth(-.6,.6,weave)))}
  else if(name==='pouch'){col=mix3(HIDE,CREAM,.25);fur=.35}
  else if(name==='beard'||name==='tache'||name==='locks'){const s=noise(x*160,y*30,z*110);col=mix3(BEARD,GREY,(name==='beard'?.42:.2)*smooth(.35,.75,s)+(name==='beard'&&ax<.02?.2:0));fur=name==='beard'?.34:name==='tache'?.13:.42;
    if(name==='tache')comb=ax>.11?[Math.sign(x),.8,-.5]:[Math.sign(x),ax>.036?-.55:-.25,-.4];else if(name==='beard')comb=[x*3,-1,.25]}
  else{kind=2;const red=name==='hand'?.3*g:.5*hill(Math.hypot(ax-.044,y-1.58,(z-.065)*.6),.02)+.8*hill(Math.hypot(x,y-1.575,z-.12),.016)+.35*smooth(1.645,1.66,y)+.5*smooth(.066,.078,ax);col=mix3(SKIN,RED,clamp(red)).map(c=>c*(.9+.2*g));
    if(name==='head'){for(const s of [1]){const soc=hill(Math.hypot(ax-.03,(y-1.6)*1.3),.019)*(z>.05?1:0);col=col.map((c,i)=>c*(1-[.3,.42,.42][i]*soc));const lash=hill(y-(1.6105-((ax-.031)/.017)**2*.005),.0018)*smooth(.0195,.016,Math.abs(ax-.031))*(z>.06?1:0);col=col.map(c=>c*(1-.6*lash));
        const crow=.3*Math.max(0,Math.sin((y-1.6)*800+ax*120))*hill(ax-.06,.01)*hill(y-1.6,.016);col=col.map(c=>c*(1-crow))}
      for(const b of [1.644,1.653,1.662])col=col.map(c=>c*(1-.24*hill(y-b-ax*ax*2,.0014)*(z>.05?1:0)*smooth(.045,.03,ax)));
      const brow=smooth(.0085,.005,Math.abs(y-(1.629-.004*smooth(.03,.055,ax))))*smooth(.009,.014,ax)*smooth(.06,.053,ax)*(z>.05?1:0);if(brow>.25){col=mix3(col,mix3(BEARD,GREY,.3),brow);fur=.13*brow;comb=[Math.sign(x),-.25,0]}
      if(y>1.527&&y<1.552&&ax<.022&&z>.08)col=mix3(col,[.36,.13,.1],hill(y-1.5365,.006)*.8);if(hill(Math.hypot(ax-.0065,y-1.5605),.0036)>.4&&z>.1)col=col.map(c=>c*.45)}}
  return {color:col.map(c=>Math.sqrt(clamp(c))),kind,fur,comb:V.norm(comb)}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms,keep)=>{let m=mesh(f,lo,hi,h*q);if(keep)m=trim(m,keep);parts.push({...m,name,forms})},put=(name,m,bone='chest')=>parts.push(rigid(m,name,bone));
  const br=skinOf(legs,[],p=>.012*(noise(p[0]*13,p[1]*9,p[2]*13)-.5));add('breeches',p=>Math.max(br(p),p[1]-.86,.43+.015*Math.sin(Math.atan2(Math.abs(p[0])-.108,p[2])*3)-p[1]),[-.28,.36,-.2],[.28,.92,.2],.021,legs,p=>p[1]<.84);
  add('buskin',skinOf(shins,[],p=>p[1]<.375&&p[1]>.07?.009+.004*(noise(p[0]*30,p[1]*22,p[2]*30)-.5):0),[-.24,-.04,-.14],[.24,.62,.24],.019,shins,p=>p[1]<.5);
  add('coat',skinOf([...coat,...sleeves],[],coatRelief),[-.38,.56,-.24],[.42,1.56,.32],.0215,[...coat,...sleeves]);
  add('head',skinOf(look,lookCuts),[-.1,1.41,-.115],[.1,1.75,.14],.006,look,p=>p[1]>1.43&&p[1]<1.7&&!(p[2]<-.03&&p[1]>1.5)&&!(p[1]<1.505&&p[2]>.05));
  add('beard',skinOf(beard,beardCut),[-.12,1.46,-.03],[.12,1.67,.13],.0085,beard);add('tache',skinOf(tache),[-.17,1.49,.02],[.17,1.59,.14],.0052,tache);
  add('locks',skinOf(locks),[-.13,1.41,-.14],[.13,1.73,.06],.0135,locks,p=>p[1]<1.7);add('cap',skinOf(cap,[],capRelief),[-.17,1.4,-.22],[.17,2.03,.15],.0165,cap,p=>!(p[1]<1.69&&p[1]>1.6&&Math.hypot(p[0],p[2])<.08));
  add('hand',skinOf(handL),[.16,1.17,.2],[.36,1.36,.4],.0072,handL);add('hand',skinOf(handR),[-.28,1.02,.2],[-.08,1.22,.4],.0072,handR);
  // The umbrella.
  put('canopy',sheet((u,v)=>canopy(.012+.988*v,u*2*PI),64,9));put('under',sheet((u,v)=>canopy(.012+.988*v,-u*2*PI,-.012),48,5));
  put('stick',tube([V.add(HL,V.mul(SHAFT,-.2)),HL,V.add(APEX,V.mul(SHAFT,.07))],.0125,6,7));
  for(let i=0;i<8;i++){const th=i*PI/4;put('stick',tube([.05,.35,.7,1.0].map(r=>canopy(r,th,-.019)),.0062,6,4));const a=canopy(.55,th,-.02);put('stick',tube([a,V.add(APEX,V.mul(SHAFT,-.42))],.0048,2,4))}
  // The gun: stock, lock and barrel, the butt below his hand and the muzzle over his shoulder.
  const G=(a,b=0,c=0)=>V.add(V.add(HR,V.mul(GUN,a)),V.add([c,0,0],V.mul(V.norm(cross([1,0,0],GUN)),b)));
  put('wood',tube([G(-.23,-.055),G(-.225,-.055),G(-.12,-.03),G(-.02,0),G(.12,.004),G(.5,.006),G(.82,.006)],v=>v<.02?.004:v<.3?mix(.036,.0165,smooth(.1,.45,v)):.0145,20,8));put('iron',tube([G(.1,.02),G(1.12,.02)],.0088,2,8));put('iron',tube([G(1.12,.02),G(1.121,.02)],v=>.0088*(1-v),1,8));
  put('iron',plate(G(.06,.01,-.017),GUN,V.norm(cross([1,0,0],GUN)),[[-.05,-.012],[.05,-.012],[.05,.012],[-.05,.012]],.006));put('iron',tube([G(.03,.018,-.022),G(.022,.05,-.022),G(.045,.06,-.022)],.0045,6,5));put('iron',tube([G(-.03,-.012),G(-.01,-.04),G(.03,-.038),G(.045,-.012)],.0028,8,5));
  // The saw at his left side and the hatchet at his right, in their frogs.
  const sx=[.217,.93,.05],teeth=[];for(let i=0;i<=14;i++)teeth.push([-.30+i*.02,i%2?-.038:-.03]);put('iron',plate(sx,[-.12,1,-.12],[0,.1,1],[...teeth,[-.02,.03],[-.3,.012]],.0025),'hips');put('wood',tube([[.219,.905,.03],[.216,.965,.02],[.215,1.0,.06],[.216,.96,.095],[.219,.905,.08]],.0115,12,6),'hips');
  put('stick',tube([[-.214,1.03,.05],[-.226,.86,.06],[-.25,.68,.085]],.0115,6,6),'hips');put('iron',plate([-.216,1.0,.055],[0,0,1],[0,1,0],[[-.03,-.02],[.02,-.022],[.085,-.055],[.095,-.0],[.085,.045],[.02,.022],[-.03,.02]],.012),'hips');
  for(const [x,y,z] of [[.215,1.07,-.05],[.2,1.055,-.115]]){const f=[{bone:'chest',f:egg([x,y,z],[.034,.05,.034])},{bone:'chest',f:limb([x,y+.04,z],[x*.93,y+.09,z],.02,.012),k:.02}];add('pouch',skinOf(f),[x-.06,y-.08,z-.06],[x+.06,y+.13,z+.06],.015,f)}
  // The basket at his back: "a great basket", woven and open at the top.
  const B=(r,y)=>a=>[Math.sin(a)*r,y,-.265+Math.cos(a)*r*.68],wall=v=>[.115+.045*v,1.05+.33*v];put('wicker',sheet((u,v)=>{const [r,y]=wall(v);return B(r+.004*Math.sin(u*PI*2*22+Math.floor(v*18)*PI),y)(u*2*PI)},40,16));put('wicker',sheet((u,v)=>{const [r,y]=wall(v);return B(r-.012,y)(-u*2*PI)},18,3));put('stick',tube(Array.from({length:17},(_,i)=>B(.158,1.383)(i/16*2*PI)),.011,32,6));put('wicker',sheet((u,v)=>B(.115*v,1.05)(-u*2*PI),16,2));
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.03,box:[[-.9,-.1,-.9],[.9,2.7,.9]]}}
