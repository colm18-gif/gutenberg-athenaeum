#!/usr/bin/env python3
"""Makes the Settlement plain of Tristan da Cunha for tristan-land.js, a quarter of its real size and in its true proportions: from Pigbite and
the lava of 1961, through Edinburgh of the Seven Seas, along the one road to the Potato Patches, and up to the edge of the Base. Run by hand:
  python3 -I scripts/tristan-land.py <Copernicus tile> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tile is Copernicus_DSM_COG_10_S38_00_W013_00_DEM.tif (heights every 30 m, from
copernicus-dem-30m.s3.amazonaws.com); the table is api.openstreetmap.org/api/0.6/map.json?bbox=-12.38,-37.125,-12.25,-37.03.
It writes assets/tristan: land.bin.gz (as scripts/pitcairn-land.py does, with the stone walls, and after the rest the whole mountain behind,
coarsely), ground.jpg (the ground from above, the evening sun in it) and sky.jpg. x is east and z south, from the middle of the cottage, which
stands where the Thatched House Museum does. Heights: (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under
COPERNICUS by the European Union and ESA; all rights reserved. Coast, tracks, walls and houses: (c) OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
import tifffile
TIF,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=.25;STEP=3.;BASE_AT=173.;LAT,LON=-37.06674,-12.305996;TURN=math.pi  # +z faces south
MX=111320*math.cos(math.radians(LAT));MY=110980.
fx,fz=(1.,0.),(0.,-1.)
def local(lat,lon):return (np.asarray(lon)-LON)*MX*SCALE,-(np.asarray(lat)-LAT)*MY*SCALE
def world(x,z):return LAT-z/SCALE/MY,LON+x/SCALE/MX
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
x0,x1,z0,z1=-732.,384.,-174.,786.;nx,nz=int((x1-x0)/STEP)+1,int((z1-z0)/STEP)+1
loose=[line(q) for t,q in W if t.get('natural')=='coastline'];pieces=[]
while loose:
    a=loose.pop();grew=True
    while grew:
        grew=False
        for i,b in enumerate(loose):
            if np.hypot(*(a[-1]-b[0]))<.05:a=np.concatenate([a,b[1:]]);loose.pop(i);grew=True;break
            if np.hypot(*(b[-1]-a[0]))<.05:a=np.concatenate([b,a[1:]]);loose.pop(i);grew=True;break
    pieces.append(a)
F=6
def mask(polys,f=F):
    im=Image.new('L',(nx*f,nz*f));d=ImageDraw.Draw(im)
    for p in polys:
        if len(p)>2:d.polygon([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in p],fill=255)
    return np.asarray(im)>0
at=lambda a:a[::F,::F][:nz,:nx]
# (a coast cut by the table's edge is closed by the sea's side of the box: the land lies to the south-east)
def closed(c):
    if np.hypot(*(c[0]-c[-1]))<1:return c
    a,b=(c[0],c[-1]) if c[0][0]>c[-1][0] else (c[-1],c[0]);inner=c if c[0][0]>c[-1][0] else c[::-1]
    return np.concatenate([inner,[[b[0],4000],[4000,4000],[4000,a[1]]]])
print('coast',[(len(c),c[0].round(),c[-1].round()) for c in pieces])
m=mask([closed(c) for c in pieces]);fine=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F;shore=at(fine)
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
# --- the heights ---
tif=tifffile.imread(TIF).astype(float);r0,c0=150,2250;cut=tif[r0:r0+440,c0:c0+720].copy();n_=tif.shape[0]
rr,cc=np.mgrid[r0:r0+440,c0:c0+720];wx,wz=local(-37-rr/n_,-13+cc/n_);big=Image.new('L',(720,440));ImageDraw.Draw(big)
sea_=nd.map_coordinates(fine,[(wz-z0)/STEP*F,(wx-x0)/STEP*F],order=1,mode='nearest')<0
low=np.where((sea_&(wx>x0)&(wx<x1)&(wz>z0)&(wz<z1))|(cut<.8),np.nan,cut);idx=nd.distance_transform_edt(np.isnan(low),return_distances=False,return_indices=True);cut2=low[tuple(idx)]
def survey(x,z,a=cut2,order=3):
    la,lo=world(x,z);return nd.map_coordinates(a,[(-37-la)*n_-r0,(lo+13)*n_-c0],order=order,mode='nearest')
real=survey(gx,gz);h=np.maximum(real,1)*SCALE;hs=float(survey(np.array([0.]),np.array([0.]))[0])
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
# the lava of 1961: black blocks, heaped and broken
lavas=[line(q) for t,q in W if t.get('name')=='1961 Volcano Eruption Field'];lv=mask(lavas);ld=at((nd.distance_transform_edt(lv)-nd.distance_transform_edt(~lv))*STEP/F);lava=smooth(-1.5,3,ld+1.6*fbm(gx/9,gz/9,3))
ridge=lambda a:1-2*np.abs(a)
h=h+fbm(gx/26,gz/26,4)*.5*smooth(3,14,shore)*(1+1.4*smooth(.4,1,steep))+np.abs(vn(gx/9+3,gz/9))*-2.1*smooth(.5,1.1,steep)*smooth(2,9,shore)+1.3*fbm(gx/11,gz/11,3)*smooth(.45,1,steep)
h=h+lava*(ridge(vn(gx/8,gz/8+5))*.9+ridge(vn(gx/4.4+9,gz/4.4))*.55-.3)*smooth(0,5,shore)
# the gulches, dry most of the year and full of boulders
gulch=np.full(h.shape,99.)
for t,q in W:
    if t.get('waterway')!='stream' or len(q)<2:continue
    im=Image.new('L',(nx*3,nz*3),255);ImageDraw.Draw(im).line([((x-x0)/STEP*3,(z-z0)/STEP*3) for x,z in line(q)],fill=0,width=1);a=np.asarray(im)
    if a.min()>0:continue
    gulch=np.minimum(gulch,nd.distance_transform_edt(a)[::3,::3][:nz,:nx]*STEP/3)
h=h-1.3*smooth(4.6,.8,gulch)*smooth(1,8,shore)*(1-lava)
h=np.where(shore>0,np.minimum(h,.25+shore*(1.5+.8*vn(gx/17,gz/17))+.35*np.maximum(shore,0)**1.5),-.4-np.minimum(-shore,40)*.17)
# --- the tracks ---
KEEP={'path':1.2,'track':1.5,'residential':1.6,'unclassified':1.9,'service':1.4};ways=[]
inbox=lambda l:l[(l[:,0]>x0+18)&(l[:,0]<x1-18)&(l[:,1]>z0+18)&(l[:,1]<z1-18)]
for t,q in W:
    if t.get('highway') in KEEP and len(q)>1:
        l=line(q);k=inbox(l)
        if len(k)<2 or t.get('service')=='driveway':continue
        ways.append([t.get('name') or '',t['highway'],k,None])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
# From the cottage's yard, by its gate, to the nearest way; the ends are looked for on the map.
GX=1.45
allpts=np.concatenate([even(w[2]) for w in ways]);
def nearest(x,z,far=0):
    d=np.hypot(allpts[:,0]-x,allpts[:,1]-z);d=np.where(d<far,1e9,d);return allpts[int(d.argmin())]
j_=nearest(GX,-22);print('nearest ways',nearest(0,0),j_,nearest(GX,-22,14))
JUNCTION=[float(v) for v in j_]
ways.append(['To the cottage','track',np.array([[GX,-6.6],[GX,-9.5],[(GX+JUNCTION[0])/2,(-9.5+JUNCTION[1])/2],JUNCTION],float),None])
# Where the climb comes out on the Base it is down in a gulch: a short spur goes to the place near by with the widest view of the plain.
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
up_=[even(w[2]) for w in ways if w[1]=='path' and w[2][:,1].max()>450][0];uy=sample(h,up_);TOP=up_[int(np.argmax(uy>BASE_AT))]
look=np.array([local(*q) for q in ((-37.06839,-12.30992),(-37.0670,-12.3130),(-37.06351,-12.3129),(-37.0668,-12.3060),(-37.0655,-12.3165),(-37.06900,-12.3045),(-37.0745,-12.3160),(-37.0660,-12.3090))]).astype(float);best=(-1,)
for i in range(0,nz):
    for j in range(0,nx):
        d=math.hypot(gx[i,j]-TOP[0],gz[i,j]-TOP[1])
        if d>75 or h[i,j]<BASE_AT-22 or steep[i,j]>.6:continue
        n=0
        for q in look:
            t=np.linspace(.03,.97,90);p_=np.array([gx[i,j],gz[i,j]])+(q-[gx[i,j],gz[i,j]])*t[:,None];e=h[i,j]+1.7;y=e+(float(sample(h,q[None])[0])+2-e)*t;n+=bool((sample(h,p_)<y).all())
        if n-d/200>best[0]:best=(n-d/200,float(gx[i,j]),float(gz[i,j]),n)
print('lookout',best,'from',TOP,'height',float(sample(h,np.array([best[1:3]]))[0]));BASE=best[1:3]
ways.append(['To the lookout','path',np.array([TOP,[(TOP[0]+BASE[0])/2+2,(TOP[1]+BASE[1])/2],BASE],float),None])
pad=lambda p:(np.abs(p[:,0])<5.4)&(p[:,1]>-7.6)&(p[:,1]<4.2)
tracks=[(w[0],w[1],even(w[2]),w[3]) for w in ways];tracks=[(n,k,(p if n=='To the cottage' else p[~pad(p)]),e) for n,k,p,e in tracks];tracks=[t for t in tracks if len(t[2])>1]
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
# the ground the cottage stands on
base=round(hs*SCALE*4)/4+.25;d=np.maximum(np.maximum(np.abs(gx)-7.2,0),np.maximum(np.maximum(-gz-10.4,gz-6.),0));k=smooth(11,0,d);h=h*(1-k)+base*k
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);climb=np.zeros(h.shape,bool);soft=nd.gaussian_filter(h,1.6)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest');half=KEEP[k]
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/7)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
        if k=='path':climb[i0:i1,j0:j1]|=d<4
k=smooth(4.6,1.0,road)*(shore>0);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
d=np.maximum(np.maximum(np.abs(gx)-7.2,0),np.maximum(np.maximum(-gz-10.4,gz-6.),0));h=np.where(d<=0,base-.03,h)
# the harbour's quay is laid level
QUAY=tuple(map(float,local(-37.06415,-12.31285)));d=np.hypot(gx-QUAY[0],gz-QUAY[1]);k_=smooth(15,5,d);h=np.where((k_>0)&(shore>-1.5),h*(1-k_)+k_*np.clip(.95+.1*shore,.8,1.5),h)
h=np.where(shore>0,np.maximum(h,.12),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy)
edge=(gx>x0+14)&(gx<x1-14)&(gz>z0+14)&(gz<z1-14)
ok=(shore>1.)&edge&(((steep<.78)&(lava<.5))|(road<np.where(climb,1.7,1.1)));names=nd.label(ok,np.ones((3,3)))[0];walk=names==names[int(round(-z0/STEP)),int(round(-x0/STEP))]
# --- what covers it ---
S_={k:np.zeros(h.shape,bool) for k in('scrub','field','grass')}
for t,q in W:
    if len(q)<4:continue
    k='scrub' if t.get('natural') in('scrub','heath','wood') else 'field' if t.get('landuse') in('farmland','allotments') else None
    if k:S_[k]|=at(mask([line(q)]))
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/14,gz/14+8,3);field=smooth(0,1,S_['field'].astype(float));town=smooth(150,60,np.hypot((gx+80)*.75,gz-20))
fernland=np.clip(.75*S_['scrub']+smooth(.28,.6,steep)*.9+.7*n1-.15,0,1)*smooth(4,16,shore)*(1-lava)*(1-field);fernland=fernland*smooth(.06,.3,steep+.25*S_['scrub'])
rock=np.maximum(smooth(.95,1.6,steep+.3*n2),smooth(3.5,1,shore))*(1-lava)
houses=[];roofs={'#d87a7a':0,'#4994c4':2,'#b8efff':2,'#88947c':1}
for t,q in W:
    if t.get('building') and len(q)>3 and t['building'] not in('container','chicken_coop','greenhouse','storage_tank','roof','ruins','construction'):
        l=line(q)[:-1];c=l.mean(0);s=np.roll(l,-1,0)-l;L=np.hypot(*s.T);i=int(L.argmax());a=math.atan2(s[i][1],s[i][0]);u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]]);houses.append([*c,np.ptp(l@u),np.ptp(l@v),a,t.get('name',''),roofs.get(t.get('roof:colour'),3 if t.get('roof:colour') else int(abs(c[0]*7+c[1]*3))%4)])
# --- the walls, dry stone, in short lengths; none across a way or against the cottage ---
walls=[];wd=np.full(h.shape,99.);hedges=[]
for t,q in W:
    b=t.get('barrier')
    if b not in('wall','retaining_wall','hedge') or len(q)<2:continue
    l=inbox(line(q))
    if len(l)<2:continue
    for a,c in zip(l,l[1:]):
        D=float(np.hypot(*(c-a)));n=max(1,int(round(D/2.6)))
        if D<.5:continue
        for i in range(n):
            u,v=a+(c-a)*i/n,a+(c-a)*(i+1)/n;m_=(u+v)/2
            if sample(road,m_[None])[0]<.75 or abs(m_[0])<9 and -26<m_[1]<8 or sample(shore,m_[None])[0]<2.5 or sample(lava,m_[None])[0]>.3:continue
            if b=='hedge':hedges.append(m_);continue
            walls.append([float(m_[0]),float(m_[1]),D/n,math.atan2(c[1]-a[1],c[0]-a[0])])
# --- houses: spaced out, since at a quarter of the size the village would stand shoulder to shoulder ---
def top(lat,lon,r):
    x,z=local(lat,lon);m=np.where(np.hypot(gx-x,gz-z)<r,h,-99);i,j=np.unravel_index(m.argmax(),m.shape);return gx[i,j],gz[i,j]
want={'harbour':(QUAY[0]+4,QUAY[1]+7),'longboat':local(-37.06663,-12.31345),'church':local(-37.06839,-12.30992),'cemetery':local(-37.06604,-12.30909),'volcano':local(-37.06985,-12.30519),'pigbite':local(-37.06488,-12.29161),'hottentot':local(-37.06560,-12.31670),
 'hillpiece':top(-37.08119,-12.32208,45),'patches':(-575.,540.),'base':BASE}
kept=[];quiet=[(*map(float,want[k]),r) for k,r in (('church',12),('cemetery',11),('longboat',12),('harbour',9))]
for x,z,w,d,a,n,c in sorted(houses,key=lambda q:-q[2]*q[3]):
    if w*d<(1.0 if z>380 else 2.2) or abs(x)<15 and -34<z<13 or not(x0+20<x<x1-20 and z0+20<z<z1-20) or "St Mary's"==n:continue
    P_=np.array([[x,z]])
    if sample(road,P_)[0]<1.5 or sample(steep,P_)[0]>.45 or sample(shore,P_)[0]<5 or sample(lava,P_)[0]>.2 or any(math.hypot(x-k[0],z-k[1])<(9.8 if z<380 else 8) for k in kept) or any(math.hypot(x-k[0],z-k[1])<k[2] for k in quiet):continue
    far_=z>380;W_,D_=(3.3,2.7) if far_ else (min(8.6,max(5.6,w*1.45)),min(5.,max(3.9,d*1.4)));kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(-a if math.cos(a)<0 else math.pi-a,3),n,4 if far_ else c])
hd=np.full(h.shape,99.)
for x,z,w,d,*_ in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(3.2,.6,q);h=h*(1-k)+v*k
walls=[q for q in walls if all(math.hypot(q[0]-k[0],q[1]-k[1])>max(k[2],k[3])*.62+q[2]/2 for k in kept)]
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9)
    if m.min()>6:m=np.where(walk,np.hypot(gx-x,gz-z),1e9)
    i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>7:print('  far to',k_,round(float(m[i,j]),1))
walls=[q for q in walls if all(math.hypot(q[0]-v[0],q[1]-v[1])>3.6+q[2]/2 for v in stands.values())]
im=Image.new('L',(nx*F,nz*F),255);dr=ImageDraw.Draw(im)
for x,z,l,a in walls:dr.line([((x-math.cos(a)*l/2-x0)/STEP*F,(z-math.sin(a)*l/2-z0)/STEP*F),((x+math.cos(a)*l/2-x0)/STEP*F,(z+math.sin(a)*l/2-z0)/STEP*F)],fill=0)
wallfine=nd.distance_transform_edt(np.asarray(im))*STEP/F
if SEE:
    lit=np.clip(.6+(sx*.6+sy*.5)*.5,.1,1.1);c=np.stack([80+80*rock,110-10*rock-30*fernland,56+40*rock],-1)*(1-.75*lava)[...,None]*lit[...,None]*1.3;c=np.where((shore>0)[...,None],c,[40,70,100]);c=np.where((walk|(shore<=0))[...,None],c,c*.62);f=4
    im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(240,200,130) if k_!='path' else (255,120,90),width=2)
    for x,z,l,a in walls:dr.line([q(x-math.cos(a)*l/2,z-math.sin(a)*l/2),q(x+math.cos(a)*l/2,z+math.sin(a)*l/2)],fill=(190,190,190))
    for a in kept:x,y=q(a[0],a[1]);dr.rectangle([x-3,y-3,x+3,y+3],fill=(255,255,255))
    for n,(x,z) in stands.items():x,y=q(x,z);dr.ellipse([x-4,y-4,x+4,y+4],fill=(255,0,255));dr.text((x+6,y-6),n,fill=(255,255,255))
    x,y=q(0,0);dr.rectangle([x-6,y-6,x+6,y+6],outline=(255,240,0));im.save(SEE+'/plan2.png')
print('grid',nx,nz,'cottage at',base,'highest',h.max(),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'houses',len(kept),'of',len(houses),'walls',len(walls),'hedges',len(hedges))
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
hub=[int(np.hypot(A[:,0]-GX,A[:,1]+7.2).argmin())];gate=int(np.hypot(A[:,0]-JUNCTION[0],A[:,1]-JUNCTION[1]).argmin())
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
    if math.dist(pts[i],JUNCTION)<20:continue
    H_=[a for k_ in routes if (a:=heading(i,routes[k_][1])) is not None];n=[]
    for a in H_:
        if all(abs(math.remainder(a-b,2*math.pi))>.7 for b in n):n.append(a)
    if len(n)>=3:cand.append((len(n),i))
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['harbour'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>42 for q in posts):posts.append([*pts[i],i])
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
# The first post stands where it is seen from the cottage's hearth, through the door and the gate.
signs[0]=[3.3,-17.4]+list(signs[0][2:])
# --- what grows: the island's own low trees on the steep ground, flax about the houses and in hedges, tussock by the sea ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-6.5 for v in stands.values()]+[np.hypot(gx-q[0],gz-q[1])-1.8 for q in signs])
bare=(np.maximum(np.abs(gx)-8.5,np.maximum(-gz-26,gz-7))>0)
T=[];cells={}
def plant(x,z,k,s,gap):
    if not(x0+4<x<x1-4 and z0+4<z<z1-4):return
    c=(int(x//12),int(z//12))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for X,Z in cells.get((c[0]+a,c[1]+b),[]):
                if math.hypot(X-x,Z-z)<gap:return
    P_=np.array([[x,z]])
    if sample(road,P_)[0]<1.2 or sample(hd,P_)[0]<.9 or sample(clear,P_)[0]<0 or not bare[int(round((z-z0)/STEP)),int(round((x-x0)/STEP))]:return
    cells.setdefault(c,[]).append((x,z));T.append([x,z,k,s])
for x,z in hedges:
    for o in(-.65,.65):plant(x+o,z+.2*o,1,.95,.8)
r2=np.random.default_rng(1816)
for x,z,w,d,*_ in kept:
    for i in range(4 if z<380 else 1):a=r2.random()*6.283;R=max(w,d)*.62+r2.random()*2.4;plant(x+math.cos(a)*R,z+math.sin(a)*R,1,.7+.4*r2.random(),1.1)
wild=np.clip(1.3*fernland-.25+.5*n2,0,1)*smooth(1.7,1.0,steep)
for u,v,q,s_ in r2.random((60000,4)):
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP))
    if lava[i,j]>.1 or shore[i,j]<3 or field[i,j]>0:continue
    if q<smooth(.3,.75,wild[i,j]*.75+.75*n1[i,j])*.5:plant(x,z,0,.65+.55*s_,2.6)
    elif shore[i,j]<30 and q<.22 and steep[i,j]<.8:plant(x,z,2,.7+.6*s_,2.1)
from collections import Counter
print('plants',len(T),Counter(t[2] for t in T))
# --- the ground from above, the low sun in it ---
PXM=.5;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest').astype(np.float32);X=(X+x0).astype(np.float32);Z=(Z+z0).astype(np.float32)
Hs=up(nd.gaussian_filter(h,.7),3);SH=up(shore);RO=up(np.minimum(road,30));RK=up(rock);FN=up(fernland);LV=up(lava);GU=up(np.minimum(gulch,30));FD=nd.map_coordinates(mask([line(q) for t,q in W if t.get('landuse') in('farmland','allotments')]).astype(float),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1);WL=nd.map_coordinates(np.minimum(wallfine,9),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1);TW=up(town)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(302);sunv=(math.sin(B)*fx[0]+math.cos(B)*fx[1],math.sin(B)*fz[0]+math.cos(B)*fz[1]);ALT=math.radians(26)
R=Hs+.22*f1*(1+3*RK)+.1*f2*(1+3*RK)+LV*(.8*(1-2*np.abs(f1))+.5*(1-2*np.abs(f2)));dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
canopy=np.zeros_like(Hs);yy,xx=(Z-z0)/PXM,(X-x0)/PXM
for x,z,k,s_ in T:
    r=[1.5,.8,.7][k]*s_;cx,cz=(x-x0-sunv[0]*r*.9)/PXM,(z-z0-sunv[1]*r*.9)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.4);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
for x,z,w,d,a,*_ in kept:  # a house's shadow, away from the sun
    r=max(w,d)*.62;cx,cz=x-sunv[0]*2.4,z-sunv[1]*2.4;q=int(9/PXM);i,j=int((cz-z0)/PXM),int((cx-x0)/PXM);s=np.s_[max(0,i-q):i+q,max(0,j-q):j+q];dd=np.hypot(X[s]-cx,Z[s]-cz);canopy[s]=np.maximum(canopy[s],smooth(r*1.25,r*.7,dd))
canopy=np.maximum(canopy,smooth(1.5,.2,np.abs(WL))*.55)
shade=np.zeros_like(Hs);t=1.5;small=Hs[::2,::2];sh2=np.zeros_like(small)
while t<150:
    q=nd.shift(small,(-sunv[1]*t/PXM/2,-sunv[0]*t/PXM/2),order=0,mode='nearest')-(small+t*math.tan(ALT));sh2=np.maximum(sh2,smooth(-.2-.01*t,.5+.02*t,q));t*=1.09;t+=.8
shade=nd.zoom(sh2,2,order=1)[:gh,:gw];shade=np.pad(shade,((0,gh-shade.shape[0]),(0,gw-shade.shape[1])),mode='edge')
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,np.float32);mix=lambda a,b,t:a+(b-a)*t[...,None].astype(np.float32);flat=lambda c:np.broadcast_to(c,(gh,gw,3))
turf=mix(flat(C(88,98,56)),C(116,114,68),smooth(-.25,.35,f1+.6*f3));fern=mix(flat(C(68,74,44)),C(102,90,54),smooth(-.3,.3,f1+.4*f3))
col=mix(turf,fern,np.clip(FN*1.3+.2*f1,0,1));furrow=.5+.5*np.sin((X*.35+Z)*3.1)
col=mix(col,mix(flat(C(82,64,46)),C(84,104,48),np.clip(.35+.5*f3+.9*furrow-.5,0,1)),np.clip(FD,0,1)*.9)
stone=mix(flat(C(66,60,56)),C(118,98,82),smooth(-.3,.45,fbm(X/5,(Z+Hs*2)/5,4)+.6*vn(Hs*.9+f1*2,f3*4)));stone=mix(stone,C(124,76,56),smooth(.16,.42,fbm(X/21+5,Z/21,3))*.5)
col=mix(col,stone,smooth(.3,.7,RK+.4*f1));col=mix(col,C(84,78,72),smooth(2.2,.5,GU+1.0*f1)*.85*(1-LV));col=mix(col,C(50,47,46),smooth(3.2,.8,SH+1.2*f1)*.9)
black=mix(flat(C(38,35,35)),C(74,62,56),smooth(-.1,.5,f2+.6*f1));black=mix(black,C(104,64,48),smooth(.2,.5,f3+.25*f1)*.5);col=mix(col,black,np.clip(LV,0,1))
col=mix(col,C(96,88,80),smooth(.6,-.3,RO+.5*f1+.25*f2)*.92);col=mix(col,C(112,112,62),smooth(.35,.0,np.abs(RO-.9)+.8*np.abs(f1))*.45*(1-LV));col=col*(1+.17*f2+.10*f1)[...,None]
amb,warm=C(.47,.51,.60),C(1.,.84,.62);col=col*(amb*(1-hollow)[...,None]*(1-.3*canopy)[...,None]+warm*(sunlit*(1-.6*canopy))[...,None]*1.2)
under=C(40,38,37)+(C(62,56,50)-C(40,38,37))*smooth(-.1,.2,f1)[...,None];col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
light=nd.zoom((amb.mean()*(1-hollow)+warm.mean()*sunlit)[:(nz-1)*6,:(nx-1)*6],1/6,order=1);light=np.pad(light,((0,nz-light.shape[0]),(0,nx-light.shape[1])),mode='edge')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/tristan',exist_ok=True);img.save('assets/tristan/ground.jpg',quality=72,optimize=True,progressive=True)
# --- the mountain behind, coarsely: what can be seen beyond the plain ---
fs=36.;fx0,fz0=-1080.,-216.;fnx,fnz=74,66;gX,gZ=np.meshgrid(fx0+np.arange(fnx)*fs,fz0+np.arange(fnz)*fs);la,lo=world(gX,gZ);whole=np.where(tif<.8,0,tif);far=nd.map_coordinates(nd.gaussian_filter(whole,1.),[(-37-la)*n_,(lo+13)*n_],order=1,mode='constant')*SCALE
fgz,fgx=np.gradient(far,fs);box=(gX>x0)&(gX<x1)&(gZ>z0)&(gZ<z1);far=far-np.where(box,1+.35*fs*np.hypot(fgx,fgz),0);ins=(gX>x0+fs*1.2)&(gX<x1-fs*1.2)&(gZ>z0+fs*1.2)&(gZ<z1-fs*1.2);west=(gX<x0)&(nd.map_coordinates(tif,[(-37-la)*n_,(lo+13)*n_],order=1,mode='constant')<12);far=np.where(ins,-160,np.where(west|(far<1.5),-30,far))
# --- all that tristan-land.js reads ---
info={'nx':nx,'nz':nz,'step':STEP,'x0':x0,'z0':z0,'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':round(TURN,4),'trees':len(T),'houses':kept,'spots':stands,'signs':signs,
 'walls':[[round(v,2) for v in q] for q in walls],'far':{'nx':fnx,'nz':fnz,'step':fs,'x0':fx0,'z0':fz0},
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
wallcoarse=at(np.pad(wallfine,((0,F),(0,F)),mode='edge'))
ground=np.where(np.maximum(np.abs(gx)-7.4,np.maximum(-gz-10.6,gz-6.2))<=0,0,np.clip(255*(1-rock)*(1-lava)*smooth(.3,2.2,road)*smooth(2,7,shore)*smooth(-.5,1.5,hd)*(1-field)*(.38+.62*np.clip(fernland*1.4,0,1)),0,255)).astype(np.uint8)
dist=np.clip(128+shore*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,127)*256).astype('<i2').tobytes() if h.max()<127 else None
if body is None:
    info['tall']=128;head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,250)*128).astype('<i2').tobytes()
body+=np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
body+=b' '*(-len(body)%2)+np.round(far*32).astype('<i2').tobytes()
gz2=gzip.compress(body,9,mtime=0);open('assets/tristan/land.bin.gz','wb').write(gz2);print('land',len(body),len(gz2),'ground',img.size,os.path.getsize('assets/tristan/ground.jpg'),'far highest',far.max())
if SEE:img.save(SEE+'/ground2.png')
# --- the sky: an evening after a gale. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.3)**2);low=C(196,196,192)+(C(244,214,168)-C(196,196,192))*warmth[...,None];mid=C(150,174,194);high=C(66,104,146)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(.04,.42,c1+.25*c2-.05)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.62)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.3+.4*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/tristan/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/tristan/sky.jpg'))
