#!/usr/bin/env python3
"""Paints the view all round the farmhouse at Kirkjubour (assets/pictures/faroe-view.jpg) for faroe-islands.js. Run by hand:
  python3 -I scripts/faroe-view.py [width, 6144] [file]
As scripts/tristan-view.py: a height map seen from the farmhouse door and washed in like a watercolour. The house faces the water, so
the picture is turned with it: the shore runs across before the door, Hestur lies over the fjord with Koltur to its right and
Vagar pale beyond, Sandoy is far off to the left, and the hills behind go up in the islands' own steps of basalt and grass. The cathedral
stands roofless by the shore with St Olaf's church below it. It is near midnight at midsummer, and the light is low past Koltur.
The picture runs north, east, south, west (the house's own); its top is .6 up and its foot .4 down for every metre out. `near`
is the ground about the yard: faroe-islands.js (`bankY`) has the same, and lays this picture on it."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);DEST='assets/pictures/faroe-view.jpg' if len(sys.argv)<3 else sys.argv[2];K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
EYE=1.72;SEA=-16.;rng=np.random.default_rng(23);random.seed(1859)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SUN=math.radians(284)
def near(x,y):  # x east, y north, in metres from the middle of the farmhouse's front wall
    return -.235*np.maximum(-y-4.5,0)+.1*np.maximum(y-7,0)-.02*np.maximum(np.abs(x)-6,0)
def coast(x,y):  # how far inside the shore
    s=y+74+.13*np.maximum(x,0)-.95*np.maximum(-x-105,0)+34*fbm(x/260+3,y/900,4)*smooth(60,300,np.hypot(x,y))+5*vn(x/15,y/15)
    return np.minimum(s,1900-.2*x+300*vn(x/700,2+0*x))
def steps(h,x,y,much,t0=30):  # the basalt lies in sheets: a grass ledge, a face of rock, a ledge
    t=t0+0*h;q=(h+7*fbm(x/130,y/130,3))/t;b=np.floor(q);f=q-b;return h+much*((b+.42*f+.58*smooth(.6,.88,f))*t-7*fbm(x/130,y/130,3)-h),f
ISLES=[(224,3300,1950,560,[(-1,60),(-.85,225),(-.5,270),(-.1,300),(.25,430),(.62,425),(.9,250),(1,40)],1.),   # Hestur
       (259,5900,1150,470,[(-1,15),(-.8,95),(-.45,125),(-.15,85),(.15,230),(.5,560),(.68,500),(.92,230),(1,30)],1.),   # Koltur, low at one end, a head at the other
       (277,15500,3900,1500,[(-1,80),(-.9,420),(-.5,560),(-.1,470),(.3,700),(.7,640),(1,200)],.5),   # Vagar
       (152,9000,4700,1500,[(-1,60),(-.8,360),(-.45,300),(-.1,520),(.2,400),(.6,470),(.9,300),(1,30)],.6)]   # Sandoy
def isles(x,y):
    out=np.full(np.broadcast(x,y).shape,-60.)
    for b,d,L,B,pr,st in ISLES:
        a=math.radians(b);u=(x*math.cos(a)-y*math.sin(a))/L;w=(x*math.sin(a)+y*math.cos(a)-d)/B;m=(np.abs(u)<1.15)&(np.abs(w)<1.6)
        if not m.any():continue
        X,Y=np.broadcast_to(x,out.shape)[m],np.broadcast_to(y,out.shape)[m];u,w=np.broadcast_to(u,out.shape)[m],np.broadcast_to(w,out.shape)[m];u=u+.03*fbm(X/300,Y/300,3);p=np.interp(u,[q[0] for q in pr],[q[1] for q in pr],left=-60,right=-60)
        r=np.abs(w+.13*fbm(X/420+b,Y/420,4)+.16*np.abs(vn(u*11+b,0*u+2))*np.clip(np.abs(w)*2,0,1));h=p*(1-np.clip(r,0,1.3)**1.7)*(1+.1*fbm(X/200,Y/200,4))+24*fbm(X/260,Y/260+b,3)*np.clip(p/200,0,1);g,_=steps(h,X,Y,.9*st,50);out[m]=np.maximum(out[m],np.where(p<5,-60,g))
    return out
def hills(x,y):
    s=coast(x,y);up=(.86+.4*fbm(x/900+5,1+0*x,3))*(1-.42*np.exp(-((x+30)/150)**2)*0)*smooth(2300,1000,np.abs(x))
    h=SEA+.232*np.minimum(s,120)+.12*np.maximum(np.minimum(s,190)-120,0)+345*up*smooth(140,900,s+80*fbm(x/330,y/420,3)-60*np.abs(vn(x/150,y/1500)))+12*fbm(x/150,y/150,3)*smooth(130,420,s)
    return h,s
def land(x,y):
    r=np.hypot(x,y);h,s=hills(x,y);h,_=steps(h,x,y,.82*smooth(20,48,h)*smooth(150,260,s));h=h+.5*fbm(x/13,y/13,3)*smooth(24,80,r)
    m=smooth(20,56,r);h=near(x,y)*(1-m)+h*m;h=np.where(s>0,SEA+(h-SEA)*np.clip(s/9,0,1)**.5+1.2*np.exp(-((s-6)/5)**2)*np.abs(vn(x/3,y/3)),SEA+np.maximum(s,-40)*.1)
    return np.maximum(h,isles(x,y)) if np.max(r)>1200 else h
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(3.6,300,420),np.geomspace(302,2300,430),np.geomspace(2320,20000,420),np.geomspace(20500,60000,20)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca) if r<20100 else SEA+0*sa,SEA)-EYE)/r
for i,r in enumerate(R[:300]):tan[i]=np.where((np.abs(r*sa)<4.6)&(r*ca>-3.6)&(r*ca<6),-9,tan[i])  # the house itself is built, not painted
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),3.6),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky: it does not get dark; long soft cloud, pale down to the horizon, and warm only where the sun has just gone ---
v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:];warm=np.exp(-(off/.95)**2)
low=np.array([166,172,182.])+(np.array([232,190,150.])-np.array([166,172,182.]))*warm[...,None];mid,high=np.array([138,152,172.])+(np.array([176,164,166.])-np.array([138,152,172.]))*warm[...,None],np.array([92,110,140.])
sky=low+(mid-low)*smooth(-.02,.2,v)[...,None];sky=sky+(high-sky)*smooth(.14,.56,v)[...,None]
cl=fbm(per(2.2,12)+0*v,np.cos(az)[None,:]*2.2+v*17+40,5);cl2=fbm(per(8,60),np.cos(az)[None,:]*8+v*46,4);n_=cl+.34*cl2
body=smooth(-.08,.34,n_)*np.clip(1.1-v*1.2,0,1)*smooth(.02,.09,v);sunny=np.exp(-(off/.9)**2-(v/.3)**2)[...,None];dark=np.array([124,132,148.])+(np.array([186,144,128.])-np.array([124,132,148.]))*sunny;sky=sky+(dark-sky)*(body*.6)[...,None]
rim=smooth(-.09,.06,n_)*smooth(.24,.06,n_)*smooth(.6,.1,v)*smooth(.01,.06,v);sky=sky+(np.array([206,208,210.])+(np.array([250,214,172.])-np.array([206,208,210.]))*sunny-sky)*(rim*(.26+.34*sunny[...,0]))[...,None]
d=np.hypot(off*.62,(v-.0)*1.5);sky=sky+(np.array([250,218,172.])-sky)*(.62*np.exp(-(d/.13)**2)+.3*np.exp(-(d/.42)**2))[...,None]
TOP=np.array([86,103,133.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.0028,.2);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.9,math.cos(SUN)*.9,.42]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n
hh,sh=hills(x,y);isl=isles(x,y);on=isl>np.where(sh>0,hh,SEA)-1;on=on&(r>1200);s=np.where(on,isl-SEA,sh);_,fr=steps(np.where(on,h0,hh),x,y,.8,np.where(on,50.,30.))
g1=fbm(x/80,y/80,4);g2=fbm(x/8,y/8,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
grass,lush,dry,heath,rock,pale=[np.array(c,float) for c in ([88,102,68],[98,114,68],[128,124,84],[88,88,66],[56,56,58],[104,102,98])]
infield=(1-smooth(150,210,sh+18*g1))*~on;col=grass+(dry-grass)*(smooth(0,.5,g1+.5*g2)*.6)[...,None];col=col+(heath-col)*(smooth(60,190,h0+40*g1)*.75)[...,None];col=col+(lush-col)*(infield*.7)[...,None]
band=smooth(.56,.66,fr+.05*g2)*smooth(.98,.88,fr);bare=smooth(-.42,.1,fbm(x/110,y/110+h0/40,4)+.1);face=pale+(rock-pale)*smooth(-.3,.3,g2+.6*g3)[...,None]
up_=np.where(on,smooth(12,40,h0-SEA),smooth(24,54,h0));col=col+(face-col)*np.clip(band*up_*(.22+.7*bare)+smooth(.62,.8,steep+.1*g2)*up_*.55+.12*up_*smooth(-.1,.4,fbm(x/40,y/22,4))*~on,0,.95)[...,None]
foot=np.where(on,smooth(75,20,h0-SEA+30*g2),smooth(9,3,s));col=col+(rock*(.85+.3*g3[...,None])-col)*(np.clip(foot,0,1)*np.where(on,.85,.95))[...,None]
# streams come down the steps white, after rain
for a,b in ((-330,.12),(210,-.1),(560,.05),(-760,.2),(40,.03)):col=col+(np.array([178,184,184.])-col)*(np.exp(-((x-a-b*y-14*vn(y/60+a,1+0*y))/(1.2+r*.0022))**2)*(sh>195)*(~on)*(r<2400)*.62*smooth(-.4,.2,vn(x/9,h0/7)))[...,None]
# strips of the infield, dug and mown, and the path down to the church
strip=vn(np.floor(x/13)*1.7,np.floor(y/34+.3*np.floor(x/13))*2.3);col=col*(1+.13*strip*infield*smooth(26,46,r))[...,None]
WAY=[(3,-9),(14,-22),(34,-34),(60,-46),(120,-52),(220,-60)];dist=np.full(r.shape,1e9)
for (ax,ay),(bx,by) in list(zip(WAY,WAY[1:]))+[((14,-22),(-24,-36)),((-24,-36),(-70,-52)),((-70,-52),(-110,30)),((34,-34),(38,-64))]:
    L=(bx-ax)**2+(by-ay)**2;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L,0,1);dist=np.minimum(dist,np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay)))
col=col+(np.array([134,120,96.])-col)*(smooth(1.3+r*.003,.4,dist+.5*g2)*.75)[...,None]
turf=smooth(34,20,r);blade=vn(az[None,:]*W/2.6,r*3.1);col=col+(np.array([84,102,52.])*(1+.2*blade+.25*g2)[...,None]-col)*(turf*.85)[...,None]
tone=(.56+.95*lit)*(1+.18*g3*smooth(1500,60,r))*(1+.12*g4*smooth(500,8,r));col=col*tone[...,None]*(np.array([1.1,1.0,.9])+(np.array([.84,.95,1.1])-np.array([1.1,1.0,.9]))*smooth(.55,.12,lit)[...,None])
# --- the sea, very still, holding the sky ---
sea=(h0<=SEA+.3);sl=np.maximum(-slope,1e-4)[:,None];close=np.array([50,70,84.]);far=np.array([140,152,166.])+(np.array([224,186,150.])-np.array([140,152,166.]))*warm[...,None]
swell=vn(x/(16+r*.035),y/(7+r*.012));chop=vn(x/(3.5+r*.011)+7,y/(1.6+r*.004));glass=np.clip(np.exp(-sl/.05)*.9+.16*swell*np.exp(-r/2500)+.1*chop*np.exp(-r/1500),0,1);water=close+(far-close)*glass[...,None]
shoal=smooth(-34,-3,sh+8*vn(x/30,y/30));water=water+(np.array([70,104,102.])-water)*(shoal*.6)[...,None]
road=np.exp(-(off/(.05+.55*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8+.6*np.exp(-sl/.025));water=water+(np.array([244,206,160.])-water)*(road*.5)[...,None]
near_=sh.copy()
for k,(o,wd,a) in enumerate([(-1,3,.7),(-9,3,.3)]):
    q=near_+4.5*vn(x/12+k*5,y/12)-o;water=water+(np.array([206,204,194.])-water)*(np.exp(-(q/wd)**2)*a*smooth(-.55,.35,vn(x/4+k,y/4)+.6*vn(x/17,y/17+k)))[...,None]
col=np.where(sea[...,None],water,col)
hz=(1-np.exp(-(r/11500)**1.05))*np.where(sea,.12,1.0);air=np.array([146,158,176.])+(np.array([218,186,158.])-np.array([146,158,176.]))*warm[...,None];col=col+(air-col)*np.clip(hz,0,1)[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.34*np.clip(edge*2,0,1)*(1-hz))[...,None]
img=np.where(land_[...,None],col,sky)
# cloud lying along the tops, as it does: on the hills behind, on Hestur's high end, and a cap for Koltur
puff=fbm(per(9,4),np.cos(az)[None,:]*9+v*30,5)+.4*fbm(per(30,3),np.cos(az)[None,:]*30+v*80,4);B=lambda b,w,at_,t:np.exp(-(np.angle(np.exp(1j*(az-math.radians(b))))[None,:]/w)**2-((v-at_)/t)**2)
cap=1.0*B(352,.55,.43,.028)+.95*B(40,.4,.4,.026)+.8*B(315,.2,.36,.02)+.95*B(236,.2,.142,.012)+.95*B(263.5,.075,.098,.008);m=smooth(.3,.8,cap+.6*puff*smooth(.02,.3,cap))*.9;so=np.exp(-(off/1.2)**2);up_=smooth(-.4,.4,puff)
img=img+((np.array([146,154,168.])+(np.array([206,206,208.])+np.array([26,2,-22.])*so[...,None]-np.array([146,154,168.]))*up_[...,None])-img)*m[...,None]
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees, houses and boats, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
MID=[None]  # a house over the picture's edge keeps to one side of it
def at(X,Y,h=None):
    b=math.atan2(X,Y)%(2*math.pi);d=math.hypot(X,Y);h=float(land(np.array([X]),np.array([Y]))[0]) if h is None else h;c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    bx=b if MID[0] is None else MID[0]+math.remainder(b-MID[0],2*math.pi)
    return (bx/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t,d,b)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/11500)**1.05));return tuple(int(min(255,max(0,c[i]*s*(1-q)+(152,160,174)[i]*q))) for i in range(3))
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
        if wall is TAR:  # boards, and the stone foot under them
            D.polygon([P3(a,c,-1),P3(a2,c2,-1),P3(a2,c2,.7),P3(a,c,.7)],fill=haz((112,106,98),d,l)+(255,))
            for q in range(int(n_*2.2) if m>7 else 0):u=(q+.5)/(n_*2.2);D.line([P3(a+(a2-a)*u,c+(c2-c)*u,.7),P3(a+(a2-a)*u,c+(c2-c)*u,ht)],fill=haz((26,24,24),d,l*random.uniform(.8,1.5))+(150,),width=max(1,int(.05*m)))
        for t in (.25,.62):
            p=[P3(a+(a2-a)*u,c+(c2-c)*u,z) for u,z in ((t,.9),(t+.12,.9),(t+.12,ht-.5),(t,ht-.5))];D.polygon(p,fill=haz((60,70,80),d)+(255,));D.line(p+[p[0]],fill=haz((150,62,48) if wall is TAR else (196,190,178),d)+(255,),width=max(1,int(.16*m)))
    o=.35;rd=[]
    for sgn in (-1,1):
        p=[P3(-w/2-o,sgn*(dp/2+o),ht-.2),P3(w/2+o,sgn*(dp/2+o),ht-.2),P3(w/2+o,0,ht+dp*.36),P3(-w/2-o,0,ht+dp*.36)];nX,nY=-sgn*sa_,sgn*ca_;rd.append((math.hypot(X-sa_*sgn*dp/2,Y+ca_*sgn*dp/2),p,max(.5,min(1.15,.8+.4*(nX*math.sin(SUN)+nY*math.cos(SUN))))))
    for _,p,l in sorted(rd,reverse=True,key=lambda q:q[0]):
        D.polygon(p,fill=haz(roof,d,l)+(255,));mx=lambda A_,B_,t:(A_[0]*(1-t)+B_[0]*t,A_[1]*(1-t)+B_[1]*t)
        for k in range(int(min(260,m*16))):  # grass, growing on the roof
            u,v=random.random(),random.uniform(0,.8);D.line([mx(mx(p[0],p[1],u),mx(p[3],p[2],u),v),mx(mx(p[0],p[1],u),mx(p[3],p[2],u),v+.2)],fill=haz(roof,d,l*random.uniform(.72,1.25))+(190,),width=max(1,int(.09*m)))
        if roof is TURF_:D.line([p[3],p[2]],fill=haz((92,98,58),d,l)+(255,),width=max(1,int(.4*m)))
    if wall is WHITE and w>15:  # the church's little turret
        for (o1,o2,z1,z2,c_) in ((-.9,.9,0,2.2,WHITE),):p=[P3(-w/2+1.4+o1,0,ht+dp*.3+z1),P3(-w/2+1.4+o2,0,ht+dp*.3+z1),P3(-w/2+1.4+o2,0,ht+dp*.3+z2),P3(-w/2+1.4+o1,0,ht+dp*.3+z2)];D.polygon(p,fill=haz(WHITE,d)+(255,));D.polygon([p[3],p[2],P3(-w/2+1.4,0,ht+dp*.3+4)],fill=haz(SLATE,d)+(255,))
        return
    if w<7:return
    e_=-1 if Y%2<1 else 1;cx_,cy_=P3(e_*(w/2-.5),0,ht+dp*.3);t_=1.5*m;D.rectangle((cx_-.42*m,cy_-t_,cx_+.42*m,cy_),fill=haz((96,88,78),d)+(255,))
    for k in range(26):  # and its smoke, going off on the wind
        u=k/26;R_=(.3+1.7*u)*m;X_,Y_=cx_+(7*u+.6*math.sin(k))*m,cy_-t_-(3.2*u**.7)*m;D.ellipse((X_-R_,Y_-R_*.6,X_+R_,Y_+R_*.6),fill=(176,178,184,int(34*(1-u))))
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
def ruin(X,Y,w,dp,ht,turn):  # St Magnus: walls of dark stone, pointed windows, and no roof
    x,y,m,h,hid,d,b=at(X,Y);MID[0]=b;ca_,sa_=math.cos(turn),math.sin(turn);P3=lambda a,c,z:(lambda q:(q[0],q[1]))(at(X+a*ca_-c*sa_,Y+a*sa_+c*ca_,h+z));A=[(-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2)];F=[]
    for i in range(4):
        (a,c),(a2,c2)=A[i],A[(i+1)%4];nx,ny=(c2-c),-(a2-a);nX,nY=nx*ca_-ny*sa_,nx*sa_+ny*ca_;F.append((math.hypot(X+(a+a2)/2*ca_-(c+c2)/2*sa_,Y+(a+a2)/2*sa_+(c+c2)/2*ca_),nX*X+nY*Y<0,(a,c,a2,c2),max(.5,min(1.15,.74+.45*(nX*math.sin(SUN)+nY*math.cos(SUN))/math.hypot(nX,nY)))))
    for _,front,(a,c,a2,c2),l in sorted(F,reverse=True):
        n_=math.hypot(a2-a,c2-c);l=l if front else max(.55,l*.85);q=lambda u,z:P3(a+(a2-a)*u,c+(c2-c)*u,z);gable=n_<dp+1;N=22;tops=[(k/N,ht+random.uniform(-.35,.25)+(dp*.42*(1-abs(k/N*2-1))-random.uniform(0,.5) if gable else 0)) for k in range(N+1)]
        lay=Image.new('RGBA',big.size,(0,0,0,0));L_=ImageDraw.Draw(lay);L_.polygon([q(0,-1),q(1,-1)]+[q(u,z) for u,z in reversed(tops)],fill=haz((104,98,90),d,l)+(255,))
        for k in range(int(n_*20)):
            u,z=random.random(),random.uniform(0,ht);e=.7/n_;L_.polygon([q(min(1,u+k_),z+o_) for k_,o_ in ((0,-.2),(e,-.2),(e,.2),(0,.2))],fill=haz(random.choice([(120,114,104),(88,82,76),(112,108,92),(98,100,80)]),d,l*random.uniform(.8,1.2))+(170,))
        for u in ([.5] if gable else [.1,.28,.46,.64,.82]):
            g=(1.7 if gable else 1.0)/n_;z0,z1=(1.6,ht*.86) if gable else (2.0,ht*.72);arch=[(-g,z0),(g,z0),(g,z1),(g*.62,z1+(1.2 if gable else .8)),(0,z1+(1.9 if gable else 1.3)),(-g*.62,z1+(1.2 if gable else .8)),(-g,z1)];pts=[q(u+k_,z) for k_,z in arch]
            L_.polygon(pts,fill=(0,0,0,0));L_.line(pts+[pts[0]],fill=haz((146,138,122),d,l)+(255,),width=max(1,int(.3*m)))
        L_.line([q(u,z) for u,z in tops],fill=haz((128,132,92),d,l)+(255,),width=max(1,int(.28*m)));big.paste(lay,(0,0),lay)
def boat(X,Y,l,col):  # drawn up on the shore: sharp at both ends, like the old ships
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>.4:return
    u=l*m/2;D.polygon([(x-u*1.08,y-.95*m),(x-u*.7,y-.52*m),(x,y-.42*m),(x+u*.7,y-.52*m),(x+u*1.08,y-.95*m),(x+u*.66,y-.06*m),(x,y),(x-u*.66,y-.06*m)],fill=haz(col,d)+(255,));D.line([(x-u*1.08,y-.95*m),(x-u*.7,y-.54*m),(x,y-.44*m),(x+u*.7,y-.54*m),(x+u*1.08,y-.95*m)],fill=haz((178,168,146),d)+(255,),width=max(1,int(.1*m)))
T=[]
TURF_,SLATE,TAR,WHITE=(98,116,58),(54,56,62),(44,41,40),(206,204,196)
HOUSES=[(-26,-30,9,TURF_,TAR,.12),(-44,-44,11,TURF_,TAR,-.1),(-62,-22,10,TURF_,TAR,.2),(-70,-46,8,TURF_,TAR,0),(-96,-2,12,TURF_,TAR,.1),(-86,20,9,SLATE,WHITE,.2),(80,-22,11,TURF_,TAR,-.1),(104,-44,9,TURF_,TAR,.1),(128,-20,12,TURF_,TAR,0),(166,-46,9,SLATE,WHITE,-.1),(38,2,12,TURF_,TAR,.05),(66,20,9,TURF_,TAR,.3),(-46,10,10,TURF_,TAR,-.2),(210,-30,10,TURF_,TAR,.1),(-20,-62,6,TURF_,TAR,1.5),(-29,-64,6,TURF_,TAR,1.5),(-112,44,10,TURF_,TAR,.3)]
for X,Y,w,rf,wl,tu in HOUSES:T.append((math.hypot(X,Y),house,(X,Y,w,5.8,3.0 if w>7 else 2.2,rf,wl,tu)))
T.append((math.hypot(44,-38),ruin,(44,-37,25,10.5,8.4,.05)));T.append((71,house,(25,-60,17,7,3.6,SLATE,WHITE,.05)))
for q in ([(-14,-24),(-34,-22),(-54,-34)],[(-76,-34),(-52,0),(-60,60)],[(60,-14),(100,-8),(150,-6),(260,-20)],[(17,-54),(17,-68),(36,-69),(37,-54)],[(-190,190),(-150,140),(-90,118),(-20,118),(110,112),(260,100),(430,80)],[(14,30),(40,60),(46,114)],[(-24,30),(-40,70),(-44,114)]):T.append((min(math.hypot(*p) for p in q)+(20 if len(q)<5 else 0),wall,(q,)))
for X,Y,l,c in ((-12,-66,6,(70,58,46)),(-38,-65,6.5,(120,70,52)),(-47,-64,5,(66,84,96)),(3,-67,6,(84,72,56))):T.append((math.hypot(X,Y),boat,(X,Y,l,c)))
for k in range(110):
    b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(24),math.log(1000)));X,Y=d*math.sin(b),d*math.cos(b);c=hills(np.array([X]),np.array([Y]))[1][0]
    if c>8 and not(8<X<70 and Y<-20) and (c>200 or k%2):T.append((d,beast,(X,Y,1.5,random.choice([(204,198,180),(198,190,170),(92,78,64),(60,52,48)]),k)))
for d,fn,a in sorted(T,key=lambda q:-q[0]):
    MID[0]=None;fn(*a);MID[0]=None
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([176,172,160.])*.04+g[...,None]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(DEST,quality=78,optimize=True,progressive=True)
print(W,H,'top',a[:4].mean((0,1)).round())
