# Cuts the pictures of the two scenes for the next release into small pieces:
# the clean heart / the green garden is laid over the old one piece by piece, a little per tap.
# Run: python3 design/heart/build.py   (writes assets/next and src/data/nextPieces.js)
import cv2, json, os, numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');S=os.path.join(ROOT,'design/heart/src/');O=os.path.join(ROOT,'assets/next/')
for f in os.listdir(O):os.remove(O+f)
rng=np.random.default_rng(4)
def noise(w,h,sx,sy):
    q=cv2.resize(rng.random((h//sy+2,w//sx+2)).astype('f'),(w,h),interpolation=cv2.INTER_CUBIC);return (q-q.min())/(q.max()-q.min())
def rank(t,m,lo,hi):
    v=np.sort(t[m]);return np.interp(t,v,np.linspace(lo,hi,len(v))).astype('f')
def webp(n,a,q=82):cv2.imwrite(O+n,a.clip(0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])
def pieces(name,img,al,t,N,q=80):
    """N pieces that, laid over each other in order, build img (with alpha al) exactly."""
    done=np.zeros(t.shape,'f');out=[]
    for i in range(N):
        c=np.clip(t*N-.5,0,N-1);M=np.clip(1-np.abs(c-i),0,1);M=M*M*(3-2*M)
        lo=np.floor(c);fr=c-lo;fr=fr*fr*(3-2*fr);M=np.where(lo==i,1-fr,np.where(lo+1==i,fr,0)).astype('f')
        a=np.where(done<.999,M/np.maximum(1e-3,1-done),0).clip(0,1);done=done+M
        a=a*al;ys,xs=np.where(a>.012)
        if len(ys)<20:continue
        x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        f=f'{name}_{len(out)}.webp';webp(f,np.dstack([img,a*255])[y0:y1,x0:x1],q)
        out.append([f,int(x0),int(y0),int(x1-x0),int(y1-y0),round((i)/N,3),round(1/N,3)])
    return out
P={}
# ---- heart ----
W=720;k=W/864
A=[cv2.resize(cv2.imread(S+f),(W,1280),interpolation=cv2.INTER_AREA).astype('f') for f in('heart_black.jpg','heart_red.jpg')]
yy,xx=np.mgrid[0:1280,0:W].astype('f');bad=np.zeros((1280,W),'u1')
for x0,y0,x1,y1 in((285,0,600,145),(190,330,710,1020),(140,1080,740,1420),(0,160,150,360),(740,840,864,970),(60,1320,275,1510)):bad[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=1
def basis(x,y):
    x=x/W*2-1;y=y/1280*2-1;return np.stack([x**i*y**j for i in range(4) for j in range(5) if i+j<6],-1)
B=basis(xx,yy);sel=(bad==0)&(np.random.default_rng(1).random(bad.shape)<.08)
G=[(B@np.linalg.lstsq(B[sel],a[sel],rcond=None)[0]).astype('f') for a in A]
box=np.zeros((1280,W),'u1');box[int(340*k):int(1012*k),int(195*k):int(700*k)]=1
def comps(m):return cv2.connectedComponentsWithStats(m.astype('u1'))
m0=((cv2.cvtColor(A[0].astype('u1'),6)<118)&(box>0));n,l,s,c=comps(m0);m0=(l==1+np.argmax(s[1:,4])).astype('u1')
hsv=lambda a:cv2.cvtColor(a.clip(0,255).astype('u1'),cv2.COLOR_BGR2HSV)[...,1].astype('f')
m1=(((np.abs(A[1]-G[1]).max(2)>38)|(np.abs(hsv(A[1])-hsv(G[1]))>48))&(box>0)).astype('u1');m1=cv2.morphologyEx(m1,2,np.ones((3,3)))|m0
n,l,s,c=comps(m1);m1=np.isin(l,[i for i in range(1,n) if s[i,4]>150]).astype('u1')
def matte(m):return np.clip(cv2.GaussianBlur(m.astype('f'),(0,0),.9)*1.25-.15,0,1)
def smooth(m):return np.clip((cv2.GaussianBlur(m.astype('f'),(0,0),2.2)-.5)*2.1+.5,0,1)  # a round line, without the steps of the pixels
X0,Y0,X1,Y1=156,280,592,850;cut=lambda a:a[Y0:Y1,X0:X1]
def clean(a,g,al):  # take the old background's colour out of the soft edge
    z=np.maximum(al,.25)[...,None];return np.where(al[...,None]<.98,((a-g*(1-z))/z).clip(0,255),a)
b0,b1=cut(m0),cut(m1);a0=cut(smooth(m0))
whole=cv2.morphologyEx(m1,3,np.ones((3,3)));only=cv2.dilate(((whole>0)&(cv2.dilate(m0,np.ones((9,9)))==0)).astype('u1'),np.ones((7,7)))
a1=cut(np.where(only>0,matte(m1),smooth(cv2.max(m0,whole*(cv2.dilate(m0,np.ones((9,9)))))))).astype('f');h,w=b0.shape;Y,X=np.mgrid[0:h,0:w].astype('f')
black=clean(cut(A[0]),cut(G[0]),a0);red=clean(cut(A[1]),cut(G[1]),a1)
webp('heart_black.webp',np.dstack([black,a0*255]),88)
near=cv2.dilate(b0,np.ones((5,5)))
fl=((b1>0)&(near==0)).astype('u1');n,l,s,c=comps(fl);big=[i for i in range(1,n) if s[i,4]>60]
t=.8*(Y/h)+.12*np.abs(X/w-.5)+.24*noise(w,h,18,120)+.13*noise(w,h,18,24)
body=cv2.dilate(b0,np.ones((9,9)))>0;t=rank(t,b0>0,0,.94)
P['heart']=pieces('heart',red,np.where(body&(cv2.dilate(np.isin(l,big).astype('u1'),np.ones((3,3)))==0),a1,0),t,18)
# each flower is a piece of its own: it opens
best=np.full((h,w),9e9,'f');own=np.zeros((h,w),int)
for i in big:
    d=cv2.distanceTransform((l!=i).astype('u1'),2,5);u=d<best;best[u]=d[u];own[u]=i
d0=cv2.distanceTransform((b0==0).astype('u1'),2,5)
order=sorted(big,key=lambda i:(d0[l==i].min()>9,(c[i][0]*7)%53));fs=[]  # what hangs on another flower comes last
for j,i in enumerate(order):
    a=np.where((own==i)&(best<6),a1,0);ys,xs=np.where(a>.02);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    f=f'flower_{j}.webp';webp(f,np.dstack([red,a*255])[y0:y1,x0:x1],88)
    # it grows from its point nearest to the heart
    d=cv2.distanceTransform((b0==0).astype('u1'),2,5);d=np.where(a>.4,d,9e9);r=np.unravel_index(np.argmin(d),d.shape)
    fs.append([f,int(x0),int(y0),int(x1-x0),int(y1-y0),round(.22+.62*j/max(1,len(order)-1),3),.12,int(r[1]-x0),int(r[0]-y0)])
P['flowers']=fs;P['heartSize']=[w,h]
# ---- cloud: how bright it is, is how solid it is ----
a=cv2.imread(S+'cloud.jpg').astype('f');g=a.max(2);g=cv2.GaussianBlur(g,(0,0),.8)
soft=cv2.GaussianBlur(g,(0,0),2.2)
core=(cv2.morphologyEx((g>70).astype('u1'),3,np.ones((41,41))));inside=np.clip(cv2.distanceTransform(core,2,5)/34,0,1);inside=inside*inside*(3-2*inside)
al=np.clip((soft*.6+g*.4-16)/185,0,1)**.85;al=np.maximum(al,inside)
# light at the thin edges, as a real cloud is with the sky behind it; its own shading further in
edge=np.array([252,250,248],'f');own=np.clip(158+a*.44,0,255);co=edge*(1-inside[...,None])+own*inside[...,None]
c0=np.dstack([co,al*255])[200:565,215:1085];c0=cv2.resize(c0,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA);webp('cloud.webp',c0,86);P['cloudSize']=[c0.shape[1],c0.shape[0]]
# ---- drop of water ----
D=64;y,x=np.mgrid[0:D*2,0:D].astype('f');cx,cy,r=D/2,D*1.35,D*.40
half=np.where(y>cy,np.sqrt(np.maximum(0,r*r-(y-cy)**2)),r*np.cos(np.clip((cy-y)/(D*1.2),0,1)*np.pi/2).clip(0,1)**1.5)
ins=np.clip((half-np.abs(x-cx))/1.4,0,1);rim=np.clip(1-(half-np.abs(x-cx))/(r*.55),0,1)
e=np.hypot((x-cx)/r,(y-cy)/r);col=np.zeros((D*2,D,3),'f')+np.array([250,244,236],'f');sh=.12+.5*rim**2
col=col*(1-.62*rim[...,None]**1.5)+np.array([120,92,70],'f')*.62*rim[...,None]**1.5
hi=np.exp(-(((x-cx+r*.38)/(r*.2))**2+((y-cy+r*.2)/(r*.34))**2));lo=np.exp(-(((x-cx-r*.2)/(r*.5))**2+((y-cy-r*.55)/(r*.22))**2))*.7
L=np.maximum(hi,lo)[...,None];col=col*(1-L)+255*L;al=np.clip(np.maximum(sh,L[...,0]),0,1)*ins
webp('drop.webp',cv2.resize(np.dstack([col,al*255]),(32,64),interpolation=cv2.INTER_AREA),92)
# ---- rose garden ----
W,H=720,1440;q=W/896;Y,X=np.mgrid[0:H,0:W].astype('f');Yo,Xo=Y/q,X/q
im=lambda f:cv2.resize(cv2.imread(S+f),(W,H),interpolation=cv2.INTER_AREA).astype('f')
for tag in('day','night'):
    wet,dry=im(f'rose_{tag}.jpg'),im(f'rose_{tag}_dry.jpg')
    if tag=='day':
        r=np.hypot((Xo-438)/186,(Yo-1008)/178)
        pk=((wet[...,2]-wet[...,1]>9)&(wet[...,2]>150)&(r<1.05)).astype('u1');pk=cv2.morphologyEx(cv2.morphologyEx(pk,2,np.ones((5,5))),3,np.ones((21,21)))
        n,l,s,c=comps(pk);rose=(l==1+np.argmax(s[1:,4]))
        land=.05+.42*np.clip((1792-Yo)/800,0,1)+.2*noise(W,H,60,60);far=.44+.16*np.clip((900-Yo)/420,0,1)+.12*noise(W,H,90,70);sky=.50+.18*noise(W,H,220,160)
        f=np.clip((Yo-860)/120,0,1);g=np.clip((Yo-520)/140,0,1);t=land*f+(1-f)*(far*g+sky*(1-g));t=np.clip(t*1.12,0,.72)
        t=np.where(rose,.66+.3*r+.06*noise(W,H,40,40),t).clip(0,1);T=t.astype('f')
        around=np.where(rose,cv2.inpaint((np.where(rose,0,t)*255).astype('u1'),rose.astype('u1'),5,cv2.INPAINT_TELEA)/255.,t).astype('f')
        RA=np.clip((cv2.GaussianBlur(rose.astype('f'),(0,0),1.6)-.5)*2.4+.5,0,1);ys,xs=np.where(RA>.01);RB=(xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3)
    fillm=cv2.dilate(rose.astype('u1'),np.ones((7,7)))
    def behind(a):  # what the rose hides, soft as the far valley is
        z=cv2.resize(cv2.inpaint(cv2.resize(a.astype('u1'),(W//4,H//4),interpolation=cv2.INTER_AREA),cv2.resize(fillm,(W//4,H//4),interpolation=0),4,cv2.INPAINT_TELEA),(W,H),interpolation=cv2.INTER_CUBIC).astype('f')
        m=cv2.GaussianBlur(fillm.astype('f'),(0,0),1.2)[...,None];return a*(1-m)+z*m
    cut2=lambda a:a[RB[1]:RB[3],RB[0]:RB[2]]
    cv2.imwrite(O+f'garden_{tag}.jpg',behind(dry).astype('u1'),[1,82])
    P[f'garden_{tag}']=pieces(f'garden_{tag}',behind(wet),np.ones((H,W),'f'),np.clip(around/.72,0,1).astype('f'),12,72)
    for p_ in P[f'garden_{tag}']:p_[5]=round(p_[5]*.74,3);p_[6]=round(p_[6]*.74,3)
    webp(f'rose_{tag}.webp',np.dstack([cut2(dry),cut2(RA)*255]),84)
    P[f'rose_{tag}']=pieces(f'rose_{tag}',cut2(wet),cut2(RA),np.clip((cut2(T)-.66)/.36,0,1).astype('f'),7,80)
    for p_ in P[f'rose_{tag}']:p_[5]=round(.64+p_[5]*.36,3);p_[6]=round(p_[6]*.36,3)
P['roseBox']=[int(v) for v in (RB[0],RB[1],RB[2]-RB[0],RB[3]-RB[1])];P['rose']=[438*q,1008*q,186*q];P['gardenSize']=[W,H]
# ---- the little picture on the "Beads & scene" button ----
def icon(n,rgba):
    h_,w_=rgba.shape[:2];m=max(h_,w_);o=np.zeros((m,m,4),'f');o[...,:3]=rgba[...,:3].mean((0,1));y0,x0=(m-h_)//2,(m-w_)//2;o[y0:y0+h_,x0:x0+w_]=rgba;webp(n,cv2.resize(o,(136,136),interpolation=cv2.INTER_AREA),90)
ys,xs=np.where(a1>.02);icon('icon_heart.webp',np.dstack([red,a1*255])[ys.min():ys.max()+1,xs.min():xs.max()+1])
wet=im('rose_day.jpg');ra=cv2.GaussianBlur(rose.astype('f'),(0,0),1);ys,xs=np.where(rose);icon('icon_rose.webp',np.dstack([wet,ra*255])[ys.min():ys.max()+1,xs.min():xs.max()+1])
# ---- small pictures for the picker (these are in every build) ----
def over(b,f,a):return b*(1-a[...,None])+f*a[...,None]
sky=np.linspace(0,1,300)[:,None,None]*np.array([-60,-20,8],'f')+np.array([232,222,208],'f');sky=np.repeat(sky,480,1).astype('f')
hs=.42;hr=cv2.resize(np.dstack([red,a1*255]),None,fx=hs,fy=hs,interpolation=cv2.INTER_AREA);yo=300-hr.shape[0]-4;xo=(480-hr.shape[1])//2
sky[yo:yo+hr.shape[0],xo:xo+hr.shape[1]]=over(sky[yo:yo+hr.shape[0],xo:xo+hr.shape[1]],hr[...,:3],hr[...,3]/255)
cl=cv2.resize(c0,None,fx=.44,fy=.44,interpolation=cv2.INTER_AREA);sky[4:4+cl.shape[0],125:125+cl.shape[1]]=over(sky[4:4+cl.shape[0],125:125+cl.shape[1]],cl[...,:3],cl[...,3]/255)
os.makedirs(os.path.join(ROOT,'assets/tiles'),exist_ok=True)
cv2.imwrite(os.path.join(ROOT,'assets/tiles/next_heart.jpg'),sky.clip(0,255).astype('u1'),[1,84])
g=im('rose_day.jpg')[590:1010];cv2.imwrite(os.path.join(ROOT,'assets/tiles/next_rose.jpg'),cv2.resize(g,(480,280),interpolation=cv2.INTER_AREA).astype('u1'),[1,82])
# ---- the table the app reads ----
R=lambda f:f'require("../../assets/next/{f}")'
row=lambda p:'['+', '.join([R(p[0])]+[str(v) for v in p[1:]])+']'
ls=lambda a:'[\n'+''.join(f'      {row(p)},\n' for p in a)+'    ]'
js=f'''// Made by design/heart/build.py. Do not edit by hand.
// The heart and the rose garden, cut into pieces: [picture, x, y, w, h, from, over]: a piece
// comes up between "from" and "from + over" of the goal. A flower also has the point it grows from.
// Every build has them: until the scenes can be chosen, their demo shows them (SceneDemo.js).
export const NEXT_ART = {{
  heart: {{
    size: {P['heartSize']}, black: {R('heart_black.webp')},
    pieces: {ls(P['heart'])},
    flowers: {ls(P['flowers'])},
  }},
  cloud: {{ size: {P['cloudSize']}, pic: {R('cloud.webp')} }},
  drop: {R('drop.webp')},
  icons: {{ heart: {R('icon_heart.webp')}, rose: {R('icon_rose.webp')} }},
  garden: {{
    size: {P['gardenSize']}, rose: {[round(v,1) for v in P['rose']]}, box: {P['roseBox']},
    day: {{ dry: {R('garden_day.jpg')}, pieces: {ls(P['garden_day'])}, rose: {R('rose_day.webp')}, petals: {ls(P['rose_day'])} }},
    night: {{ dry: {R('garden_night.jpg')}, pieces: {ls(P['garden_night'])}, rose: {R('rose_night.webp')}, petals: {ls(P['rose_night'])} }},
  }},
}};
'''
open(os.path.join(ROOT,'src/data/nextPieces.js'),'w').write(js)
# a sheet to look at
def comp(base,items,d,p):
    o=base.copy()
    for f,x,yv,w_,h_,fr,ov,*_ in items:
        z=np.clip((p-fr)/ov,0,1)
        if z>0:
            i=cv2.imread(O+f,-1).astype('f');i=i if i.shape[2]==4 else np.dstack([i,np.full(i.shape[:2],255,'f')]);o[yv:yv+h_,x:x+w_]=over(o[yv:yv+h_,x:x+w_],i[...,:3],i[...,3]/255*z)
    return o
rows=[]
for tag in('day','night'):
    def full(p):
        o=comp(cv2.imread(O+f'garden_{tag}.jpg').astype('f'),P[f'garden_{tag}'],0,p);z=cv2.imread(O+f'rose_{tag}.webp',-1).astype('f');x,y_,w_,h_=P['roseBox']
        o[y_:y_+h_,x:x+w_]=over(o[y_:y_+h_,x:x+w_],z[...,:3],z[...,3]/255);o[y_:y_+h_,x:x+w_]=comp(o[y_:y_+h_,x:x+w_],P[f'rose_{tag}'],0,p);return o
    g=[full(p) for p in(0,.25,.5,.75,.9,1)]
    print(tag,'max err at the end',np.abs(g[-1]-im(f'rose_{tag}.jpg')).mean())
    b=np.zeros((640,480,3),'f')+(np.array([225,232,238],'f') if tag=='day' else np.array([60,28,40],'f'))
    bb=b.copy();bb[35:605,22:458]=over(bb[35:605,22:458],black,a0);hh=[]
    for p in(0,.25,.5,.75,.9,1):
        z=bb.copy();z[35:605,22:458]=comp(z[35:605,22:458],P['heart'],0,p);z[35:605,22:458]=comp(z[35:605,22:458],P['flowers'],0,p);hh.append(cv2.resize(z,(300,400)))
    rows+=[np.hstack([cv2.resize(x,(300,600)) for x in g]),np.hstack(hh)]
cv2.imwrite('/tmp/next.jpg',np.vstack(rows).clip(0,255).astype('u1'))
