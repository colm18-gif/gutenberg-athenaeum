#!/usr/bin/env python3
"""Makes the whole of Pitcairn for pitcairn-land.js, a quarter of its real size and in its true proportions. Run by hand:
  python3 -I scripts/pitcairn-land.py <Copernicus tile> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tile is Copernicus_DSM_COG_10_S26_00_W131_00_DEM.tif (heights every
30 m, from copernicus-dem-30m.s3.amazonaws.com); the table is api.openstreetmap.org/api/0.6/map.json?bbox=-130.13,-25.09,-130.08,-25.05.
It writes
  assets/pitcairn/land.bin.gz   a table of tracks, houses and places; heights (metres * 256), where one can walk, undergrowth and the distance
                                from the shore, every STEP metres; and every tree
  assets/pitcairn/sky.jpg       the sky
  assets/pitcairn/ground.jpg    the ground as seen from above, its sun and shadow painted in
The island is turned so that the square's sea wall, which faces +z, faces the sea it really looks on. Heights: (c) DLR e.V. 2010-2014 and
(c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast,
tracks, houses and places: (c) OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFilter
import tifffile
TIF,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=.25;STEP=3.;LAT,LON=-25.06628,-130.10050  # the square: the Bounty's anchor stands here
TURN=math.radians(14)   # the true bearing that the square's sea wall faces
MX=111320*math.cos(math.radians(LAT));MY=110780.
fx,fz=(math.sin(TURN-math.pi/2),math.cos(TURN-math.pi/2)),(math.sin(TURN),math.cos(TURN))
def local(lat,lon):
    e,n=(np.asarray(lon)-LON)*MX,(np.asarray(lat)-LAT)*MY;return (e*fx[0]+n*fx[1])*SCALE,(e*fz[0]+n*fz[1])*SCALE
def world(x,z):  # back to latitude and longitude
    e=(x*fx[0]+z*fz[0])/SCALE;n=(x*fx[1]+z*fz[1])/SCALE;return LAT+n/MY,LON+e/MX
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(1790);P=rng.random((256,256))
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
# --- the map ---
E=json.load(open(OSM))['elements'];N={e['id']:(e['lat'],e['lon']) for e in E if e['type']=='node'}
W=[(e.get('tags') or {},[N[n] for n in e['nodes'] if n in N]) for e in E if e['type']=='way']
line=lambda q:np.stack(local([a for a,b in q],[b for a,b in q]),1)
coast=[line(q) for t,q in W if t.get('natural')=='coastline'];pieces=[c for c in coast if len(c)>2 and np.hypot(*(c[0]-c[-1]))<.01]
# the coast proper may be in several ways: join them end to end
loose=[c for c in coast if not(np.hypot(*(c[0]-c[-1]))<.01)]
while loose:
    a=loose.pop();grew=True
    while grew:
        grew=False
        for i,b in enumerate(loose):
            if np.hypot(*(a[-1]-b[0]))<.05:a=np.concatenate([a,b[1:]]);loose.pop(i);grew=True;break
            if np.hypot(*(b[-1]-a[0]))<.05:a=np.concatenate([b,a[1:]]);loose.pop(i);grew=True;break
    pieces.append(a)
main=max(pieces,key=len);islets=[p for p in pieces if p is not main]
lo=main.min(0)-46;hi=main.max(0)+46;x0,z0=np.floor(lo/STEP)*STEP;nx,nz=[int(v)+1 for v in np.ceil((hi-[x0,z0])/STEP)]
F=6  # the mask is drawn finer than the ground, for a true coast
def mask(polys,f=F):
    im=Image.new('L',(nx*f,nz*f));d=ImageDraw.Draw(im)
    for p in polys:d.polygon([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in p],fill=255)
    return np.asarray(im)>0
def inside(polys):
    m=mask(polys);d=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F;return d
fine_shore=inside(pieces);at=lambda a:a[::F,::F][:nz,:nx]
shore=at(fine_shore);isle=at(inside([main]))
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
# --- the heights ---
tif=tifffile.imread(TIF).astype(float);tif=np.where(tif<.8,np.nan,tif);r0,c0=140,2990;cut=tif[r0:r0+230,c0:c0+420]
idx=nd.distance_transform_edt(np.isnan(cut),return_distances=False,return_indices=True);cut=cut[tuple(idx)]  # carry the land's edge out to sea, so the coast is not worn away
def survey(x,z):
    la,lo_=world(x,z);return nd.map_coordinates(cut,[(-25-la)*3600-r0-.0,(lo_+131)*3600-c0],order=3,mode='nearest')
real=survey(gx,gz);hs=float(survey(np.array([0.]),np.array([-1.]))[0]);h=np.maximum(real,1)*SCALE
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
h=h+fbm(gx/26,gz/26,4)*1.1*smooth(3,14,shore)+np.abs(vn(gx/9+3,gz/9))*-1.7*smooth(.5,1.1,steep)*smooth(2,9,shore)+1.2*fbm(gx/11,gz/11,3)*smooth(.45,1,steep)
# whatever stands inland, it comes down to the sea; out at sea, the bottom
h=np.where(shore>0,np.minimum(h,.25+shore*(1.9+.9*vn(gx/17,gz/17))+.35*np.maximum(shore,0)**1.5),-.4-np.minimum(-shore,40)*.17)
for p in islets:
    d=at(inside([p]));r=float(d.max());h=np.where(d>0,np.maximum(h,.3+np.minimum(d*1.7,2.2+1.1*r)*(1+.35*vn(gx/4,gz/4))),h)
# --- the tracks ---
KEEP={'path','track','residential','unclassified','service'};ways=[]
for t,q in W:
    if t.get('highway') in KEEP and len(q)>1:
        l=line(q)
        if t.get('service')=='driveway' and np.hypot(np.diff(l[:,0]),np.diff(l[:,1])).sum()<14:continue
        ways.append([t.get('name') or '',t['highway'],l])
# What the map leaves off, in the island's own metres: the zigzag down the Rope, "only wide enough to afford a foothold" (Rosalind
# Young), to the sand and the carved figures at its foot; and the way on from Tedside to the Lookout. (end height, or None to follow the land)
ZIG=[[-156,-158],[-166,-164],[-178,-170],[-170,-177],[-184,-180],[-175,-187],[-187,-191]]
EXTRA=[["Down Rope","path",ZIG,1.0],["To the Lookout","path",[[361,10],[345,30],[330,52],[312,70],[290,84],[272,96]],None],
 # the way out of the square, by the gate opposite the hall, down to the road below; and the Main Road, laid past the gate instead of through the hall
 ["To the square","track",[[0,6.8],[0,9.6],[.5,13],[1.3,18],[2.1,22.7]],None],
 ["Main Road","residential",[[-15.5,8.2],[-7,9.4],[0,9.6],[8,9.5],[13.5,8.6],[17,5],[21.6,.2]],None]]
for n,k,q,e in EXTRA:ways.append([n,k,np.array(q,float),e])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
pad=lambda p:(np.abs(p[:,0])<14.2)&(p[:,1]>-9)&(p[:,1]<8.4)
tracks=[(w[0],w[1],even(w[2]),w[3] if len(w)>3 else None) for w in ways]
# (what the survey has of the Main Road over the square itself is left out: the way past the gate stands for it)
def past(n,p):
    if n!='Main Road' or not (np.hypot(p[:,0],p[:,1])<14).any() or abs(p[0][0]+15.5)<.2:return [p]
    return [p[p[:,0]<-14.5],p[p[:,0]>20.5]]
tracks=[(n,k,q,e) for n,k,p,e in tracks for q in past(n,p) if len(q)>1]
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.)
soft=nd.gaussian_filter(h,1.6)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),4,mode='nearest')
    if e is not None:y=np.linspace(y[0],e,len(p))
    q=~pad(p);p,y=p[q],y[q];half=1.5 if k=='path' else 2.0
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/(3.6 if e is not None else 7))**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
k=smooth(5.2,1.2,road)*(shore>0);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
# the sand at the foot of the Rope, and the pool under St Paul's
BEACH=(-188.,-193.);d=np.hypot(gx-BEACH[0],(gz-BEACH[1]));k_=smooth(13,5,d);h=np.where((k_>0)&(shore>-3),h*(1-k_)+k_*np.clip(.35+.12*shore,.15,1.2),h)
# and the landing in Bounty Bay, which men have levelled out of the rock, at the foot of the Hill of Difficulty
LAND=(-125.5,-37.5);d=np.hypot(gx-LAND[0],gz-LAND[1]);k_=smooth(19,4.5,d);h=np.where((k_>0)&(shore>-1.5),h*(1-k_)+k_*np.clip(.9+.12*shore,.75,1.7),h)
POOL=tuple(map(float,local(-25.07552,-130.08893)))
# --- the square ---
base=round(hs*SCALE*4)/4;d=np.maximum(np.maximum(np.abs(gx)-14.5,0),np.maximum(np.maximum(-gz-9.2,gz-8.2),0));k=smooth(15,0,d);h=h*(1-k)+base*k;h=np.where(d<=0,base-.03,h)
h=np.where(shore>0,np.maximum(h,.12),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy)
ok=(shore>1.)&((steep<.82)|(road<.9)|(np.hypot(gx-BEACH[0],gz-BEACH[1])<8)|(np.hypot(gx-LAND[0],gz-LAND[1])<7)&(steep<1));names=nd.label(ok)[0];home=names[int(round(-z0/STEP)),int(round((0-x0)/STEP))];walk=names==home
# --- what covers it ---
wood=np.zeros(h.shape,bool);meadow=np.zeros(h.shape,bool)
for t,q in W:
    if len(q)<4:continue
    if t.get('natural') in('wood','scrub'):wood|=at(mask([line(q)]))
    if t.get('landuse') in('grass','meadow','farmland','orchard') or t.get('leisure')=='pitch':meadow|=at(mask([line(q)]))
def near(lat,lon,r):
    x,z=local(lat,lon);return smooth(r,r*.45,np.hypot(gx-x,gz-z))
ragged=.55+1.1*fbm(gx/23+31,gz/23,4)
red=ragged.clip(0,1)*np.maximum.reduce([near(-25.07022,-130.09507,80),near(-25.07148,-130.09621,48),near(-25.0672,-130.1185,55),near(-25.0750,-130.0985,46)])
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/14,gz/14+8,3)
town=smooth(120,40,np.hypot(gx*.55,(gz+16)))
trees=np.clip(.62+1.5*n1+.8*n2-.55*town-1.1*red+.7*wood-1.2*meadow,0,1)*smooth(1.25,.8,steep)*smooth(3,14,shore)*smooth(.8,3.4,road)
rock=np.maximum(smooth(.85,1.35,steep+.25*n2),smooth(4,1,shore))
houses=[]
for t,q in W:
    if t.get('building') and len(q)>3:
        l=line(q)[:-1];c=l.mean(0);s=np.roll(l,-1,0)-l;L=np.hypot(*s.T);i=int(L.argmax());a=math.atan2(s[i][1],s[i][0]);u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]]);w,dd=np.ptp(l@u),np.ptp(l@v);houses.append([*c,w,dd,a,t.get('name','')])
json_places={(e.get('tags') or {}).get('name'):[*map(float,local(e['lat'],e['lon']))] for e in E if e['type']=='node' and (e.get('tags') or {}).get('name')}
if SEE:
    lit=np.clip(.55+(-sx*.8+sy*.3)*.5,.1,1.1);c=np.stack([70+100*rock-30*trees+60*red,95+40*rock-22*trees-10*red,50+45*rock-14*trees-10*red],-1)*lit[...,None]*1.3
    c=np.where((shore>0)[...,None],c,[40,70,100]);c=np.where((walk&(shore>0))[...,None],c,c*.62);f=5;im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(230,190,130) if k_!='path' else (255,120,90),width=3)
    for a in houses:x,y=q(a[0],a[1]);dr.rectangle([x-3,y-3,x+3,y+3],fill=(255,255,255))
    for n,(x,z) in json_places.items():
        if n and x0<x<x0+nx*STEP and z0<z<z0+nz*STEP:x,y=q(x,z);dr.ellipse([x-3,y-3,x+3,y+3],fill=(255,240,0));dr.text((x+5,y-5),n[:22],fill=(255,255,255))
    x,y=q(0,0);dr.rectangle([x-8,y-6,x+8,y+4],outline=(255,0,255));im.save(SEE+'/plan.png')
print('grid',nx,nz,'from',x0,z0,'square at',base,'highest',h.max(),'land cells',int((shore>0).sum()),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'houses',len(houses),'track m',sum(len(t[2])*1.5 for t in tracks))
gg=np.gradient(nd.gaussian_filter(real,3));i,j=int(-z0/STEP),int(-x0/STEP);print('downhill at the square (x,z)',-gg[1][i,j],-gg[0][i,j])

# --- houses: the larger ones, spaced out, since at a quarter of the size the village would stand shoulder to shoulder ---
kept=[];quiet=[(*local(*q[:2]),q[2]) for q in ((-25.0648,-130.1012,13),(-25.06800,-130.10570,17),(-25.06868,-130.09614,17),(-25.07358,-130.10560,13),(-25.06440,-130.10670,14))]
for x,z,w,d,a,n in sorted(houses,key=lambda q:-q[2]*q[3]):
    if w*d<2.4 or abs(x)<20 and -17<z<13:continue
    r=float(sample(road,np.array([[x,z]]))[0]);
    if r<1.7 or float(sample(steep,np.array([[x,z]]))[0])>.55 or any(math.hypot(x-k[0],z-k[1])<9.5 for k in kept) or any(math.hypot(x-k[0],z-k[1])<k[2] for k in quiet):continue
    W_,D_=min(7.5,max(4.2,w*1.35)),min(5.4,max(3.4,d*1.35));kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(-a,3),n])
hd=np.full(h.shape,99.)
for x,z,w,d,a,n in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(3.4,.6,q);h=h*(1-k)+v*k
# --- the places to be found, each on ground one can stand on ---
def top(lat,lon,r):
    x,z=local(lat,lon);m=np.where(np.hypot(gx-x,gz-z)<r,h,-99);i,j=np.unravel_index(m.argmax(),m.shape);return gx[i,j],gz[i,j]
want={'landing':LAND,'point':top(-25.0697,-130.0944,45),'cave':local(-25.06440,-130.10670),'summit':top(-25.0684,-130.1130,60),'radio':local(-25.07358,-130.10560),'rope':BEACH,'pool':local(-25.07535,-130.08905),'tedside':(362.,8.),'lookout':(272.,96.),'grave':local(-25.0648,-130.1012),'banyan':local(-25.06800,-130.10570)}
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9);i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>7:print('  far to',k_,round(float(m[i,j]),1))
# --- signposts: where the ways to them part ---
import heapq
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
# the square is reached by its gate
hub=[int(np.hypot(A[:,0],A[:,1]-6.8).argmin())];gate=int(np.hypot(A[:,0],A[:,1]-9.6).argmin())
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
    if pad(A[i:i+1]+0)[0] or abs(pts[i][0])<16 and abs(pts[i][1])<14:continue
    H_=[a for k_ in routes if (a:=heading(i,routes[k_][1])) is not None];n=[]
    for a in H_:
        if all(abs(math.remainder(a-b,2*math.pi))>.7 for b in n):n.append(a)
    if len(n)>=3:cand.append((len(n),i))
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['landing'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>30 for q in posts):posts.append([*pts[i],i])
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
# --- trees: broad-leaved, palms, pandanus, banyans and a few pines ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-(9 if k in('banyan',) else 6.5) for k,v in stands.items()]+[np.hypot(gx-q[0],gz-q[1])-1.5 for q in signs]);grow=trees*smooth(1.2,3.5,hd)*(clear>0)*(np.maximum(np.abs(gx)-15,np.maximum(-gz-10.5,gz-9.5))>0)
T=[];cells={};r2=np.random.default_rng(1814);tries=r2.random((90000,4))
VIEWS=[(0,0),BEACH,POOL]
spots=[]
for u,v,q,s_ in tries:
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP));g=grow[i,j];y=h[i,j];near_town=town[i,j]
    if g<.05 or q>g:continue
    k=0
    if y<13 and s_<.42 or near_town>.45 and s_<.3:k=1
    elif shore[i,j]<26 and s_<.7:k=2
    elif s_>.985 and y>8:k=3
    elif .97<s_<=.985 and near_town>.2:k=4
    gap=[4.3,3.4,3.6,15,8][k];c=(int(x//15),int(z//15));clash=False
    for a in range(-1,2):
        for b in range(-1,2):
            for X,Z,K in cells.get((c[0]+a,c[1]+b),[]):
                if math.hypot(X-x,Z-z)<max(gap,[4.3,3.4,3.6,15,8][K])*(1 if K==3 or k==3 else .5+.5*1):clash=True;break
            if clash:break
        if clash:break
    if clash or sample(road,np.array([[x,z]]))[0]<(5 if k==3 else 1.6):continue
    cells.setdefault(c,[]).append((x,z,k));T.append([x,z,k,.75+.55*((s_*97)%1)])
from collections import Counter
print('houses kept',len(kept),'trees',len(T),Counter(t[2] for t in T),'pool',POOL)
# --- the ground from above, sun and shadow in it ---
PXM=.5;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest');X=X+x0;Z=Z+z0
H=up(h,1);Hs=up(nd.gaussian_filter(h,.7),3);SH=up(shore);RO=up(np.minimum(road,30));ST=up(steep);RK=up(rock);RD=up(red);TR=up(trees);TW=up(town)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(103);sunv=(math.sin(B)*fx[0]+math.cos(B)*fx[1],math.sin(B)*fz[0]+math.cos(B)*fz[1]);ALT=math.radians(31)
R=Hs+.35*f1*(1+2*RK)+.12*f2*(1+3*RK);dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
tall=Hs.copy();yy,xx=(Z-z0)/PXM,(X-x0)/PXM
canopy=np.zeros_like(Hs)
for x,z,k,s_ in T:  # each tree darkens the ground it stands on, longest away from the sun
    r=[2.1,1.3,1.4,6.5,1.6][k]*s_;cx,cz=(x-x0-sunv[0]*r*.8)/PXM,(z-z0-sunv[1]*r*.8)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.5);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
shade=np.zeros_like(Hs)
for t in np.arange(1.5,130,1.6):
    ox,oz=sunv[0]*t/PXM,sunv[1]*t/PXM;q=nd.shift(Hs,(-oz,-ox),order=0,mode='nearest')-(Hs+t*math.tan(ALT));shade=np.maximum(shade,smooth(-.2-.01*t,.5+.02*t,q))
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,float);mix=lambda a,b,t:a+(b-a)*t[...,None]
grass=mix(np.broadcast_to(C(104,112,58),(gh,gw,3)),C(138,130,76),smooth(-.25,.35,f1+.5*f3));fern=mix(np.broadcast_to(C(62,78,40),(gh,gw,3)),C(88,98,50),smooth(-.3,.3,f1))
col=mix(grass,fern,np.clip(TR*1.3+.25*f1-.35*TW,0,1));col=mix(col,C(72,60,42),np.clip(TR-.35,0,1)*.65*smooth(-.1,.4,f2+.4*f1))
col=mix(col,C(134,82,58),smooth(.25,.8,RD+.5*f1+.2*f2));col=mix(col,C(136,78,50),smooth(.08,.3,f3-.25*TR+.2*f1-.12)*.55*(1-TW))
stone=mix(np.broadcast_to(C(74,66,60),(gh,gw,3)),C(132,112,92),smooth(-.3,.45,fbm(X/5,(Z+Hs*2)/5,4)+.6*vn(Hs*.9+f1*2,f3*4)));stone=mix(stone,C(142,84,58),smooth(.12,.4,fbm(X/21+5,Z/21,3))*.6)
col=mix(col,stone,smooth(.3,.7,RK+.4*f1))
col=mix(col,C(58,54,52),smooth(3.2,.8,SH+1.2*f1)*.85);bd=np.hypot(X-BEACH[0],Z-BEACH[1]);col=mix(col,C(150,134,108),smooth(9.5,7,bd+2*f1)*(SH>-2))
col=mix(col,C(138,98,68),smooth(.7,-.35,RO+.7*f1+.3*f2)*.95);col=mix(col,C(104,72,50),smooth(.25,-.2,np.abs(np.abs(RO+.55)-.55)+.4*f2)*.35*(RO<1));col=mix(col,C(118,112,60),smooth(.35,.0,np.abs(RO-1.0)+.8*np.abs(f1))*.5)
col=col*(1+.18*f2+.10*f1)[...,None]
amb,warm=C(.46,.52,.60),C(.98,.86,.66);col=col*(amb*(1-hollow)[...,None]*(1-.42*canopy)[...,None]+warm*(sunlit*(1-.78*canopy))[...,None]*1.15)
under=C(46,42,38)+(C(74,62,50)-C(46,42,38))*smooth(-.1,.2,f1)[...,None];  # the sea itself is drawn over it: this is wet rock, for a cliff's foot shows it
col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
light=nd.zoom((amb.mean()*(1-hollow)+warm.mean()*sunlit)[:(nz-1)*6,:(nx-1)*6],1/6,order=1);light=np.pad(light,((0,nz-light.shape[0]),(0,nx-light.shape[1])),mode='edge')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/pitcairn',exist_ok=True);img.save('assets/pitcairn/ground.jpg',quality=80,optimize=True,progressive=True)
# --- all that pitcairn-land.js reads ---
places={k:[round(v[0],1),round(v[1],1)] for k,v in json_places.items() if k and x0<v[0]<x0+nx*STEP and z0<v[1]<z0+nz*STEP}
info={'nx':nx,'nz':nz,'step':STEP,'x0':float(x0),'z0':float(z0),'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':round(TURN,4),'trees':len(T),'houses':kept,'spots':stands,'signs':signs,'places':places,'beach':BEACH,'pool':[round(v,1) for v in POOL],
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
ground=np.where(np.maximum(np.abs(gx)-14.5,np.maximum(-gz-9.2,gz-8.2))<=0,0,np.clip(255*(1-rock)*smooth(.3,2.2,road)*smooth(2,7,shore)*smooth(-.5,1.5,hd)*(1-.8*red)*smooth(9,12,np.hypot(gx-BEACH[0],gz-BEACH[1])),0,255)).astype(np.uint8)
dist=np.clip(128+shore*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,120)*256).astype('<i2').tobytes()+np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
gz_=gzip.compress(body,9,mtime=0);open('assets/pitcairn/land.bin.gz','wb').write(gz_);print('land',len(body),len(gz_),'ground',img.size,os.path.getsize('assets/pitcairn/ground.jpg'))
if SEE:img.save(SEE+'/ground.png')
# --- the sky: a little after sunrise. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.3)**2);low=C(196,196,192)+(C(244,214,168)-C(196,196,192))*warmth[...,None];mid=C(150,174,194);high=C(66,104,146)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(.04,.42,c1+.25*c2-.05)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.62)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.3+.4*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/pitcairn/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/pitcairn/sky.jpg'))
