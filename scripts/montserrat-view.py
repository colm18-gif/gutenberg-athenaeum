#!/usr/bin/env python3
"""Paints the view south from the verandah of the house on Montserrat (assets/pictures/montserrat-view.jpg) for montserrat-room.js, and what
glows in it, alone on black (montserrat-glow.jpg), which the room lays over the picture and lets breathe. Run by hand:
  python3 -I scripts/montserrat-view.py [width, 4096] [where to put them]
As scripts/norfolk-view.py: a height map washed in like a watercolour, this one by moonlight. Only the south can be seen from the house, so the
picture runs from `A0` to `A1` degrees (by the south; east is on its left); its top is .6 up and its foot .4 down for every metre out. The
Soufriere Hills are after the photograph that hangs in the room, the lie of the island after the chart of 1869: the forested Centre
Hills in front, the dome with Chances Peak to its right, the ash running west to the sea where Plymouth was, the plume going west on the
trade wind. Distances are drawn in. The moon is low in the west-south-west. `near` is the ground about the house: montserrat-room.js (`bankY`)
has it too, and `GLOW` (degrees, and rows of 896) is where the room lays the glow."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=4096 if len(sys.argv)<2 else int(sys.argv[1]);DEST='assets/pictures' if len(sys.argv)<3 else sys.argv[2];K=OUT/4096;W,H=OUT,int(896*K);HZ=.6*H;PX=H*1.0
A0,A1=72,288;GLOW=(164,202,300,560);EYE=1.72;SEA=-215.;P=np.random.default_rng(1995).random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));C_=lambda *c:np.array(c,float);lerp=lambda a,b,t:a+(b-a)*t[...,None]
MOON=(math.radians(243),.27)  # where the moon stands: its bearing, and how high
def near(x,y):  # x east, y north, in metres from the middle of the verandah's edge
    return -.7-.07*np.maximum(-y-1,0)-.13*np.maximum(-y-9,0)-.03*np.maximum(np.abs(x)-6,0)
DX,DY=40.,-3500.
def polar(x,y):return np.hypot(x-DX,y-DY),np.arctan2(x-DX,y-DY)  # from the dome: how far, and which way (0 is towards the house, less is west)
def coast(x,y):  # how far inside the shore
    w=1450+.12*np.maximum(-y,0)+330*np.exp(-((y+2700)/600)**2)-.62*np.maximum(-y-3300,0)+150*fbm(y/800,1+0*x,3);e=1650+.2*np.maximum(-y,0)-.7*np.maximum(-y-3600,0)+170*fbm(y/700,8+0*x,3)
    return np.minimum(np.minimum(x+w,e-x),(y+6000)*.8)
def volcano(x,y):
    r,a=polar(x,y);w=r*(1+.1*fbm(np.cos(a)*1.6+4,np.sin(a)*1.6,3));gul=np.abs(vn(a*5.2+.5*fbm(r/700,a,3),r/2600+3))**.7;fine=np.abs(vn(a*15+fbm(r/300,a*2,3),r/1500+9))**.8
    cone=760*np.maximum(1-w/2750,0)**1.6;mid=smooth(150,600,r)*smooth(2700,1100,r);cone=cone-mid*(105*(1-gul)+42*(1-fine))*.9
    dome=215*np.maximum(1-(np.hypot((x-DX)/1.15,y-DY)/380)**2.2,0)**.75*(1+.2*fbm(x/60,y/60,4))+60*np.exp(-(((x-DX+150)/50)**2+((y-DY-60)/70)**2))
    s2=lambda X,Y,h,R:h*np.maximum(1-np.hypot(x-X,y-Y)/R*(1+.16*fbm(x/200+X,y/200,3)),0)**1.25*(1-.2*(1-np.abs(vn(np.arctan2(x-X,y-Y)*4.4,.3+0*x))**.7))
    return np.maximum(np.maximum(cone+dome,s2(-640,-3420,730,1600)),np.maximum(s2(-1130,-3700,500,1400),s2(860,-3900,520,1600)))
def forest(x,y):  # the Centre Hills: spurs running down from a crest across the way, lowest in the middle
    q=(y+1500)/620+.35*fbm(x/600,3+0*y,3);crest=np.exp(-q*q)*(52+165*smooth(200,1300,np.abs(x+100))+60*fbm(x/420,7+0*y,4));spur=np.abs(vn(x/230+.25*fbm(y/500,x/900,3),y/1500))**.8
    return crest*(.55+.6*spur)+45*fbm(x/300,y/300,4)
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y);base=SEA+185*(1-np.exp(-np.maximum(s,0)/420))+20*fbm(x/260,y/260,3)
    h=np.maximum(base+forest(x,y)*smooth(0,500,s),SEA+volcano(x,y)*smooth(0,260,s)+18*smooth(0,60,s))
    k=smooth(620,1300,r);h=np.minimum(h,-3-.052*r)*(1-k)+h*k;c=smooth(26,260,r);h=near(x,y)*(1-c)+h*c
    wood=smooth(110,240,r)*(polar(x,y)[0]>1750);h=h+wood*(6*np.abs(vn(x/11,y/11))+3.4*np.abs(vn(x/4.6,y/4.6)))*smooth(20,60,s)
    return np.where(s>0,SEA+(h-SEA)*np.clip(s/14,0,1)**.5,SEA+np.maximum(s,-40)*.1)
az=np.radians(np.linspace(A0,A1,W,endpoint=False));sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(2.6,1000,400),np.geomspace(1006,8200,520),np.geomspace(8400,60000,24)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca) if r<8300 else SEA+0*sa,SEA)-EYE)/r
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX;hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),2.6),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-MOON[0])))[None,:];v=np.maximum(slope,0)[:,None];A=az[None,:]
# --- the sky: a clear night a little before dawn, small cloud going by on the trade wind ---
md=np.hypot(off,(v-MOON[1])*1.05);moonlit=np.exp(-(md/.75)**2)
sky=lerp(C_(84,100,126)+0*A[...,None]*v[...,None],C_(44,58,88),smooth(0,.3,v)+0*A);sky=lerp(sky,C_(27,37,64),smooth(.22,.58,v)+0*A);sky=lerp(sky,C_(120,130,144),.55*moonlit)
rng=np.random.default_rng(7);stars=np.zeros((H,W));n=int(2300*K*K+300);yy=(rng.random(n)**.9*HZ*.97).astype(int);xx=rng.integers(0,W-1,n);b=rng.random(n)**5;stars[yy,xx]=.5+.5*b
for y0,x0,b0 in zip(yy,xx,b):
    if b0>.35 and 0<y0<H-1 and 0<x0<W-1:
        for a,c in ((0,1),(1,0),(0,-1),(-1,0)):stars[y0+a,x0+c]=max(stars[y0+a,x0+c],.42*b0)
milk=smooth(.1,.6,1-np.abs((A-math.radians(128))*1.0-(v-.2)*1.5)/.5+1.0*fbm(A*7,v*7,4))*.09
sky=lerp(sky,C_(128,140,164),milk*(1-moonlit));sky=lerp(sky,C_(226,226,214),np.clip(stars,0,1)*smooth(.02,.16,v)*(1-.8*moonlit)*.95)
puff=fbm(A*5.2+2,v*15+3,5)+.34*fbm(A*17,v*44,4);body=smooth(.03,.3,puff+.12-np.abs(v-.1)*1.7)*smooth(.01,.05,v);edge=smooth(-.12,.3,fbm(A*5.2+2.07,v*15+2.8,5)-puff+.1)
cl=lerp(C_(66,78,102)+0*sky,C_(148,154,162),edge*(.45+.55*np.exp(-(off/1.3)**2)));sky=lerp(sky,cl,body*.72)
disc=smooth(.0275,.0245,md);sky=lerp(sky,C_(196,196,178),.5*np.exp(-(md/.06)**2)+.25*np.exp(-(md/.16)**2));sky=lerp(sky,C_(238,234,212)*(1-.1*smooth(-.05,.4,fbm(A*70,v*70,3)))[...,None],disc)
# --- the plume: out of the dome and away west, lit by the moon above and by the dome below ---
DA=math.pi-math.atan2(DX,-DY);top_=(SEA+960-EYE)/math.hypot(DX,DY);u=A-DA;up=np.maximum(u,0);mid=top_+.03+.2*(1-np.exp(-(up/.24)**.8))+.03*np.sin(up*5);wd=.028+.17*up**.72
bil=fbm(A*9-v*5,v*13+5,5)+.45*np.abs(fbm(A*24-v*12,v*32,4));pl=smooth(1.15,.2,np.abs(v-mid)/wd-1.25*bil+.14)*smooth(-.022,.02,u+.03*bil)*np.exp(-up/.85)*smooth(top_-.02,top_+.01,v+.4*up);lum=smooth(-.35,.5,fbm(A*9-v*5+.09,v*13+5.12,5)-bil*.6+.9*(v-mid)/wd)
sky=lerp(sky,lerp(C_(70,74,90)+0*sky,C_(160,160,158),np.clip(lum*(.55+.5*up/.5),0,1)),np.clip(pl*.88,0,1))
# --- the land by moonlight ---
e=np.maximum(r*.0026,.2);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);L=C_(math.sin(MOON[0]),math.cos(MOON[0]),.62);L/=np.linalg.norm(L)
lit=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,1);steep=1-n;s=coast(x,y);vr,va=polar(x,y);g1=fbm(x/90,y/90,4);g2=vn(x/(r*.012+.05),y/(r*.012+.05));g3=vn(x/(r*.004+.02),y/(r*.004+.02))
green=lerp(C_(56,74,68)+0*x[...,None],C_(74,90,74),smooth(-.2,.5,g1))
tongue=np.exp(-((va+1.15+.12*fbm(vr/500,2+0*x,3))/.36)**2)+np.exp(-((va-1.25)/.3)**2);ash=smooth(1950,1500,vr+380*fbm(x/420,y/420,4)-1500*tongue)*(y<-1750)
ashc=lerp(C_(112,108,104)+0*x[...,None],C_(152,148,140),smooth(-.3,.4,fbm(va*9,vr/900,4)));ashc=lerp(ashc,C_(78,74,74),smooth(.3,.6,steep)*.8);col=lerp(green,ashc,ash)
col=lerp(col,C_(120,118,108),smooth(30,8,s)*(vr>2200)*.6);turf=smooth(40,16,r);col=lerp(col,C_(52,68,58)*(1+.22*vn(az[None,:]*W/2.6,r*3.1)+.2*g1)[...,None],turf*.8)
tone=(.2+1.12*lit**1.15)*(1+.2*g2*smooth(1800,60,r))*(1+.13*g3*smooth(700,8,r));col=col*tone[...,None]*lerp(C_(1.02,1.0,.93)+0*x[...,None],C_(.62,.8,1.2),smooth(.6,.12,lit))
# mist lying in the valleys behind the first ridges
mist=smooth(1300,1900,r)*smooth(3000,2400,r)*smooth(50,-60,h0+90+60*fbm(x/500,y/300,3))*(vr>900);col=lerp(col,C_(116,126,142),mist*.5)
# --- the sea ---
sea=(s<=0)&(h0<=SEA+.3);sl=np.maximum(-slope,1e-4)[:,None];swell=vn(x/(22+r*.03),y/(9+r*.011));chop=vn(x/(4+r*.01)+7,y/(1.8+r*.0036));wat=lerp(C_(30,44,66)+0*x[...,None],C_(82,98,122),np.clip(np.exp(-sl/.05)*.9+.12*swell+.08*chop,0,1))
road=np.exp(-(off/(.045+.75*sl))**2)*smooth(-.4,.5,swell*.55+chop*.85);wat=lerp(wat,C_(212,208,186),np.clip(road,0,1)*.8);wat=lerp(wat,C_(150,158,162),smooth(-26,-2,s+9*vn(x/40,y/40))*smooth(-.3,.4,vn(x/30,y/30))*.55)
hz=(1-np.exp(-(r/12500)**1.1))*np.where(sea,.2,1.);air=lerp(C_(84,100,126)+0*x[...,None],C_(112,122,138),np.exp(-(off/.8)**2)+0*x);lr=np.log(r);ed=np.zeros((H,W));ed[1:]=np.clip(lr[:-1]-lr[1:],0,.6);ed=np.where(land_&~sea,ed,0);ed=np.maximum(ed,np.roll(ed,1,0)*.6)
col=np.where(sea[...,None],wat,col);col=lerp(col,air,np.clip(hz,0,1))*(1-.4*np.clip(ed*2,0,1)*(1-hz))[...,None];im=np.where(land_[...,None],col,sky)
# --- what glows: cracks in the dome, rock falling from it down the gullies, and the under side of the plume ---
vol=land_&~sea&(vr<2600)&(y>DY-420);G=np.zeros((H,W));crk=smooth(.1,.015,np.abs(fbm(x/75+3,h0/60,4)))*smooth(430,170,vr)*smooth(.0,.35,fbm(x/160,h0/130+4,3)+.28);G=np.where(vol,np.maximum(G,crk*.85),G)
for k,(a0,wd_,far,b0) in enumerate(((-.62,.03,1000,.8),(-.3,.018,760,.6),(-.07,.034,1500,1.),(.16,.016,620,.5),(.42,.026,1180,.8),(.74,.014,700,.5))):
    path=a0+.17*fbm(vr/330+k*7,k+0*x,4);w=wd_*(260/np.maximum(vr,120))**.72;st=np.exp(-((va-path)/w)**2)*smooth(far,far*.35,vr)*(.35+.65*smooth(-.25,.35,vn(vr/38+k*5,va*30)))*b0;G=np.where(vol,np.maximum(G,st*.9),G)
gi=Image.fromarray(np.clip(G*255,0,255).astype(np.uint8));bl=lambda q:np.asarray(gi.filter(ImageFilter.GaussianBlur(q*K))).astype(float)/255
under=np.where(land_,0,pl)*np.exp(-np.hypot(u*3.0,(v-top_-.02)*4.2)/.42)*(.5+.6*lum*0+.5*smooth(.4,-.5,(v-mid)/wd));haze=np.where(land_,.35,1)*np.exp(-np.hypot(u*2.2,(v-top_+.01)*3.)/.13)*.3
hot=np.clip(G,0,1);soft=np.clip(bl(3)*1.0+bl(10)*1.5+bl(30)*1.3,0,1)
glow=hot[...,None]*C_(235,150,70)+(hot**3)[...,None]*C_(40,80,70)+soft[...,None]*C_(170,58,18)+(under+haze)[...,None]*C_(205,92,42);D0=glow
im=np.clip(im+.55*glow,0,255)
# --- trees, palms and the houses of the north with their lamps lit, painted over at twice the size, from the furthest in ---
Z=2;big=Image.fromarray(im.astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA');random.seed(1768)
def place(b,d):
    h=float(land(np.array([d*math.sin(b)]),np.array([d*math.cos(b)]))[0]);c=min(W-1,max(0,int((math.degrees(b)-A0)/(A1-A0)*W)));k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d;return (math.degrees(b)-A0)/(A1-A0)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t
def haz(c,d,s=1.0):q=1-math.exp(-(d/9000)**1.05);return tuple(int(min(255,max(0,c[i]*s*(1-q)+(88,102,124)[i]*q))) for i in range(3))
WARM=lambda b,a:1.6 if a*(math.cos(b)*math.sin(MOON[0])-math.sin(b)*math.cos(MOON[0]))>0 else .75
def tree(b,d,ht,seed):
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.6:return
    q=random.Random(seed);base=q.choice([(34,48,40),(42,56,44),(28,42,40),(50,60,46)]);D.line((x,y,x,y-ht*.5*m),fill=haz((40,40,40),d)+(255,),width=max(1,int(.2*m)));n=int(24+min(3400,(m*ht)*(4.2+m*ht*.012)));C=[(q.gauss(0,.26)*ht,ht*q.uniform(.42,.86)) for k in range(9)]
    for k in range(n):
        cx,cy=q.choice(C);a=q.gauss(0,.095)*ht;u=q.gauss(0,.07)*ht;f=k/n;w=max(.8,min(m*ht*q.uniform(.012,.03),(4.6+3*q.random())*K)*(1.5-f*.7));l=(.45+.62*f)*(WARM(b,a+cx*.6) if q.random()<.3+.4*f else .8)*(1.2 if u>0 else .8);X=x+(cx+a)*m;Y=y-(cy+u)*m;D.ellipse((X-w,Y-w*.62,X+w,Y+w*.62),fill=haz(base,d,l)+(240,))
def palm(b,d,ht,seed):
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.6:return
    q=random.Random(seed);lean=q.uniform(-.25,.05)*ht;P_=[(x+lean*m*(t/8)**1.8,y-ht*m*t/8) for t in range(9)]
    for i in range(8):D.line(P_[i]+P_[i+1],fill=haz((58,60,62),d,q.uniform(.75,1.15))+(255,),width=max(1,int(m*(.34-.02*i))))
    X,Y=P_[-1];n=17
    for k in range(n):
        a=k/n*2*math.pi+q.uniform(-.15,.15);L_=q.uniform(2.3,3.0)*m;up=q.uniform(.1,.75);Q=[(X+math.cos(a)*L_*t/7-.1*L_*(t/7)**2,Y-(math.sin(a)*.22+up)*L_*t/7+L_*(.62+.25*up)*(t/7)**2) for t in range(8)];c=haz(q.choice([(44,60,48),(56,70,52),(36,52,46)]),d,WARM(b,math.cos(a))*q.uniform(.7,1.05))+(255,)
        for i in range(7):D.line(Q[i]+Q[i+1],fill=c,width=max(1,int(m*.06)))
        if m>2.2:
            for i in range(1,21):
                f=i/20.5;j=min(6,int(f*7));g_=f*7-j;px=Q[j][0]+(Q[j+1][0]-Q[j][0])*g_;py=Q[j][1]+(Q[j+1][1]-Q[j][1])*g_;l=(.16+.75*math.sin(math.pi*(.15+.8*f)))*m*.85
                for e in (-1,1):D.line((px,py,px+math.cos(a)*l*.45+e*l*.16,py+l*q.uniform(.55,.9)),fill=c,width=max(1,int(m*.07)))
def house(b,d,w,seed):  # boards, a hipped roof with the moon on it, and a lamp in the window
    x,y,m,h,hid=place(b,d);q=random.Random(seed)
    if hid*d>1.5:return
    y+=.3*m;ht=2.9;wall=q.choice([(74,84,92),(86,84,80),(64,82,82)]);side=1 if math.sin(MOON[0]-b)>0 else -1;p=lambda a,z:(x+a*m,y-z*m)
    D.polygon([p(-w/2,-1),p(w/2,-1),p(w/2,ht),p(-w/2,ht)],fill=haz(wall,d,.62)+(255,))
    for k in range(3):
        a=(-.3+.3*k)*w;on=q.random()<.55;z0,z1=(0,2.1) if k==1 else (.9,2.1)
        if on:
            for g,al in ((5,16),(3.2,30),(1.9,54)):D.ellipse((x+(a-g*.5)*m,y-(1.5+g*.42)*m,x+(a+g*.5)*m,y-(1.5-g*.42)*m),fill=(255,176,84,al))
        D.polygon([p(a-.42,z0),p(a+.42,z0),p(a+.42,z1),p(a-.42,z1)],fill=((255,204,122) if on else haz((26,32,42),d))+(255,))
        if on:D.line([p(a,z0),p(a,z1)],fill=(150,96,52,255),width=max(1,int(.08*m)))
    D.polygon([p(-w/2-.5,ht-.1),p(w/2+.5,ht-.1),p(w*.24,ht+1.7),p(-w*.24,ht+1.7)],fill=haz((104,112,122),d,.95)+(255,));D.polygon([p(side*(w/2+.5),ht-.1),p(side*w*.24,ht+1.7),p(side*w*.1,ht-.1)],fill=haz((128,136,142),d,1.1)+(150,))
T=[];HOMES=((84,150),(92,230),(97,310),(104,190),(110,420),(116,560),(122,300),(131,620),(143,520),(151,700),(207,680),(215,520),(228,640),(236,560),(244,400),(251,300),(258,430),(263,170),(270,280),(277,210))
clear=lambda X,Y:not any(abs(math.degrees(math.atan2(X,Y))%360-b)<3.4 and math.hypot(X,Y)<d for b,d in HOMES)
def grow(fn,n,a,b_,lo,hi,keep=lambda X,Y:True):
    k=0
    while k<n:
        b=math.radians(random.uniform(A0-2,A1+2));d=math.exp(random.uniform(math.log(a),math.log(b_)));X,Y=d*math.sin(b),d*math.cos(b);k+=1
        if coast(np.array([X]),np.array([Y]))[0]>30 and keep(X,Y) and clear(X,Y):T.append((d,fn,b,random.uniform(lo,hi)))
WEST=lambda X,Y:225<math.degrees(math.atan2(X,Y))%360<262;open_=lambda X,Y:not(-60<X<75 and Y<0 and math.hypot(X,Y)<130) and not(WEST(X,Y) and math.hypot(X,Y)<260)  # the ground falls clear before the house
grow(tree,2300,130,1100,6,11,lambda X,Y:not WEST(X,Y) or math.hypot(X,Y)>330 and random.random()<.6);grow(tree,420,34,130,5,10,open_);grow(palm,46,45,300,8,13,open_)
for b,d in HOMES:T.append((d-6,house,math.radians(b),random.uniform(8,11)))
for k,(d,fn,b,ht) in enumerate(sorted(T,key=lambda q:-q[0])):fn(b,d,ht,k)
# the roofs and walls of Plymouth, standing out of the ash, with no light in any of them
for k in range(90):
    a=-1.15+random.gauss(0,.13);d=random.uniform(1500,2050);X,Y=DX+d*math.sin(a),DY+d*math.cos(a)
    if coast(np.array([X]),np.array([Y]))[0]<20:continue
    b=math.atan2(X,Y)%(2*math.pi);x_,y_,m,h,hid=place(b,math.hypot(X,Y))
    if hid*math.hypot(X,Y)<4:w=random.uniform(6,13)*m;t=random.uniform(4,8)*m;D.rectangle((x_-w/2,y_-t,x_+w/2,y_),fill=random.choice([(138,138,134),(116,118,120),(90,92,98)])+(200,));D.line((x_-w/2,y_-t,x_+w/2,y_-t),fill=(176,176,166,190),width=1)
def paper(im):
    a=np.asarray(im).astype(float);h_,w_=a.shape[:2];yy,xx=np.mgrid[0:h_,0:w_];g=fbm(xx/2.6/K,yy/2.6/K,3)*4+fbm(xx/46/K,yy/46/K,3)*4;return Image.fromarray(np.clip(a*.97+C_(120,124,134)*.03+g[...,None],0,255).astype(np.uint8))
im=paper(big.resize((W,H),Image.LANCZOS));im.save(DEST+'/montserrat-view.jpg',quality=78,optimize=True,progressive=True)
a,b,t,f_=GLOW;cut=lambda q:round((q-A0)/(A1-A0)*W);g=Image.fromarray(np.clip(D0*.8,0,255).astype(np.uint8)).crop((cut(a),round(t*K),cut(b),round(f_*K)));ga=np.asarray(g).astype(float);hh,ww=ga.shape[:2];ex=np.minimum(np.arange(ww),np.arange(ww)[::-1])/ww;ey=np.minimum(np.arange(hh),np.arange(hh)[::-1])/hh
ga=ga*smooth(0,.1,ex)[None,:,None]*smooth(0,.1,ey)[:,None,None];Image.fromarray(np.clip(ga-3,0,255).astype(np.uint8)).save(DEST+'/montserrat-glow.jpg',quality=80,optimize=True,progressive=True)
p=np.asarray(im).astype(float);print(W,H,'top',p[:4].mean((0,1)).round(),'foot',p[-30:].mean((0,1)).round())
