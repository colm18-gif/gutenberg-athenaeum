#!/usr/bin/env python3
"""Paints the view all round the cottage on Tristan da Cunha (assets/pictures/tristan-view.jpg) for tristan-island.js. Run by hand:
  python3 -I scripts/tristan-view.py [width, 6144]
As scripts/pitcairn-view.py: the island is a height map, seen from the cottage door and washed in like a watercolour of the 1820s, after
Earle's pictures and the photograph from space in the cottage. The Settlement's plain is a strip of green above the sea; behind it
the cliffs go up some four hundred metres, cut by gulches, and over them the Peak in its cloud; the cone of 1961 is to the east, and the
sun is low over the sea in the north-west. The picture runs north, east, south, west; its top is .6 up and its foot .4 down for
every metre out. `near` is the ground about the yard: tristan-island.js (`bankY`) has the same, and lays this picture on it."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);DEST='assets/pictures/tristan-view.jpg' if len(sys.argv)<3 else sys.argv[2];K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
EYE=1.72;SEA=-34.;rng=np.random.default_rng(16);random.seed(1816)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SUN=math.radians(311)
def near(x,y):  # x east, y north, in metres from the middle of the cottage's front wall
    return -.1*np.maximum(y-5,0)+.09*np.maximum(-y-6.2,0)-.02*np.maximum(np.abs(x)-5,0)
CX,CY,RAD=150.,-4300.,4430.  # the island is a round one, and the Peak in the middle of it
def ring(x,y):
    q=np.hypot(x-CX,y-CY);return q,np.arctan2(x-CX,y-CY)*RAD  # how far from the Peak, and how far along the coast
def coast(x,y):  # how far inside the shore
    q,t=ring(x,y);s=RAD-q+45*fbm(t/300+3,q/2000,4)+7*vn(x/16,y/16)-60*np.exp(-((t+420)/260)**2)
    return s+95*np.exp(-((x-330)/95)**2-((y-130)/90)**2)  # the lava of 1961, run out into the sea
def cone(x,y):
    q=np.hypot(x-370,y-38);w=1+.16*fbm(x/40,y/40,4);h=66*np.maximum(1-q*w/132,0)**.85
    return np.where(q<17,h-9*np.maximum(1-q/17,0),h)
def plain(t):  # how wide the green strip is: it comes to an end a little way east, and runs off to the west
    return 60+700*smooth(980,520,t)*smooth(-3300,-2300,t)+90*fbm(t/500,3+0*t,3)
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y);q,t=ring(x,y);w=plain(t);c=s-w
    gul=np.abs(vn(t/210+2,q/900))**.8;gul2=np.abs(vn(t/74,q/330+4));rise=smooth(0,330+150*gul,c+70*(1-gul)*0-120*np.exp(-(gul/.16)**2))
    top=395+90*fbm(t/420,7+0*t,3);up=np.maximum(c-300,0);far=-11+.085*np.maximum(np.minimum(s,w)-60,0)
    h=far+top*rise*(.86+.14*gul2)+np.maximum(2250-top,0)*np.clip(up/3500,0,1)**1.12*(1-.07*np.abs(vn(t/330,1+0*t)))
    h=h+30*np.exp(-((c+20)/110)**2)*(.6+.6*gul2)  # the scree at the cliffs' foot
    h=h+(4.5*fbm(x/90,y/90,4)+.7*fbm(x/14,y/14,3))*smooth(24,90,r)-smooth(-40,0,c)*rise*46*gul2**2*smooth(1,.7,rise)
    h=h-3.5*np.exp(-((x+58+16*np.sin(y/34.))/5)**2)*(s>8)*(c<0)  # the Big Watering, going down to the sea
    m=smooth(24,60,r);h=near(x,y)*(1-m)+h*m+cone(x,y)
    lava=np.exp(-((x-325)/88)**2-((y-140)/84)**2);h=h+lava*(9+13*np.abs(vn(x/11,y/11))+6*np.abs(vn(x/4,y/4)))
    return np.where(s>0,SEA+(h-SEA)*np.clip(s/14,0,1)**.5,SEA+np.maximum(s,-40)*.1)
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(4.2,700,520),np.geomspace(704,5200,470),np.geomspace(5300,60000,40)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca) if r<5250 else SEA+0*sa,SEA)-EYE)/r
for i,r in enumerate(R[:300]):tan[i]=np.where((np.abs(r*sa)<4.4)&(r*ca>-6)&(r*ca<4.7),-9,tan[i])  # the square itself is built, not painted
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),4.2),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky: clearing after a gale, long bars of cloud lit from under by the sun, and the Peak's own cloud ---
v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:];warm=np.exp(-(off/1.15)**2)
low=np.array([176,166,160.])+(np.array([226,182,136.])-np.array([176,166,160.]))*warm[...,None];mid,high=np.array([150,152,160.]),np.array([84,100,128.])
sky=low+(mid-low)*smooth(-.02,.2,v)[...,None];sky=sky+(high-sky)*smooth(.12,.56,v)[...,None]
cl=fbm(per(2.6,12)+0*v,np.cos(az)[None,:]*2.6+v*13+40,5);cl2=fbm(per(9,60),np.cos(az)[None,:]*9+v*40,4);n_=cl+.36*cl2
body=smooth(-.02,.3,n_)*np.clip(1.15-v*1.5,0,1)*smooth(.015,.06,v);sunny=np.exp(-(off/.85)**2-(v/.4)**2)[...,None];dark=np.array([122,122,134.])+(np.array([176,128,102.])-np.array([122,122,134.]))*sunny;sky=sky+(dark-sky)*(body*.72)[...,None]
rim=smooth(-.03,.1,n_)*smooth(.26,.1,n_)*smooth(.55,.08,v)*smooth(.01,.05,v);sky=sky+(np.array([222,206,190.])+(np.array([252,206,150.])-np.array([222,206,190.]))*sunny-sky)*(rim*(.22+.4*sunny[...,0]))[...,None]
d=np.hypot(off,(v-.085)*1.1);sky=sky+(np.array([252,216,150.])-sky)*(.85*np.exp(-(d/.12)**2)+.4*np.exp(-(d/.5)**2))[...,None];disc=smooth(.0245,.0215,d);sky=sky+(np.array([255,240,204.])-sky)*disc[...,None]
TOP=np.array([80,95,122.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.0028,.2);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.9,math.cos(SUN)*.9,.42]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n;s=coast(x,y)
g1=fbm(x/80,y/80,4);g2=fbm(x/8,y/8,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
grass,dry,fern,scree,rock,pale,black=[np.array(c,float) for c in ([92,108,58],[134,128,76],[70,84,46],[104,92,74],[66,60,54],[116,100,80],[46,42,42])]
q_,t_=ring(x,y);inland=s-plain(t_);col=grass+(dry-grass)*smooth(-.15,.4,g1+.5*g2)[...,None]
col=col+(fern-col)*(smooth(-60,60,inland+60*g1)*.85)[...,None]
high=smooth(500,900,h0);col=col+(scree-col)*(high*.7)[...,None]
band=fbm(t_/70,h0/26+2.2*fbm(t_/120,h0/90+9,3),4);cliff=smooth(.24,.42,steep+.12*g2)*smooth(-30,40,inland);face=rock+(pale-rock)*smooth(-.25,.35,band+.4*g2)[...,None];lush=smooth(-.1,.35,fbm(t_/45+3,h0/60,4)+.25-h0/900.);col=col+(face-col)*(cliff*(.85-.6*lush))[...,None]
foot=smooth(16,7,s)*smooth(6.5,3.5,r/80+0*s+2.0);edge_=smooth(15,5,s);col=col+(rock-col)*edge_[...,None]
cq=np.hypot(x-370,y-38);cn=smooth(134,104,cq+16*g2);col=col+(np.array([72,58,50.])+(np.array([118,76,54.])-np.array([72,58,50.]))*smooth(60,14,cq+14*g2)[...,None]-col)*(cn*.95)[...,None]
lv=smooth(.3,.55,np.exp(-((x-325)/88)**2-((y-140)/84)**2)+.12*g2);col=col+(black-col)*(lv*.95)[...,None]
wat=np.exp(-((x+58+16*np.sin(y/34.))/(1.6+r*.004))**2)*(inland<-30)*(r>30);col=col+(np.array([150,150,146.])-col)*(wat*.75)[...,None]
# the paths between the houses, and the road west to the Patches
WAY=[(3,14),(-10,34),(-50,48),(-120,38),(-210,30),(-330,-10),(-520,-60),(-800,-130),(-1300,-330)];dist=np.full(r.shape,1e9)
for (ax,ay),(bx,by) in list(zip(WAY,WAY[1:]))+[((-10,34),(40,52)),((40,52),(120,46)),((-50,48),(-44,104))]:
    L=(bx-ax)**2+(by-ay)**2;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L,0,1);dist=np.minimum(dist,np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay)))
col=col+(np.array([146,122,86.])-col)*(smooth(1.5+r*.003,.5,dist+.5*g2)*.8)[...,None]
turf=smooth(34,20,r);blade=vn(az[None,:]*W/2.6,r*3.1);col=col+(np.array([88,98,52.])*(1+.2*blade+.25*g2)[...,None]-col)*(turf*.85)[...,None]
tone=(.42+1.12*lit)*(1+.18*g3*smooth(1500,60,r))*(1+.12*g4*smooth(500,8,r));col=col*tone[...,None]*(np.array([1.1,.99,.86])+(np.array([.8,.93,1.12])-np.array([1.1,.99,.86]))*smooth(.55,.12,lit)[...,None])
# --- the sea, from the height of the village ---
sea=(s<=0)&(h0<=SEA+.3);sl=np.maximum(-slope,1e-4)[:,None];close=np.array([44,64,74.]);far=np.array([124,130,136.])+(np.array([188,152,120.])-np.array([124,130,136.]))*warm[...,None]
swell=vn(x/(16+r*.035),y/(7+r*.012));chop=vn(x/(3.5+r*.011)+7,y/(1.6+r*.004));glass=np.clip(np.exp(-sl/.05)*.9+.16*swell*np.exp(-r/2500)+.1*chop*np.exp(-r/1500),0,1);water=close+(far-close)*glass[...,None]
shoal=smooth(-75,-5,s+14*vn(x/30,y/30));water=water+(np.array([70,104,102.])-water)*(shoal*.6)[...,None]
road=np.exp(-(off/(.05+.55*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8+.6*np.exp(-sl/.025));water=water+(np.array([252,212,152.])-water)*(road*.82)[...,None]
near_=s.copy()
for k,(o,wd,a) in enumerate([(-3,5,.95),(-17,5,.6),(-34,6,.42),(-56,7,.24)]):
    q=near_+4.5*vn(x/12+k*5,y/12)-o;water=water+(np.array([206,204,194.])-water)*(np.exp(-(q/wd)**2)*a*smooth(-.55,.35,vn(x/4+k,y/4)+.6*vn(x/17,y/17+k)))[...,None]
col=np.where(sea[...,None],water,col)
hz=(1-np.exp(-(r/7200)**1.05))*np.where(sea,.12,1.0);air=np.array([150,154,166.])+(np.array([220,180,142.])-np.array([150,154,166.]))*warm[...,None];col=col+(air-col)*np.clip(hz,0,1)[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.34*np.clip(edge*2,0,1)*(1-hz))[...,None]
img=np.where(land_[...,None],col,sky)
# the Peak's cloud, over sky and mountain both, and a rag or two along the cliffs' edge
so=np.angle(np.exp(1j*(az-math.radians(178))))[None,:];cap=np.exp(-(so/.27)**2-((v-.485)/.05)**2)+.75*np.exp(-((so-.5)/.42)**2-((v-.395)/.022)**2)+.7*np.exp(-((so+.55)/.4)**2-((v-.36)/.02)**2);puff=fbm(so*9+4,v*26,5)+.4*fbm(so*30,v*70,4)
m=smooth(.3,.75,cap+.75*puff*smooth(.02,.3,cap))*.93;up_=smooth(-.3,.4,puff+(v-.47)*3-so*.5);img=img+((np.array([150,150,162.])+(np.array([238,218,196.])-np.array([150,150,162.]))*up_[...,None])-img)*m[...,None]
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees, houses and boats, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
MID=[None]  # a house over the picture's edge keeps to one side of it
def at(X,Y,h=None):
    b=math.atan2(X,Y)%(2*math.pi);d=math.hypot(X,Y);h=float(land(np.array([X]),np.array([Y]))[0]) if h is None else h;c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    bx=b if MID[0] is None else MID[0]+math.remainder(b-MID[0],2*math.pi)
    return (bx/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t,d,b)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/7200)**1.05));return tuple(int(min(255,max(0,c[i]*s*(1-q)+(158,156,160)[i]*q))) for i in range(3))
def east(b):return 1 if math.cos(b)>0 else -1  # which side of a thing the light is on
def house(X,Y,w,dp,ht,roof,wall,turn):
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.8:return
    MID[0]=b;ca_,sa_=math.cos(turn),math.sin(turn);P3=lambda a,c,z:(lambda q:(q[0],q[1]))(at(X+a*ca_-c*sa_,Y+a*sa_+c*ca_,h+z))
    A=[(-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2)];faces=[]
    for i in range(4):
        (a,c),(a2,c2)=A[i],A[(i+1)%4];nx,ny=(c2-c),-(a2-a);nX,nY=nx*ca_-ny*sa_,nx*sa_+ny*ca_
        if nX*X+nY*Y<0:
            l=max(.35,min(1.1,.62+.55*(nX*math.sin(SUN)+nY*math.cos(SUN))/math.hypot(nX,nY)));faces.append(([P3(a,c,-1),P3(a2,c2,-1),P3(a2,c2,ht),P3(a,c,ht)]+([P3((a+a2)/2,(c+c2)/2,ht+dp*.34)] if i in(1,3) else []),l,(a,c,a2,c2)))
    for poly,l,(a,c,a2,c2) in faces:
        if len(poly)==5:poly=[poly[0],poly[1],poly[2],poly[4],poly[3]]
        D.polygon(poly,fill=haz(wall,d,l)+(255,))
        n_=math.hypot(a2-a,c2-c)
        for q in range(int(n_*26) if m>7 else 0):  # courses of stone
            u,z=random.random(),(random.randrange(int(ht/.32))+.5)*.32;e=.3/n_
            if u+e>1:continue
            D.polygon([P3(a+(a2-a)*(u+k),c+(c2-c)*(u+k),z+o_) for k,o_ in ((0,-.13),(e,-.13),(e,.13),(0,.13))],fill=haz(wall,d,l*random.uniform(.72,1.22))+(150,))
        for t in (.25,.62):
            p=[P3(a+(a2-a)*u,c+(c2-c)*u,z) for u,z in ((t,.9),(t+.12,.9),(t+.12,ht-.5),(t,ht-.5))];D.polygon(p,fill=haz((52,46,42),d)+(255,))
    o=.35;rd=[]
    for sgn in (-1,1):
        p=[P3(-w/2-o,sgn*(dp/2+o),ht-.2),P3(w/2+o,sgn*(dp/2+o),ht-.2),P3(w/2+o,0,ht+dp*.36),P3(-w/2-o,0,ht+dp*.36)];nX,nY=-sgn*sa_,sgn*ca_;rd.append((math.hypot(X-sa_*sgn*dp/2,Y+ca_*sgn*dp/2),p,max(.5,min(1.15,.8+.4*(nX*math.sin(SUN)+nY*math.cos(SUN))))))
    for _,p,l in sorted(rd,reverse=True,key=lambda q:q[0]):
        D.polygon(p,fill=haz(roof,d,l)+(255,));mx=lambda A_,B_,t:(A_[0]*(1-t)+B_[0]*t,A_[1]*(1-t)+B_[1]*t)
        for k in range(int(min(260,m*16))):  # thatch, running down from a ridge of turf
            u,v=random.random(),random.uniform(0,.8);D.line([mx(mx(p[0],p[1],u),mx(p[3],p[2],u),v),mx(mx(p[0],p[1],u),mx(p[3],p[2],u),v+.2)],fill=haz(roof,d,l*random.uniform(.72,1.25))+(190,),width=max(1,int(.09*m)))
        if roof in (THATCH,THATCH2):D.line([p[3],p[2]],fill=haz((92,98,58),d,l)+(255,),width=max(1,int(.4*m)))
    e_=-1 if Y%2<1 else 1;cx_,cy_=P3(e_*(w/2-.5),0,ht+dp*.3);t_=1.5*m;D.rectangle((cx_-.42*m,cy_-t_,cx_+.42*m,cy_),fill=haz((96,88,78),d)+(255,))
    for k in range(26):  # and its smoke, going off on the wind
        u=k/26;R_=(.3+1.7*u)*m;X_,Y_=cx_+(7*u+.6*math.sin(k))*m,cy_-t_-(3.2*u**.7)*m;D.ellipse((X_-R_,Y_-R_*.6,X_+R_,Y_+R_*.6),fill=(176,170,166,int(34*(1-u))))
def wall(pts,h=1.1):  # a dry-stone wall, seen as a pale top and a dark side
    for (ax,ay),(bx,by) in zip(pts,pts[1:]):
        n=max(2,int(math.hypot(bx-ax,by-ay)/2.5));P=[at(ax+(bx-ax)*k/n,ay+(by-ay)*k/n) for k in range(n+1)]
        for p,q_ in zip(P,P[1:]):
            if p[4]*p[5]>h or q_[4]*q_[5]>h or abs(p[0]-q_[0])>W*Z*.3:continue
            g=random.uniform(.85,1.15);D.polygon([(p[0],p[1]+1),(q_[0],q_[1]+1),(q_[0],q_[1]-h*q_[2]),(p[0],p[1]-h*p[2])],fill=haz((92,84,72),p[5],g)+(255,));D.line([(p[0],p[1]-h*p[2]),(q_[0],q_[1]-h*q_[2])],fill=haz((158,146,120),p[5],g)+(255,),width=max(1,int(.16*p[2])))
def clump(X,Y,ht,seed):  # flax and tussock
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.6:return
    q=random.Random(seed);base=q.choice([(84,96,50),(66,80,44),(118,116,66)])
    for k in range(int(8+min(60,m*3))):
        a=q.uniform(-1,1);l=ht*q.uniform(.6,1.1);D.line([(x+a*.2*m,y),(x+a*.45*ht*m,y-l*.8*m),(x+a*.85*ht*m,y-l*.72*m)],fill=haz(base,d,q.uniform(.7,1.3))+(235,),width=max(1,int(.05*m)))
def beast(X,Y,l,col,seed):  # a cow, or a sheep
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>l*.3:return
    q=random.Random(seed);f=q.choice([-1,1]);u=l*m;c=haz(col,d)
    for k in (-.36,-.26,.24,.34):D.line([(x+k*u,y-.3*u),(x+k*u,y)],fill=haz(tuple(int(v*.7) for v in col),d)+(255,),width=max(1,int(.06*u)))
    D.ellipse((x-.5*u,y-.62*u,x+.45*u,y-.2*u),fill=c+(255,));D.ellipse((x-.44*u,y-.6*u,x+.36*u,y-.42*u),fill=haz(col,d,1.35)+(150,));D.ellipse((x+f*.52*u-.14*u,y-(.18 if q.random()<.7 else .66)*u-.09*u,x+f*.52*u+.14*u,y-(.18 if f else .6)*u+.09*u),fill=haz(col,d,.85)+(255,))
T=[]
THATCH,THATCH2,GREEN,RED,STONE,LIME=(134,116,80),(112,100,76),(74,96,82),(126,62,48),(118,108,94),(178,168,148)
HOUSES=[(-104,14,THATCH,STONE),(-134,52,THATCH2,STONE),(-86,-22,THATCH,LIME),(-150,12,GREEN,LIME),(-196,58,THATCH,STONE),(-214,-18,RED,LIME),(-262,24,THATCH2,STONE),(-128,-64,THATCH,STONE),(-330,46,GREEN,LIME),(-300,-54,THATCH,STONE),(92,20,THATCH,STONE),(86,62,THATCH2,STONE),(108,-12,RED,LIME),(150,34,THATCH,STONE),(64,-48,THATCH2,LIME),(182,-34,GREEN,LIME),(-26,-58,THATCH,STONE),(-64,-92,RED,LIME),(-150,-104,THATCH2,STONE),(70,-104,THATCH,STONE),(120,-78,THATCH2,LIME),(-240,-90,GREEN,STONE),(-18,-150,THATCH,STONE),(-104,-160,THATCH2,LIME),(18,-104,THATCH2,STONE),(-400,-8,THATCH,STONE)]
for k,(X,Y,rf,wl) in enumerate(HOUSES):
    w=random.uniform(12,15);X*=.74;Y=Y*.86-(4 if Y<0 else 0);T.append((math.hypot(X,Y),house,(X,Y,w,5.6,2.7,rf,wl,random.uniform(-.09,.09))))
    e=random.uniform(7,11);T.append((math.hypot(X,Y+9),wall,([(X-w/2-1,Y+3),(X-w/2-2,Y+3+e),(X+w/2+2,Y+3+e),(X+w/2+1,Y+3)],)))
for q in ([(-70,-40),(-170,-120),(-330,-130),(-420,-60)],[(20,-60),(60,-150),(190,-160),(230,-70)],[(-440,-120),(-560,-90),(-600,-190),(-470,-220),(-440,-120)],[(-640,-110),(-790,-150),(-800,-250),(-660,-220),(-640,-110)],[(-120,96),(-40,100),(38,98)]):T.append((min(math.hypot(*p) for p in q)+20,wall,(q,)))
for k in range(150):
    b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(26),math.log(420)));X,Y=d*math.sin(b),d*math.cos(b)
    if coast(np.array([X]),np.array([Y]))[0]>14 and X<250:T.append((d,clump,(X,Y,random.uniform(1.1,1.9),k)))
for k in range(34):
    X,Y=random.uniform(-520,230),random.uniform(-330,86)
    if math.hypot(X,Y)>52:cow=k%3==0;T.append((math.hypot(X,Y),beast,(X,Y,2.6 if cow else 1.5,random.choice([(96,60,40),(60,46,40),(150,130,104)]) if cow else (196,186,164),k)))
for d,fn,a in sorted(T,key=lambda q:-q[0]):
    MID[0]=None;fn(*a);MID[0]=None
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([186,170,144.])*.04+g[...,None]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(DEST,quality=78,optimize=True,progressive=True)
print(W,H,'top',a[:4].mean((0,1)).round())
