// A violin and its bow (27 December 2026, the owner's wish: Holmes's Stradivarius was two flat balls and a stick).
// Made in real metres to a violin's own measurements, lying on its back: the length is along z with the scroll at +z, y = 0 is the
// edge of the belly, and FLOOR below it is where the back rests. The belly's grain, purfling, varnish and f-holes are one drawing.
//
// createViolin(options) returns { violin, bow, rest }: two groups, and how far to lift the violin to lay it on a table. No light.
(function(){
  'use strict';
  const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  // One side of the outline from the bottom to the neck, [half width, distance up]: lower bout, corner, waist, corner, upper bout.
  const CURVES=[[[0,0],[.052,0],[.104,.022],[.104,.072]],[[.104,.072],[.104,.1],[.089,.113],[.0945,.131]],[[.0945,.131],[.074,.135],[.056,.158],[.056,.185]],[[.056,.185],[.056,.211],[.063,.227],[.0795,.232]],[[.0795,.232],[.075,.246],[.084,.262],[.084,.286]],[[.084,.286],[.084,.331],[.048,.355],[0,.3555]]];
  const LENGTH=.3555,PER=9,EDGE=[];
  for(const [i,c] of CURVES.entries())for(let k=i?1:0;k<=PER;k++){const t=k/PER,s=1-t,w=[s*s*s,3*s*s*t,3*s*t*t,t*t*t];EDGE.push([0,1].map(a=>c.reduce((q,p,j)=>q+p[a]*w[j],0)))}
  const FLOOR=-.047,RIB=.031;
  const arch=(a,z)=>{const e=Math.abs(a),ends=smooth(.002,.075,z)*smooth(LENGTH-.002,LENGTH-.075,z);return .0155*ends*smooth(0,.72,1-e)-.0014*Math.exp(-Math.pow((1-e-.1)/.06,2))+.0006};

  // The belly, drawn from above: x across, the scroll's end at the top of the sheet.
  function belly(c,w,h){
    let n=17;const r=()=>(n=n*16807%2147483647)/2147483647,X=x=>w/2+x/.22*w,Y=z=>h-(z+.004)/.364*h;
    const g=c.createRadialGradient(w/2,h*.55,w*.04,w/2,h*.55,h*.56);g.addColorStop(0,'#c08a45');g.addColorStop(.45,'#a3662c');g.addColorStop(.8,'#74391a');g.addColorStop(1,'#4d2210');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let x=0;x<w;){const gap=2.4+Math.abs(x-w/2)/w*7+r()*1.4;c.strokeStyle=`rgba(70,30,10,${.16+r()*.2})`;c.lineWidth=.8+r()*.8;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+r()*3-1.5,h*.3,x+r()*3-1.5,h*.7,x,h);c.stroke();x+=gap}
    // worn pale under the strings, darker where rosin and hands have been
    for(const [x,z,q,k] of [[0,.215,.055,'225,175,110,.22'],[-.05,.06,.05,'225,175,110,.16'],[0,.15,.04,'38,20,12,.3'],[.06,.3,.03,'38,20,12,.22']]){const e=c.createRadialGradient(X(x),Y(z),0,X(x),Y(z),q/.22*w);e.addColorStop(0,`rgba(${k})`);e.addColorStop(1,`rgba(${k.replace(/,[.\d]+$/,',0')})`);c.fillStyle=e;c.fillRect(0,0,w,h)}
    // the purfling: two dark lines and a pale one between, let in round the edge
    const round=d=>{c.beginPath();const side=EDGE.map(([x,z],i)=>{const p=EDGE[Math.max(0,i-1)],q=EDGE[Math.min(EDGE.length-1,i+1)],tx=q[0]-p[0],tz=q[1]-p[1],l=Math.hypot(tx,tz)||1;return [Math.max(0,x-tz/l*d),z+tx/l*d]});side.forEach(([x,z],i)=>i?c.lineTo(X(x),Y(z)):c.moveTo(X(x),Y(z)));for(const [x,z] of side.slice().reverse())c.lineTo(X(-x),Y(z));c.closePath();c.stroke()};
    c.lineJoin='round';for(const [lw,col] of [[w*.0125,'#1c0f08'],[w*.0045,'#c39a62']]){c.lineWidth=lw;c.strokeStyle=col;round(.0045)}
    // the two f-holes
    for(const s of [-1,1]){const P=(x,z)=>[X(s*x),Y(z)],dot=(x,z,q)=>{c.beginPath();c.arc(...P(x,z),q/.22*w,0,7);c.fill()};c.fillStyle='#120a06';dot(.0225,.197,.0036);dot(.0505,.1345,.0046);
      c.beginPath();c.moveTo(...P(.019,.198));c.bezierCurveTo(...P(.021,.2105),...P(.0345,.2115),...P(.0372,.196));c.bezierCurveTo(...P(.0385,.184),...P(.0425,.158),...P(.0555,.1335));c.bezierCurveTo(...P(.0535,.1245),...P(.0425,.1235),...P(.0402,.139));c.bezierCurveTo(...P(.0395,.153),...P(.0355,.178),...P(.031,.198));c.bezierCurveTo(...P(.0285,.2055),...P(.0225,.204),...P(.019,.198));c.fill();
      c.strokeStyle='#120a06';c.lineWidth=w*.007;c.beginPath();c.moveTo(...P(.031,.1665));c.lineTo(...P(.047,.1665));c.stroke()}
  }

  window.createViolin=function({THREE,own=v=>v,texture}){
    const sink=()=>({pos:[],nor:[],col:[],uv:[],index:[]}),E=.002;
    function skin(to,nu,nv,f,tint){const at=to.pos.length/3;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=f(Math.min(1,u+E),v),b=f(Math.max(0,u-E),v),c=f(u,Math.min(1,v+E)),d=f(u,Math.max(0,v-E)),s=a.map((q,k)=>q-b[k]),t=c.map((q,k)=>q-d[k]),m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...m);
        to.pos.push(...p);l>1e-12?to.nor.push(m[0]/l,m[1]/l,m[2]/l):to.nor.push(0,1,0);to.col.push(...(typeof tint==='function'?tint(u,v):tint));to.uv.push(p[0]/.22+.5,(p[2]+.004)/.364)}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;to.index.push(a,b,d,a,d,c)}}
    const at=t=>{const q=clamp(t)*(EDGE.length-1),i=Math.min(EDGE.length-2,Math.floor(q)),k=q-i;return [mix(EDGE[i][0],EDGE[i+1][0],k),mix(EDGE[i][1],EDGE[i+1][1],k)]},ROWS=EDGE.length-1;
    const VARNISH=[.085,.03,.012],PALE=[.15,.075,.032],EBONY=[.016,.014,.013],flame=(k,q)=>VARNISH.map(c=>c*(.75+.5*Math.pow(.5+.5*Math.sin(k*q),2)));
    const rod=(to,p,q,r0,r1,tint,n=8)=>{const d=q.map((v,i)=>v-p[i]),l=Math.hypot(...d),t=d.map(v=>v/l),ref=Math.abs(t[1])>.8?[1,0,0]:[0,1,0];let s=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]];const sl=Math.hypot(...s);s=s.map(v=>v/sl);const w=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];
      skin(to,n,1,(u,v)=>{const g=u*TAU,r=mix(r0,r1,v);return [0,1,2].map(i=>p[i]+d[i]*v-(s[i]*Math.cos(g)+w[i]*Math.sin(g))*r)},tint)};
    const top=sink(),wood=sink();

    // The body: belly, back, their edges and the ribs between, set in a little from both.
    skin(top,24,ROWS,(u,v)=>{const [x,z]=at(v),a=1-u*2;return [x*a,arch(a,z),z]},[1,1,1]);
    skin(wood,14,ROWS,(u,v)=>{const [x,z]=at(v),a=u*2-1;return [x*a,-RIB-.0035-arch(a,z)*.95+.0006,z]},(u,v)=>flame(v,60));
    for(const s of [-1,1])for(const [y0,y1,inset,bulge] of [[-.0038,.0006,0,.0011],[-RIB-.0035,-RIB+.0006,0,.0011],[-RIB,-.003,.965,0]])skin(wood,ROWS,3,(u,v)=>{const [x,z]=at(u),k=inset||1;return [s*(x*k+(x>.004?bulge*Math.sin(v*Math.PI):0)),mix(y0,y1,v),inset?mix(LENGTH/2,z,.985):z]},u=>inset?flame(u,150):VARNISH.map(c=>c*.8));

    // The neck, its heel, and the fingerboard over neck and body.
    const line=z=>mix(.0465,.0212,(z-.16)/.326)/* the strings, from the bridge to the nut */,board=z=>line(z)-mix(.0046,.001,(z-.212)/.274),wide=z=>mix(.021,.012,(z-.212)/.274),B0=.212,NUT=.486;
    skin(wood,10,14,(u,v)=>{const z=mix(B0,NUT,v),a=1-u*2;return [a*wide(z),board(z)-a*a*.0036,z]},EBONY);skin(wood,1,14,(u,v)=>{const z=mix(B0,NUT,v),a=u*2-1;return [a*wide(z),board(z)-.0088,z]},EBONY);
    for(const s of [-1,1])skin(wood,1,14,(u,v)=>{const z=mix(B0,NUT,v);return [s*wide(z),board(z)-.0036-u*.0052,z]},EBONY);skin(wood,10,1,(u,v)=>{const a=u*2-1;return [a*.021,board(B0)-a*a*.0036-v*(.0088-a*a*.0036),B0]},EBONY);
    skin(wood,12,16,(u,v)=>{const z=mix(.351,NUT+.004,v),g=u*Math.PI,heel=Math.pow(1-smooth(.351,.378,z),1.6),y=board(z)-.0086;return [Math.cos(g)*wide(z)*.98,y-Math.sin(g)*mix(.0135,y+RIB+.002,heel),z]},(u,v)=>PALE.map(c=>c*(.8+.3*v)));
    skin(wood,8,3,(u,v)=>{const a=1-u*2,g=v*Math.PI;return [a*.0121,line(NUT)-.0006-a*a*.003+Math.sin(g)*.0008-(v<.05||v>.95?.004:0),NUT+.0025-Math.cos(g)*.0025]},EBONY);
    // The pegbox, bending back, and the scroll wound on the end of it.
    const spine=t=>[NUT+.003+t*.066,mix(.0125,-.0125,Math.pow(t,1.35))];
    skin(wood,16,14,(u,v)=>{const [z,y]=spine(v),g=u*TAU,q=(a,e)=>Math.sign(a)*Math.pow(Math.abs(a),e);return [q(Math.cos(g),.45)*mix(.0118,.0072,v),y+q(Math.sin(g),.55)*mix(.0088,.0066,v),z]},(u,v)=>{const g=u*TAU;return Math.sin(g)>.62&&Math.abs(Math.cos(g))<.72&&v>.05&&v<.8?[.03,.013,.006]:VARNISH.map(c=>c*(.85+.3*Math.sin(v*9)))});
    const S=[.5665,-.0125];skin(wood,64,12,(u,v)=>{const g=u*TAU*2.05,R=.0148*Math.pow(1-u*.86,1.15),a=Math.PI*.98-g,h=v*TAU,th=mix(.0056,.0022,u),wd=mix(.0072,.0168,smooth(.25,1,u));return [Math.cos(h)*wd,S[1]+Math.sin(a)*(R+Math.sin(h)*th),S[0]+Math.cos(a)*(R+Math.sin(h)*th)]},u=>VARNISH.map(c=>c*(1.15-.3*u)));
    // Four pegs, two a side.
    [[.16,1],[.34,-1],[.52,1],[.7,-1]].forEach(([t,s])=>{const [z,y]=spine(t),Y=y+.001;rod(wood,[-s*.013,Y,z],[s*.02,Y,z],.0026,.0036,EBONY);rod(wood,[s*.02,Y,z],[s*.0225,Y,z],.0052,.0046,EBONY);
      skin(wood,12,8,(u,v)=>{const g=u*TAU,h=(v-.5)*Math.PI;return [s*(.0315+Math.sin(h)*.0095),Y+Math.sin(g)*Math.cos(h)*.0088,z+Math.cos(g)*Math.cos(h)*.0028]},EBONY)});

    // The tailpiece, the bridge, and the strings over it.
    const tail=z=>mix(.0115,.0335,smooth(.0,.12,z)),TW=z=>mix(.0085,.0215,Math.pow((z-.012)/.106,.7));
    skin(wood,10,12,(u,v)=>{const z=mix(.0121,.118,v),a=1-u*2;return [a*TW(z),tail(z)-a*a*.0045,z]},EBONY);skin(wood,10,12,(u,v)=>{const z=mix(.0121,.118,v),a=u*2-1;return [a*TW(z),tail(z)-.006-a*a*.0008,z]},EBONY);skin(wood,10,1,(u,v)=>{const a=1-u*2;return [a*.0215,mix(tail(.118)-a*a*.0045,tail(.118)-.006,v),.118]},EBONY);rod(wood,[0,.0085,.014],[0,-.004,-.0035],.0014,.0014,EBONY,6);
    const foot=.0152,crest=a=>line(.16)-.0008-a*a*.0052,width=k=>mix(.0205,.0178,k)-.0045*Math.exp(-Math.pow((k-.34)/.13,2));
    for(const f of [-1,1])skin(wood,44,30,(u,v)=>{const a=(1-u*2)*f,k=v;return [a*width(k),mix(foot-Math.abs(a)*.0006+(Math.abs(a)<.5?.0045*(1-smooth(.35,.5,Math.abs(a))):0),crest(a),k),.16+f*mix(.0021,.0007,k)]},(u,v)=>{const a=u*2-1,heart=Math.hypot(a*1.5,(v-.55)*3.2)<.24,ear=Math.hypot((Math.abs(a)-.62)*2.2,(v-.42)*3.4)<.26;return heart||ear?[.05,.025,.012]:[.24,.14,.065]});
    [-1,-.33,.33,1].forEach((a,i)=>{const r=.00105-i*.00014,gut=[.2,.17,.115],p=[a*.0168,crest(a*.94)+.0008,.16];rod(wood,[a*.0145,tail(.116)-a*a*.002+.0008,.112],p,r,r,gut,5);rod(wood,p,[a*.0083,line(NUT)-a*a*.0014+.0003,NUT+.002],r,r,gut,5);const [z,y]=spine([.16,.52,.7,.34][i]);rod(wood,[a*.0083,line(NUT)-a*a*.0014+.0003,NUT+.002],[a*.004,y+.0085,z],r,r,gut,5)});

    // The bow: a stick bent in towards its hair, an ebony frog with a pearl eye, silver, and the head.
    const stick=sink(),LONG=.735,bend=t=>.0165-.0125*Math.sin(clamp((t-.03)/.95)*Math.PI),PERN=[.065,.021,.009],SILVER=[.2,.195,.18];
    skin(stick,10,48,(u,v)=>{const g=u*TAU,r=mix(.0044,.0027,v);return [Math.cos(g)*r,bend(v)+Math.sin(g)*r,v*LONG]},(u,v)=>v>.045&&v<.13?SILVER.map(c=>c*(.55+.45*Math.sin(v*2600))):PERN);
    rod(stick,[0,bend(0),-.014],[0,bend(0),0],.0042,.0046,SILVER,10);
    const block=(x,y0,y1,z0,z1,tint)=>{const P=(a,b,c)=>[a*x,b?y1:y0,c?z1:z0];for(const s of [-1,1])skin(stick,1,1,(u,v)=>[s*x,mix(y0,y1,s>0?u:1-u),mix(z0,z1,1-v)],tint);skin(stick,1,1,(u,v)=>[mix(-x,x,u),y0,mix(z0,z1,v)],tint);skin(stick,1,1,(u,v)=>[mix(-x,x,1-u),y1,mix(z0,z1,v)],tint);for(const z of [z0,z1])skin(stick,1,1,(u,v)=>[mix(-x,x,u),mix(y0,y1,v),z],tint)};
    block(.0056,-.0062,bend(.03)-.0034,.004,.05,EBONY);block(.0061,-.0066,-.0008,.044,.0505,SILVER);block(.0058,-.0066,-.0058,.006,.044,[.2,.21,.19]);for(const s of [-1,1])skin(stick,14,1,(u,v)=>{const g=u*TAU;return [s*.0058,.0022+Math.sin(g)*.0031*v,.026+Math.cos(g)*.0031*v]},[.24,.25,.225]);
    skin(stick,10,10,(u,v)=>{const g=u*TAU,k=v,y=mix(bend(1),-.0058,k),z=LONG-.002+.012*Math.sin(k*2.6);return [Math.cos(g)*mix(.0028,.0048,k),y,z+Math.sin(g)*mix(.0034,.0085,k)]},PERN);block(.0048,-.0067,-.0056,LONG-.006,LONG+.014,[.26,.235,.185]);
    for(const f of [-1,1])skin(stick,6,30,(u,v)=>[(u*2-1)*f*.0052,-.0056+f*.0003,mix(.05,LONG-.001,v)],(u,v)=>{const k=.8+.2*Math.sin(u*31+v*3);return [.27*k,.24*k,.175*k]});

    const make=(from,mat,parent)=>{const g=own(new THREE.BufferGeometry());for(const [k,a,s] of [['position',from.pos,3],['normal',from.nor,3],['color',from.col,3],['uv',from.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));g.setIndex(from.index);const m=new THREE.Mesh(g,own(mat));parent.add(m);return m};
    const varnished=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide}),violin=new THREE.Group(),bow=new THREE.Group();
    make(top,new THREE.MeshStandardMaterial({map:texture?own(texture(belly,512,848)):null,color:0x5e5650,roughness:.55,side:THREE.DoubleSide}),violin);make(wood,varnished,violin);make(stick,varnished,bow);
    return {violin,bow,rest:-FLOOR};
  };
})();
