#!/usr/bin/env python3
"""Makes Robinson Crusoe's island for crusoe-land.js. Run by hand:
  python3 -I scripts/crusoe-land.py [preview folder]
It wants numpy, scipy and pillow. No survey is behind it, since there is no such island: its ground is shaped here from what Crusoe says of
it (texts/pg521.txt), much smaller than he makes it. North is +z and west is +x, as on Pitcairn. What he says, and where it is:
  his castle, on a little plain on the N.N.W. side of a hill as steep as a house-side: the middle, 0, 0
  the creek where he landed his rafts, a mile or so from a hill that rose up very steep and high, over others in a ridge from it northward
  up the creek the savannahs, then the woods and the grapes, then a delicious vale descending to the west, and his bower
  the western shore and its turtles, and the mainland seen from it; the south-west point; the pole he set up on the shore
  the east end, with its ledge of rocks lying out to sea, and the little cove where he kept his boat
He says he went due north up the valley from a creek on the north side of his hill. Both cannot be so: here it goes south.
It writes assets/crusoe/land.bin.gz, ground.jpg and sky.jpg, as scripts/pitcairn-land.py does."""
import sys,json,math,gzip,os,heapq
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
SEE=sys.argv[1] if len(sys.argv)>1 else None
STEP=3.;LIFT=8.
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(1719);P=rng.random((256,256))
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
def even(l,s=1.5):
    l=np.array(l,float);d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
def curve(q,loop=False,s=1.5):  # a line drawn smoothly through what is given
    q=np.array(q,float);n=len(q);o=[]
    for i in range(n if loop else n-1):
        a,b,c,d=[q[j%n] if loop else q[min(n-1,max(0,j))] for j in (i-1,i,i+1,i+2)]
        for t in np.linspace(0,1,12,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not loop:o.append(q[-1])
    return even(np.array(o),s)
# --- the shape of it ---
COAST=[(-26,66),(8,58),(60,64),(120,80),(185,96),(250,74),(312,38),(368,-20),(398,-90),(384,-150),(362,-205),(376,-262),(346,-318),(300,-338),(236,-320),(160,-338),(80,-324),(10,-338),(-60,-328),(-130,-300),(-204,-290),(-268,-250),(-318,-190),(-348,-142),(-398,-104),(-424,-74),(-384,-46),(-338,-24),(-326,24),(-308,38),(-299,14),(-286,12),(-276,40),(-246,48),(-170,82),(-112,76),(-72,78)]
CREEK=curve([(-52,98),(-49,74),(-57,54),(-50,35),(-62,19),(-76,8),(-69,-7),(-73,-20)])
BROOK=curve([(-73,-20),(-85,-46),(-89,-78),(-74,-110),(-50,-134),(-20,-158),(8,-180),(30,-192)])
x0,z0=-462.,-378.;nx,nz=301,169;F=6
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
im=Image.new('L',(nx*F,nz*F));d=ImageDraw.Draw(im);px=lambda x,z:((x-x0)/STEP*F,(z-z0)/STEP*F)
c=curve(COAST,True);rag=3.4*fbm(c[:,0]/15,c[:,1]/15,4)+9*fbm(c[:,0]/48+9,c[:,1]/48,3);t_=np.roll(c,-1,0)-np.roll(c,1,0);t_/=np.hypot(*t_.T)[:,None]+1e-9;calm=smooth(20,60,np.minimum.reduce([np.hypot(c[:,0]-x,c[:,1]-z) for x,z in ((8,58),(-296,14),(362,-205),(300,-336))]));c=c+np.stack([-t_[:,1],t_[:,0]],1)*(rag*calm)[:,None]*1.6
d.polygon([px(*q) for q in c],fill=255)
for i,(x,z) in enumerate(CREEK):r=(12.5-9.3*(i/len(CREEK))**.6)/STEP*F;a,b=px(x,z);d.ellipse([a-r,b-r,a+r,b+r],fill=0)
at=lambda a:a[::F,::F][:nz,:nx]
m=np.asarray(im)>0;shore=at((nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F)
def away(line):  # how far each square is from a line, and how far along it the nearest point is
    t=np.full(gx.shape,1e9);k=np.zeros(gx.shape,int)
    for i,(x,z) in enumerate(line):q=np.hypot(gx-x,gz-z);b=q<t;t[b]=q[b];k[b]=i
    return t,k/(len(line)-1)
hillk=lambda x,z,a,r,s=None:a*np.exp(-((gx-x)/r)**2-((gz-z)/(s or r))**2)
n0=fbm(gx/70+3,gz/70,4);n1=fbm(gx/26,gz/26,4)
h=1+5.5*smooth(2,60,shore)+2.4*n0
castle=33*np.exp(-((gx-6)/40)**2-((gz+54)/32)**2)*smooth(-10.5,-21,gz+1.2*vn(gx/6,gz/6))
high=62*np.exp(-(np.hypot((gx-150)/1.05,gz+100)/54)**1.55)+hillk(166,-22,31,40,36)+hillk(192,42,19,34,26)
rest=hillk(-152,-152,24,44,30)+hillk(-334,-84,24,34,26)+hillk(-190,-14,23,52,34)+hillk(38,-262,19,60,34)+hillk(212,-272,11,50,30)+hillk(-321,4,9,13)+hillk(-264,8,11,17)+hillk(-245,-190,9,50,40)+hillk(290,-70,9,60,60)
h=h+castle+high+rest
sy,sx=np.gradient(nd.gaussian_filter(h,1.),STEP);steep=np.hypot(sx,sy)
h=h+n1*1.3*smooth(4,18,shore)+np.abs(vn(gx/9+3,gz/9))*-1.9*smooth(.5,1.1,steep)+1.3*fbm(gx/11,gz/11,3)*smooth(.45,1,steep)
# the valley of the brook, and the vale beyond it that opens to the west
bd,bk=away(BROOK);bed=.35+8.2*bk**1.15;h=np.minimum(h,bed+.55+np.maximum(0,bd-5)*.13+np.maximum(0,bd-34)*.35)
h=np.where(bd<4.6,np.minimum(h,bed+.75*smooth(1.8,4.6,bd)),h)
vd,vk=away(curve([(62,-206),(110,-214),(180,-206),(260,-210),(352,-206)]));h=np.minimum(h,11-8.5*vk+np.maximum(0,vd-9)*.16+np.maximum(0,vd-40)*.3)
cd,ck=away(CREEK);h=np.minimum(h,1.1+np.maximum(0,cd-7)*.24)if False else np.where(gx>-66-0*gx,h,h);h=np.minimum(h,.9+np.maximum(0,cd-5)*.27)
# sand where the shore is low, rock where it is not
SANDS=[(8,56,38,30),(362,-205,70,70),(300,-330,60,40),(-50,-326,110,36),(-204,-286,60,40),(-292,14,16,18)]
beach=np.maximum.reduce([np.exp(-(((gx-x)/a)**4)-((gz-z)/b)**4) for x,z,a,b in SANDS])
h=np.where(shore>0,np.minimum(h,(.25+shore*(1.7+.9*vn(gx/17,gz/17))+.35*np.maximum(shore,0)**1.5)*(1-beach)+beach*(.22+.085*np.maximum(shore,0)+.012*np.maximum(shore-8,0)**2)),-.4-np.minimum(-shore,40)*.17)
# the ledge of rocks off the eastern point, some above water, some under it
islets=[]
r_=np.random.default_rng(6)
for i in range(15):
    x=-430-i*1.9-r_.random()*4;z=-76+(r_.random()-.5)*16+i*.5;r=1.6+2.6*r_.random()
    if x>x0+5:q=np.hypot(gx-x,gz-z);h=np.where(q<r+1.5,np.maximum(h,(1.9-1.5*(i%3==2))*(1+.4*vn(gx/3,gz/3))*smooth(r+1.5,.4,q)-.2),h)
shore=np.where((h>.05)&(shore<0),.4,shore)
# --- his paths ---
ways=[["To the landing","path",[[0,11],[1.2,18],[3,27],[1.5,36],[5,45],[8,53]]],
 ["To the creek","path",[[1.2,18],[-10,19],[-24,16],[-37,21]]],
 ["Up the creek","path",[[-24,16],[-31,2],[-42,-12],[-54,-24],[-66,-42],[-73,-60],[-75,-84],[-62,-106],[-48,-120],[-42,-148],[-32,-172],[-10,-190],[14,-206],[40,-214],[70,-214],[106,-213]]],
 ["To the western shore","path",[[106,-213],[140,-203],[185,-200],[240,-212],[300,-204],[346,-205]]],
 ["To the south-west point","path",[[300,-204],[312,-236],[306,-270],[300,-314]]],
 ["Over the brook","path",[[-66,-42],[-78,-47],[-92,-50],[-108,-62],[-128,-84],[-146,-108]]],
 ["To the east end","path",[[-108,-62],[-140,-62],[-178,-64],[-220,-52],[-262,-46],[-296,-58],[-322,-72],[-334,-82]]],
 ["To the cove","path",[[-262,-46],[-276,-30],[-290,-14],[-293,6]]],
 ["To the footprint","path",[[-146,-108],[-178,-124],[-196,-152],[-196,-190],[-192,-230],[-204,-272]]],
 ["Along the southern shore","path",[[-204,-272],[-160,-276],[-110,-290],[-52,-312]]],
 ["From the grapes to the shore","path",[[-32,-172],[-46,-200],[-56,-236],[-44,-270],[-52,-312]]],
 ["Round the hill","path",[[1.2,18],[16,17],[30,13],[42,2],[52,-14],[58,-34],[66,-52]]],
 ["To the lookout","path",[[58,-34],[47,-44],[42,-58],[31,-50],[25,-62],[14,-57],[8,-52]]],
 ["To the high hill","path",[[66,-52],[80,-66],[92,-80],[104,-70],[113,-88],[126,-80],[129,-98],[140,-90],[150,-100]]],
 ["Down to the bower","path",[[66,-52],[72,-84],[76,-116],[86,-146],[96,-180],[106,-213]]]]
tracks=[(n,k,curve(q),None) for n,k,q in ways]
pad=lambda p:(np.abs(p[:,0])<17)&(p[:,1]>-9)&(p[:,1]<10)
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);soft=nd.gaussian_filter(h,1.6)
# the plain before his castle, level; behind it the rock goes straight up
def level(h):
    d=np.maximum(np.maximum(np.abs(gx)-18.5,0),np.maximum(np.maximum((-gz-10.5)*3.2,gz-11.5),0));k=smooth(17,0,d);return np.where(d<=0,LIFT,h*(1-k)+LIFT*k)
soft=level(soft)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest')
    q=~pad(p);p,y=p[q],y[q];half=1.15
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/6)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
k=smooth(4.6,1.0,road)*(shore>0)*smooth(3.4,6,bd);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
h=level(h);h=np.where(shore>0,np.maximum(h,.12),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy)
ok=(shore>1.)&((steep<.82)|(road<.9));names=nd.label(ok)[0];home=names[int(round((12-z0)/STEP)),int(round((0-x0)/STEP))];walk=names==home
# --- what covers it ---
n2=fbm(gx/14,gz/14+8,3);near=lambda x,z,r,s=None:np.exp(-((gx-x)/r)**2-((gz-z)/(s or r))**2)
savannah=np.clip(near(-88,-58,34,40)+near(-60,10,26,40)*.7+.9*smooth(230,300,gx)*smooth(20,-60,gz)+near(120,-210,38,22)*.8+near(-60,-290,120,26)*.6,0,1)
vines=near(-42,-150,34,30);vale=np.clip(near(108,-212,52,30)+near(180,-206,50,22),0,1)
trees=np.clip(.55+1.5*n0+.8*n2-1.15*savannah+.75*vines-.5*smooth(26,44,h)+.35*near(0,0,46,34),0,1)*smooth(1.2,.75,steep)*smooth(3,13,shore)*smooth(.9,3.2,road)*smooth(4,8,bd)*smooth(6,10,cd)
rock=np.maximum(smooth(.8,1.3,steep+.25*n2),smooth(4,1,shore)*(1-beach));sand=smooth(15,7,shore+3*n2)*beach
if SEE:
    lit=np.clip(.62+(-sx*.8+sy*.3)*.6,.1,1.2);c=np.stack([80+100*rock-34*trees+110*sand,104+40*rock-24*trees+70*sand,54+45*rock-14*trees+60*sand],-1)*lit[...,None]*1.2
    c=np.where((shore>0)[...,None],c,[40,70,100]);c=np.where((walk&(shore>0))[...,None],c,c*.62);f=5;im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(255,120,90),width=3)
    dr.line([q(*a) for a in BROOK],fill=(120,190,255),width=3);im.save(SEE+'/plan.png')
print('grid',nx,nz,'from',x0,z0,'highest',round(float(h.max()),1),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'track m',sum(len(t[2])*1.5 for t in tracks))
# --- the places to be found, each on ground one can stand on ---
want={'landing':(8,53),'castle':(0,10),'lookout':(8,-52),'summit':(152,-78),'creek':(-37,21),'canoe':(-39,-8),'savannah':(-74,-64),'grapes':(-41,-150),'bower':(106,-213),'turtles':(346,-205),'southwest':(300,-314),'pole':(-52,-312),'footprint':(-204,-272),'grotto':(-146,-108),'ledge':(-334,-82),'cove':(-293,6)}
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9);i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>7:print('  far to',k_,round(float(m[i,j]),1))
# --- signposts: where the ways to them part ---
pts=[];link={}
def join(a,b):d=math.dist(pts[a],pts[b]);link.setdefault(a,{})[b]=d;link.setdefault(b,{})[a]=d
for n,k,p,e in tracks:
    first=len(pts);pts+= [tuple(map(float,q)) for q in p]
    for i in range(first+1,len(pts)):join(i-1,i)
A=np.array(pts);bins={}
for i,q in enumerate(pts):bins.setdefault((int(q[0]//4),int(q[1]//4)),[]).append(i)
for i,q in enumerate(pts):
    c=(int(q[0]//4),int(q[1]//4))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for j in bins.get((c[0]+a,c[1]+b),[]):
                if j>i+3 and math.dist(q,pts[j])<2.6:join(i,j)
hub=[int(np.hypot(A[:,0],A[:,1]-11).argmin())];gate=int(np.hypot(A[:,0],A[:,1]-18).argmin())
def ways_to(x,z):
    s_=int(np.hypot(A[:,0]-x,A[:,1]-z).argmin());D={s_:float(np.hypot(*(A[s_]-[x,z])))};nxt={};Q=[(D[s_],s_)]
    while Q:
        d,i=heapq.heappop(Q)
        if d>D[i]:continue
        for j,w in link.get(i,{}).items():
            if d+w<D.get(j,1e9):D[j]=d+w;nxt[j]=i;heapq.heappush(Q,(d+w,j))
    return D,nxt
routes={k:ways_to(*v) for k,v in stands.items()};
def heading(i,nxt):
    j=i;t=0
    while j in nxt and t<7:t+=math.dist(pts[j],pts[nxt[j]]);j=nxt[j]
    return math.atan2(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]) if t>1 else None
used=set()
for k_,(D,nxt) in routes.items():
    i=hub[0]
    while i in nxt:used.add(i);i=nxt[i]
cand=[]
for i in used:
    if pad(A[i:i+1])[0]:continue
    H_=[a for k_ in routes if (a:=heading(i,routes[k_][1])) is not None];n=[]
    for a in H_:
        if all(abs(math.remainder(a-b,2*math.pi))>.7 for b in n):n.append(a)
    if len(n)>=3:cand.append((len(n),i))
first=int(np.hypot(A[:,0]-4,A[:,1]-46).argmin());posts=[[*pts[gate],gate],[*pts[first],first]];cand.sort(key=lambda c:(-c[0],routes['landing'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>26 for q in posts):posts.append([*pts[i],i])
signs=[]
for x,z,i in posts:
    arms=[]
    for k_,(D,nxt) in routes.items():
        a=heading(i,nxt)
        if a is None:continue
        for arm in arms:
            if abs(math.remainder(arm[0]-a,2*math.pi))<.5:arm[1].append([k_,round(D[i])]);break
        else:arms.append([round(a,2),[[k_,round(D[i])]]])
    a=heading(i,ways_to(0,0)[1])
    if i==gate:a=None
    for arm in arms:arm[1].sort(key=lambda q:q[1])
    # beside the track, not on it
    best=max(((min(np.hypot(A[:,0]-(x+math.sin(t)*2.6),A[:,1]-(z+math.cos(t)*2.6))),t) for t in np.arange(0,6.28,.4)));signs.append([round(x+math.sin(best[1])*2.6,1),round(z+math.cos(best[1])*2.6,1),arms,None if a is None else round(a,2)])
print('stands',stands);print('from the square',{k:round(D.get(hub[0],-1)) for k,(D,n) in routes.items()});print('signs',len(signs),[(q[0],q[1],[len(a[1]) for a in q[2]]) for q in signs])
# --- trees: broad-leaved, palms, limes in the vale, and the great cedars ---
clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-(9 if k in('bower','grotto') else 6) for k,v in stands.items()]+[np.hypot(gx-q[0],gz-q[1])-1.6 for q in signs]);# (the two hills are kept bare on top, and before the lookout, or there would be no sea to look at)
open_=(np.hypot(gx-stands['summit'][0],gz-stands['summit'][1])>24)&~((gz>stands['lookout'][1]-6)&(gz<-8)&(np.abs(gx-stands['lookout'][0])<8+.6*(gz-stands['lookout'][1])));grow=trees*open_*(clear>0)*(np.maximum(np.abs(gx)-19.5,np.maximum(-gz-12,gz-13))>0)
# (the way from the landing up to his door is kept open to the eye)
grow=grow*(1-.9*(np.abs(gx-3)<9)*(gz>10)*(gz<60))
T=[];cells={};r2=np.random.default_rng(1660);tries=r2.random((90000,4))
for u,v,q,s_ in tries:
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP));g=grow[i,j]
    if g<.05 or q>g:continue
    k=0
    if shore[i,j]<30 and s_<.62:k=1
    elif vale[i,j]>.3 and s_<.6:k=2
    elif s_>.975 and shore[i,j]>20:k=4
    gap=[4.5,3.6,4.2,0,8][k];c=(int(x//15),int(z//15))
    if any(math.hypot(X-x,Z-z)<max(gap,[4.5,3.6,4.2,0,8][K]) for a in(-1,0,1) for b in(-1,0,1) for X,Z,K in cells.get((c[0]+a,c[1]+b),[])) or sample(road,np.array([[x,z]]))[0]<1.7:continue
    cells.setdefault(c,[]).append((x,z,k));T.append([x,z,k,.75+.55*((s_*97)%1)])
from collections import Counter
print('trees',len(T),Counter(t[2] for t in T))
# --- the ground from above, sun and shadow in it ---
PXM=.5;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(np.asarray(a,float),GI,order=o,mode='nearest');X=X+x0;Z=Z+z0
H=up(h,1);Hs=up(nd.gaussian_filter(h,.7),3);SH=up(shore);RO=up(np.minimum(road,30));RK=up(rock);TR=up(trees);SV=up(savannah);BE=up(beach);BD=up(np.minimum(bd,40))
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(108);sunv=(-math.sin(B),math.cos(B));ALT=math.radians(30)
R=Hs+.35*f1*(1+2*RK)*(1-.8*BE)+.12*f2*(1+3*RK)*(1-.7*BE);dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
yy,xx=(Z-z0)/PXM,(X-x0)/PXM;canopy=np.zeros_like(Hs)
for x,z,k,s_ in T:
    r=[2.2,1.3,1.5,0,3][k]*s_;cx,cz=(x-x0-sunv[0]*r*.8)/PXM,(z-z0-sunv[1]*r*.8)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.5);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
shade=np.zeros_like(Hs);sm=Hs[::2,::2]
for t in np.arange(1.5,120,2.):
    ox,oz=sunv[0]*t/PXM/2,sunv[1]*t/PXM/2;q=nd.shift(sm,(-oz,-ox),order=0,mode='nearest')-(sm+t*math.tan(ALT));shade[::2,::2]=np.maximum(shade[::2,::2],smooth(-.2-.01*t,.5+.02*t,q))
shade=nd.zoom(shade[::2,::2],2,order=1)[:gh,:gw]
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,float);mix=lambda a,b,t:a+(b-a)*t[...,None];flat=lambda *c:np.broadcast_to(C(*c),(gh,gw,3))
grass=mix(flat(100,110,56),C(146,134,78),smooth(-.25,.35,f1+.5*f3+.35*SV));fern=mix(flat(62,78,40),C(88,98,50),smooth(-.3,.3,f1))
col=mix(grass,fern,np.clip(TR*1.3+.25*f1,0,1));col=mix(col,C(72,60,42),np.clip(TR-.35,0,1)*.65*smooth(-.1,.4,f2+.4*f1));col=mix(col,C(132,94,62),smooth(.1,.32,f3-.25*TR+.2*f1-.1)*.45)
col=mix(col,C(84,100,50),smooth(9,3,BD+3*f1)*.6)
stone=mix(flat(80,74,66),C(140,124,102),smooth(-.3,.45,fbm(X/5,(Z+Hs*2)/5,4)+.6*vn(Hs*.9+f1*2,f3*4)))
col=mix(col,stone,smooth(.3,.7,RK+.4*f1));col=mix(col,C(60,56,52),smooth(3.2,.8,SH+1.2*f1)*.85*(1-BE))
dry=mix(flat(176,156,118),C(192,174,136),smooth(-.3,.3,f1+.4*f2));dry=mix(dry,C(112,94,70),smooth(3.4,.4,SH+.9*f1)*.8);dry=mix(dry,C(92,78,58),smooth(.05,-.05,np.abs(SH-4.6-1.3*f3-.5*f1)-.22)*.5);col=mix(col,dry,smooth(.32,.6,BE*smooth(16,8,SH+4*f1)+.1*f2))
# trodden earth: his paths, and the plain before his door
yard=(np.sqrt((X/17)**2+((Z+2)/12.5)**2)-1)*13;col=mix(col,C(132,112,76),smooth(3,-5,yard+9*f1+3*f2)*.75);RO=RO+.0;col=mix(col,C(138,106,72),smooth(.75,-.3,RO+.7*f1+.3*f2)*.9*(1-.6*BE))
col=mix(col,C(66,62,50),smooth(2.4,1.2,BD+.5*f1)*.8)
col=col*(1+.18*f2*(1-.6*BE)+.10*f1)[...,None]
amb,warm=C(.46,.52,.60),C(.98,.86,.66);col=col*(amb*(1-hollow)[...,None]*(1-.42*canopy)[...,None]+warm*(sunlit*(1-.78*canopy))[...,None]*1.15)
under=C(46,42,38)+(C(74,62,50)-C(46,42,38))*smooth(-.1,.2,f1)[...,None];under=mix(under,C(96,86,66),np.clip(BE*1.4,0,1));col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
light=nd.zoom((amb.mean()*(1-hollow)+warm.mean()*sunlit)[:(nz-1)*6,:(nx-1)*6],1/6,order=1);light=np.pad(light,((0,nz-light.shape[0]),(0,nx-light.shape[1])),mode='edge')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/crusoe',exist_ok=True);img.save('assets/crusoe/ground.jpg',quality=78,optimize=True,progressive=True)
# --- all that crusoe-land.js reads ---
line=lambda p,s=4:[[round(float(a),1),round(float(b),1)] for a,b in p[::s]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]
info={'nx':nx,'nz':nz,'step':STEP,'x0':float(x0),'z0':float(z0),'lift':LIFT,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':0,'trees':len(T),'houses':[],'spots':stands,'signs':signs,'brook':[[round(float(x),1),round(float(z),1),round(float(.35+8.2*(i/(len(BROOK)-1))**1.15),2)] for i,(x,z) in enumerate(BROOK)][::2],'tracks':[[n,k,line(p)] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
ground=np.where(np.maximum(np.abs(gx)-15,np.maximum(-gz-12,gz-10))<=0,0,np.clip(255*(1-rock)*(1-np.clip(sand*1.6,0,1))*smooth(.3,2.0,road)*smooth(2,7,shore)*smooth(2.4,4,bd)*smooth(0,5,np.maximum(np.abs(gx)-14,np.maximum(-gz-12,gz-9))),0,255)).astype(np.uint8)
dist=np.clip(128+shore*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,120)*256).astype('<i2').tobytes()+np.array([[(t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
gz_=gzip.compress(body,9,mtime=0);open('assets/crusoe/land.bin.gz','wb').write(gz_);print('land',len(body),len(gz_),'ground',img.size,os.path.getsize('assets/crusoe/ground.jpg'))
if SEE:img.save(SEE+'/ground.png')
# --- the sky: soon after sunrise, with the mainland lying very low in the west. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.3)**2);low=C(196,196,192)+(C(244,214,168)-C(196,196,192))*warmth[...,None];mid=C(150,174,194);high=C(66,104,146)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(.04,.42,c1+.25*c2-.05)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.62)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.3+.4*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
# "land, whether an island or a continent I could not tell", from the west to the west-south-west; and two small islands, nearer
deg=np.degrees(az)
def land_(a,b,top,col,k,seed):
    global sky
    t=(deg-a)/(b-a);y=np.where((t>0)&(t<1),top*np.sin(np.pi*np.clip(t,0,1))**.9*(.7+1.1*fbm(deg/(b-a)*3+seed,deg*0+seed,5)),-9);sky=sky+(col-sky)*(smooth(.07,-.07,el-y)*smooth(-1.3,.1,el)*k)[...,None]
land_(87,116,1.35,C(150,162,178),.62,3);land_(72,78,.8,C(124,138,150),.7,8);land_(80,84,.6,C(124,138,150),.7,11)
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/crusoe/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/crusoe/sky.jpg'))
