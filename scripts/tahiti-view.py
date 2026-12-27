#!/usr/bin/env python3
"""Paints the view all round the beach at Matavai Bay (assets/pictures/tahiti-view.jpg) for tahiti-island.js. Run by hand:
  python3 scripts/tahiti-view.py [width, 6144] [file]
As scripts/galapagos-view.py: the land is a height map, seen from the beach and washed in, here with William Hodges's evening of
1773 in mind (it hangs in the fare): dark wooded slopes with the last light on their edges. Behind are the steep green ridges of
the island with cloud on the highest; to the east a wooded headland; to the west a low point with palms, and Moorea, with the
sun going down behind it; the reef across the bay, a ship at anchor and canoes under sail. The picture runs north, east, south,
west; its top is .6 up and its foot .4 down for every metre out."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);FILE='assets/pictures/tahiti-view.jpg' if len(sys.argv)<3 else sys.argv[2];K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
EYE=1.72;rng=np.random.default_rng(69);random.seed(1769)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SEA=-.25;SUN=math.pi+1.12;UP=1.6/24  # the sun as tahiti-island.js has it (SUN: az, up, r)
# Moorea's peaks: bearing, distance, height, breadth
PEAKS=[(229,17500,420,2600),(234,18000,760,1900),(237.5,17200,900,1500),(241,18500,1180,1500),(244.5,17600,820,1300),(247.6,18200,1060,1350),(250.5,17500,880,1500),(255,18000,560,2300),(260,17800,240,2200)]
def coast(x,y):  # how far inside the shore, in metres
    e=np.maximum(x-15,0);w=np.maximum(-x-15,0)
    line=-5.3-.02*np.minimum(e,60)-.62*np.maximum(np.minimum(e,480)-60,0)-.05*np.minimum(w,60)-.16*np.maximum(np.minimum(w,260)-60,0)+1.6*vn(x/23,x*0+3)*smooth(14,40,np.abs(x))+15*vn(x/95,x*0+8)*smooth(60,200,np.abs(x))
    end=np.minimum(560-x,x+300)+5*np.maximum(y-40,0)  # the headland and the point end
    return np.minimum(y-line,end*.8+14*vn(y/40,y*0+5))
ridge=lambda x,y,n=4:1-np.abs(np.clip(2.1*fbm(x,y,n),-1,1))
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y);wx=x+130*vn(x/420,y/420);wy=y+130*vn(x/420+7,y/420)
    h=SEA+np.where(s>0,.3*smooth(0,4,s)+1.1*smooth(8,40,s)+.012*np.maximum(s-40,0),s*.12)
    head=0;back=smooth(120,900,s)*smooth(60,700,y+.25*np.abs(x));high=smooth(700,3600,s)*smooth(300,2600,y+.12*np.abs(x))
    flute=ridge(wx/330,wy/1250+3,4)**1.5;big=ridge(wx/1500+5,wy/2600+1,3)**1.3;up=back*(70+250*flute*(.35+.8*big))+high*(180+1250*big*(.45+.65*flute))
    head=smooth(110,330,x)*smooth(0,120,s)*(24+92*smooth(130,380,x)*(1-.8*smooth(330,560,x)))*(.7+.5*ridge(x/120,y/210,3))
    h=np.where(s>0,h+np.maximum(up*(.5+.9*np.exp(-((np.arctan2(x,y)+.35)/.42)**2)+.3*np.exp(-((np.arctan2(x,y)-.75)/.3)**2)),head),h)
    wood=smooth(14,34,s)*smooth(14,40,r);h=np.where(s>0,h+wood*(1.5+5.5*smooth(60,160,r))*(.55+.75*vn(x/(5+r*.004),y/(5+r*.004))+.35*vn(x/(1.9+r*.002),y/(1.9+r*.002))),h)
    far=(r>300)&(y>0);a=.1*r;h=np.where(far&(h>a),a+(h-a)*.8,h);a,b=.46*r,.1*r;h=np.where(far&(h>a),a+b*(1-np.exp(-np.maximum(h-a,0)/np.maximum(b,1))),h)  # every peak ends inside the picture
    for b,d,t,w in PEAKS:
        cx,cy=d*math.sin(math.radians(b)),d*math.cos(math.radians(b));q=np.hypot(x-cx,y-cy)/w;h=np.maximum(h,-4+t*np.maximum(1-q*(1+.35*fbm(x/700+b,y/700,4)),0)**1.15*(.8+.35*ridge(x/900,y/900,3)))
    return h
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(4.2,300,520),np.geomspace(303,6000,460),np.geomspace(6100,24000,130)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca),SEA)-EYE)/r
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),4.2),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky: a long low evening, bars of cloud over the sea, the sun under them ---
v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:]
low,mid,high=np.array([226,182,136.]),np.array([186,160,146.]),np.array([104,112,134.]);sky=low+(mid-low)*smooth(-.02,.2,v)[...,None];sky=sky+(high-sky)*smooth(.12,.56,v)[...,None]
sky=sky+(np.array([172,150,156.])-sky)*(.75*(1-np.exp(-(off/1.15)**2))*smooth(.34,0,v))[...,None]
cl=fbm(per(2.2,20)+0*v,np.cos(az)[None,:]*2.2+v*9+40,5);cl2=fbm(per(7,60),np.cos(az)[None,:]*7+v*24,4)
bar=smooth(.0,.4,cl+.36*cl2)*np.clip(1.1-v*1.2,0,1);sunny=np.exp(-(off/.85)**2-(v/.4)**2);dark=np.array([122,112,126.])+(np.array([170,116,92.])-np.array([122,112,126.]))*sunny[...,None];sky=sky+(dark-sky)*(bar*.62)[...,None]
rim=smooth(-.02,.12,cl+.36*cl2)*smooth(.3,.1,cl+.36*cl2);sky=sky+(np.array([250,200,146.])-sky)*(rim*.6*np.exp(-(off/1.0)**2)*smooth(.52,.05,v))[...,None]
d=np.hypot(off,(v-UP)*1.0);sky=sky+(np.array([252,210,142.])-sky)*(.85*np.exp(-(d/.13)**2)+.36*np.exp(-(d/.5)**2))[...,None];disc=smooth(.0245,.0215,d);sky=sky+(np.array([255,238,196.])-sky)*disc[...,None]
TOP=np.array([92,100,122.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.004,.12);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.94,math.cos(SUN)*.94,.36]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n;s=coast(x,y)
g1=fbm(x/90,y/90,4);g2=fbm(x/9,y/9,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
leaf,deep,gold,fern,sand=[np.array(c,float) for c in ([74,88,50],[42,58,40],[128,112,56],[98,106,60],[60,55,52])]
col=leaf+(deep-leaf)*smooth(-.25,.3,g1+.5*g2)[...,None];col=col+(fern-col)*(smooth(.1,.4,fbm(x/210+4,y/210,4))*smooth(250,900,r)*.75)[...,None];near_head=smooth(60,300,x)*smooth(900,600,r);col=col*(1-.42*near_head)[...,None];col=col+(gold-col)*(smooth(.15,.55,g2+.5*g3)*.4*smooth(.3,.8,lit))[...,None]
beach=smooth(13,8,s+3*g2)*smooth(-1,0,s)*smooth(900,300,r);col=col+(sand*(1+.12*g3)[...,None]-col)*beach[...,None]
grass=smooth(8,13,s+3*g2)*smooth(34,24,s);col=col+(np.array([92,94,52.])*(1+.2*g3)[...,None]-col)*(grass*.8)[...,None]
tone=(.36+1.12*lit)*(1+.16*g3*smooth(1500,60,r))*(1+.1*g4*smooth(400,8,r));col=col*tone[...,None]*(np.array([1.06,.99,.9])+(np.array([.8,.95,1.16])-np.array([1.06,.99,.9]))*smooth(.5,.12,lit)[...,None])
# --- the sea: it takes the sky's colour further out, and the sun's road lies on it ---
sea=(s<=0)&(h0<=SEA+.02);sl=np.maximum(-slope,1e-4)[:,None];near=np.array([46,64,72.]);far=np.array([168,150,140.])-np.array([30,16,-14.])*(1-np.exp(-(off/1.1)**2))[...,None]
swell=vn(x/(.9+r*.055),y/(.35+r*.02));chop=vn(x/(.22+r*.02)+7,y/(.1+r*.007));glass=np.clip(np.exp(-sl/.055)+.2*swell*np.exp(-r/260)+.13*chop*smooth(700,20,r),0,1);water=near+(far-near)*glass[...,None]
road=np.exp(-(off/(.035+.35*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8+.55*np.exp(-sl/.03));water=water+(np.array([252,206,146.])-water)*(road*.82)[...,None]
shoal=smooth(-40,-6,s)*smooth(500,60,r);water=water+(np.array([82,106,104.])-water)*(shoal*.35)[...,None]
wash=smooth(-7,-.3,s+1.7*vn(x/2.3,y/2.3))*smooth(.02,.5,vn(x/.34+3,y/.2)*.6+.5*vn(x/1.4,s*2.2)+.12);water=water+(np.array([188,184,172.])-water)*(np.clip(wash,0,1)*.15*smooth(420,60,r))[...,None]
line=smooth(-2.6-r*.012,-.2,s);water=water+(np.array([176,170,156.])-water)*(line*.55*smooth(-.5,.4,g3))[...,None]
# the reef: a long line of surf across the bay, with the gap the ships came in by
ry=-430-60*np.sin(x/420)+22*vn(x/60,x*0+1);reef=np.exp(-((y-ry)/(48+18*g3))**2)*smooth(-900,-700,x)*smooth(620,520,x)*(1-np.exp(-((x-30)/70)**2));water=water+(np.array([226,208,186.])-water)*np.clip(reef*(.75+.5*vn(x/7,y/9)),0,1)[...,None]
col=np.where(sea[...,None],water,col)
hz=np.where(sea,.25*(1-np.exp(-(r/5200)**1.05)),.72*(1-np.exp(-(r/6000)**.9)));air=np.array([150,140,152.])+(np.array([196,144,122.])-np.array([150,140,152.]))*np.exp(-(off/.8)**2)[...,None];col=col+(air-col)*np.clip(hz,0,1)[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.3*np.clip(edge*2,0,1)*(1-hz))[...,None]
img=np.where(land_[...,None],col,sky)
bank=fbm(per(3.2,11),np.cos(az)[None,:]*3.2+v*7,5);cap=smooth(.02,.34,bank+.55*np.exp(-((v-.4-.05*vn(np.sin(az)*4+9,np.cos(az)*4))/.075)**2)-.22)*smooth(1.35,.7,np.abs(np.angle(np.exp(1j*(az+.15)))))[None,:]*smooth(.24,.36,v)*smooth(.56,.47,v)
under=smooth(-.3,.3,vn(np.sin(az)*9,np.cos(az)*9)[None,:]+(v-.4)*7);mist=np.array([126,124,142.])+(np.array([206,176,160.])-np.array([126,124,142.]))*under[...,None];img=img+(mist-img)*(np.clip(cap,0,1)*.9)[...,None]
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees and the ship, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
def place(b,d):
    X,Y=d*math.sin(b),d*math.cos(b);h=float(land(np.array([X]),np.array([Y]))[0]);c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    return (b/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/5200)**1.05))*.95;return tuple(int(min(255,max(0,c[i]*s*(1-q)+(176,158,140)[i]*q))) for i in range(3))
WARM=lambda b,a:1.18 if a*(math.cos(b)*math.sin(SUN)-math.sin(b)*math.cos(SUN))>0 else .8  # the light comes from the sun's side
def tree(b,d,ht,seed):  # breadfruit, mango, hibiscus: a rounded crown on a short trunk
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.6:return
    q=random.Random(seed);base=q.choice([(56,72,42),(70,82,44),(46,62,42),(82,88,48)]);D.line((x,y,x,y-ht*.5*m),fill=haz((70,58,48),d)+(255,),width=max(1,int(.2*m)))
    n=int(24+min(520,(m*ht)*4.2));C=[(q.gauss(0,.26)*ht,ht*q.uniform(.42,.86)) for k in range(9)]
    for k in range(n):
        cx,cy=q.choice(C);a=q.gauss(0,.095)*ht;u=q.gauss(0,.07)*ht;f=k/n;w=max(.8,m*ht*q.uniform(.012,.03)*(1.5-f*.7));l=(.42+.62*f)*(WARM(b,a+cx*.6) if q.random()<.4+.4*f else .86)*(1.06 if u>0 else .84);X=x+(cx+a)*m;Y=y-(cy+u)*m
        D.ellipse((X-w,Y-w*.62,X+w,Y+w*.62),fill=haz(base if k%17 or f<.6 else (112,100,54),d,l)+(240,))
def bushy(b,d,ht,seed):  # hibiscus and fern at the wood's edge
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.5:return
    q=random.Random(seed);base=q.choice([(60,74,42),(76,86,46),(50,66,40)])
    for k in range(int(10+min(160,m*ht*7))):
        X=x+q.gauss(0,.42)*ht*m;Y=y-abs(q.gauss(.2,.3))*ht*m;w=max(.8,.055*m*ht*q.uniform(.6,1.3));D.ellipse((X-w,Y-w*.7,X+w,Y+w*.7),fill=haz(base,d,q.uniform(.5,1.05))+(235,))
def palm(b,d,ht,seed):  # a coconut palm, leaning to the light
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.6:return
    q=random.Random(seed);lean=q.uniform(-.25,.25)*ht;P=[(x+lean*m*(t/8)**1.8,y-ht*m*t/8) for t in range(9)]
    for i in range(8):D.line(P[i]+P[i+1],fill=haz((96,82,68),d,q.uniform(.75,1.05))+(255,),width=max(1,int(m*(.34-.02*i))))
    X,Y=P[-1];n=17
    for k in range(n):
        a=k/n*2*math.pi+q.uniform(-.15,.15);L=q.uniform(2.3,3.0)*m;up=q.uniform(.1,.75);Q=[]
        for t in range(8):
            f=t/7;Q.append((X+math.cos(a)*L*f,Y-(math.sin(a)*.22+up)*L*f+L*(.62+.25*up)*f*f))
        c=haz(q.choice([(74,86,44),(94,98,50),(58,72,42)]),d,WARM(b,math.cos(a))*q.uniform(.7,1.0))+(255,)
        for i in range(7):D.line(Q[i]+Q[i+1],fill=c,width=max(1,int(m*.06)))
        if m>2.2:
            for i in range(1,21):
                f=i/20.5;j=min(6,int(f*7));g_=f*7-j;px=Q[j][0]+(Q[j+1][0]-Q[j][0])*g_;py=Q[j][1]+(Q[j+1][1]-Q[j][1])*g_;l=(.16+.75*math.sin(math.pi*(.15+.8*f)))*m*.85
                for e in (-1,1):D.line((px,py,px+math.cos(a)*l*.45+e*l*.16,py+l*q.uniform(.55,.9)),fill=c,width=max(1,int(m*.07)))
    for k in range(5):
        a=q.uniform(-.25,.25)*m;D.ellipse((X+a-.14*m,Y+.1*m,X+a+.14*m,Y+.4*m),fill=haz((92,78,44),d)+(255,))
def fare(b,d,w,seed):  # a house among the trees
    x,y,m,h,hid=place(b,d);y-=.1*m;q=random.Random(seed)
    D.rectangle((x-w*.42*m,y-2.0*m,x+w*.42*m,y),fill=haz((74,58,44),d)+(255,));D.rectangle((x-w*.1*m,y-1.7*m,x+w*.08*m,y),fill=haz((30,24,22),d)+(255,))
    D.polygon([(x-w*.55*m,y-1.8*m),(x-w*.36*m,y-3.9*m),(x+w*.36*m,y-3.9*m),(x+w*.55*m,y-1.8*m)],fill=haz((132,112,76),d)+(255,))
    for k in range(int(w*9)):
        u=q.uniform(-.5,.5);D.line((x+u*w*.75*m,y-3.85*m,x+u*w*1.08*m,y-1.75*m),fill=haz(q.choice([(110,92,62),(150,128,88),(96,80,54)]),d)+(170,),width=max(1,int(.05*m)))
def canoe(b,d,side,seed):  # a va'a with its tall sail
    x,y,m=b/(2*math.pi)*W*Z,(HZ+(EYE-SEA)/d*PX)*Z,PX*Z/d;q=random.Random(seed);p=lambda pts,c:D.polygon([(x+a*side*m,y-h*m) for a,h in pts],fill=c)
    for k in range(9):D.line((x-(2.4-k*.2)*m+q.uniform(-.4,.4)*m,y+(.15+.28*k)*m,x+(2.4-k*.2)*m,y+(.15+.28*k)*m),fill=(40,38,42,120-k*12),width=max(1,int(.1*m)))
    p([(-4,1.0),(-3.4,.35),(-2.5,0),(2.6,0),(3.6,.4),(4.4,1.2),(3.3,.62),(-3,.6)],(44,34,28,255));p([(-2,-.32),(2.2,-.32),(2.5,-.1),(-2.2,-.12)],(52,42,34,230))
    p([(.5,.6),(.62,6.6),(.2,7.2),(-.5,6.2),(-1.5,4.2),(-2.3,1.5),(-1.8,.9)],(178,146,100,255));p([(.5,.6),(.62,6.6),(.4,6.9),(.1,3.4)],(138,108,74,255))
    for t in (1.6,2.6,3.6,4.6,5.5):D.line((x+.5*side*m,y-t*m,x-(2.2-(t-1.5)*.42)*side*m,y-(t+.15)*m),fill=(120,94,64,150),width=max(1,int(.05*m)))
    for a in (-2.4,1.4,2.3):
        D.ellipse((x+(a*side-.17)*m,y-1.72*m,x+(a*side+.17)*m,y-1.36*m),fill=(36,26,22,255));p([(a-.25,.55),(a-.2,1.4),(a+.2,1.4),(a+.27,.55)],(58,38,30,255))
def ship(b,d):  # a ship at anchor, sails furled, as the Endeavour lay here
    x,y,m=b/(2*math.pi)*W*Z,(HZ+(EYE-SEA)/d*PX)*Z,PX*Z/d;L=lambda pts,c,w:D.line([(x+a*m,y-h*m) for a,h in pts],fill=c,width=max(1,int(w*m)),joint='curve')
    poly=lambda pts,c:D.polygon([(x+a*m,y-h*m) for a,h in pts],fill=c)
    for k in range(26):  # her reflection, broken
        yy=-.35*k;w=16*(1-k/34)*random.uniform(.65,1);o=random.uniform(-1,1);D.line((x+(o-w)*m,y-yy*m,x+(o+w)*m,y-yy*m),fill=(34,32,34,int(120*(1-k/26))),width=max(1,int(.2*m)))
    hull=[(-17,4.6),(-16.2,.4),(-15,0),(14,0),(15.6,1.2),(17.4,4.9),(12,4.0),(2,3.6),(-9,3.9)];poly(hull,(36,31,30,255));poly([(-16.7,3.6),(-16.55,2.6),(16.2,2.5),(16.8,3.6),(2,2.75),(-9,2.95)],(158,146,124,255))
    for k in range(9):poly([(-13.5+k*3.2,3.05),(-13.5+k*3.2,2.55),(-12.5+k*3.2,2.55),(-12.5+k*3.2,3.05)],(40,34,32,255))
    L([(17,4.7),(24.5,7.6)],(58,46,38,255),.45);dk,rope=(56,45,38,255),(66,56,50,150)
    for mx,ht in ((-10.5,21),(1,27),(10.5,24.5)):
        L([(mx,3),(mx-.3,ht)],dk,.42);
        for hh,yw in ((.36,6.6),(.56,5.4),(.74,4.0),(.88,2.7)):
            if mx<-10 and hh<.4:continue
            Y=3+(ht-3)*hh;L([(mx-yw,Y),(mx+yw,Y+.1)],dk,.24);L([(mx-yw*.93,Y+.32),(mx-yw*.45,Y+.46),(mx,Y+.55),(mx+yw*.45,Y+.46),(mx+yw*.93,Y+.36)],(178,164,136,255),.5)
            L([(mx-yw,Y),(mx,Y+2.6)],rope,.06);L([(mx+yw,Y),(mx,Y+2.6)],rope,.06)
        for o in (-3.2,-2.4,-1.6,1.6,2.4,3.2):L([(mx+o,3.7),(mx-.1,3+(ht-3)*.6)],rope,.07)
        L([(mx,ht-.5),(mx+9.5,3.8+(ht-3)*.42)],rope,.07)
    L([(24.3,7.5),(10.4,23)],rope,.08);L([(21,6.3),(10.4,16)],rope,.08);L([(-10.6,6),(-18,6.6)],dk,.26);L([(-10.7,10.4),(-17,14)],dk,.22)
    poly([(-9,3.8),(-9,5),(-6.4,5),(-6.4,3.7)],(120,104,86,255));L([(17,3.6),(26,-.0)],(48,42,40,190),.09)
T=[]
def grow(fn,n,a,b_,lo,hi,m0=0):
    k=0
    while k<n:
        b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(a),math.log(b_)));X,Y=d*math.sin(b),d*math.cos(b)
        if coast(np.array([X]),np.array([Y]))[0]<m0:
            k+=.05;continue
        T.append((d,fn,b,random.uniform(lo,hi)));k+=1
grow(tree,700,300,700,6,11,20);grow(tree,1700,30,900,5,9.5,17);grow(tree,500,28,120,4,8,15);grow(bushy,1100,27,500,1.4,3.2,13);grow(palm,150,30,700,8,13,9)
for b,d in ((52,75),(61,96),(67,150),(74,170),(300,88),(312,70),(287,130)):T.append((d,fare,math.radians(b),7))
for k in range(26):T.append((q:=random.uniform(150,270),palm,math.radians(random.uniform(262,277)),random.uniform(9,14)))
for k in range(20):T.append((random.uniform(230,520),palm,math.radians(random.uniform(94,117)),random.uniform(9,14)))
T=[t for t in T if coast(np.array([t[0]*math.sin(t[2])]),np.array([t[0]*math.cos(t[2])]))[0]>4]
for k,(d,fn,b,ht) in enumerate(sorted(T,key=lambda q:-q[0])):fn(b,d,ht,k)
for k in range(1500):  # the surf on the reef, broken, with the gap the ships came in by
    b=math.radians(random.uniform(122,238));d=430/max(.42,-math.cos(b));X=d*math.sin(b)
    if abs(X-40)<55 or random.random()<.25+.25*math.sin(X/47):continue
    m=PX*Z/d;x0=b/(2*math.pi)*W*Z;y0=(HZ+(EYE-SEA)/d*PX)*Z;l=random.uniform(2,11);t=random.uniform(.6,2.1);D.ellipse((x0-l*m,y0-t*m,x0+l*m,y0+.25*m),fill=random.choice([(222,206,188,150),(238,218,190,170),(188,176,172,150)]))
ship(math.radians(178),330)
for k,(b,d,e) in enumerate(((203,105,1),(214,230,-1),(152,140,1),(163,380,-1),(231,330,1))):canoe(math.radians(b),d,e,k)
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([186,170,144.])*.04+g[...,None]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(FILE,quality=78,optimize=True,progressive=True)
print(W,H,'top',a[:4].mean((0,1)).round(),'foot north',a[int(H*.7),:W//12].mean(0).round(),'south',a[int(H*.7),W//2-200:W//2+200].mean(0).round())
