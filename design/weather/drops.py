# Films of real-looking water: on a bead, on the tassel, and rain rings on the pool. All loop.
import numpy as np,cv2,sys
from PIL import Image
A='/home/claude/daily-zikr-app/assets/weather/'
FPS=24;N=72
class Film:
  def __init__(s,w,h,k,n=N):
    s.k=k;s.w,s.h=round(w*k),round(h*k);s.f=[np.zeros((s.h,s.w,4),np.float32) for _ in range(n)] # premultiplied
  def over(s,i,x0,y0,p):
    f=s.f[i];h,w=p.shape[:2];a,b=max(0,y0),max(0,x0);c,d=min(s.h,y0+h),min(s.w,x0+w)
    if c<=a or d<=b:return
    q=p[a-y0:c-y0,b-x0:d-x0];r=f[a:c,b:d];r[...]=q+r*(1-q[...,3:4])
  def drop(s,i,x,y,a,b,al=1.,tilt=0.,free=False):
    """a drop of half-width a, half-height b (design units); free: in the air, no shadow on what is behind"""
    k=s.k;R=int(max(a,b)*k*1.5+4);cx,cy=x*k,y*k;x0,y0=int(cx)-R,int(cy)-R;S=3
    g=(np.arange(2*R*S)+.5)/S;X,Y=np.meshgrid(g+x0-cx,g+y0-cy);X=X/(a*k);Y=Y/(b*k)
    c,t=np.cos(tilt),np.sin(tilt);X,Y=X*c+Y*t,-X*t+Y*c
    sh=1-.24*np.clip(-Y,0,1)*(1 if b>a*1.05 else 0);X=X/sh # narrower on top when it hangs
    r2=X*X+Y*Y;r=np.sqrt(r2);px=1.3/(min(a,b)*k)
    ins=np.clip((1-r)/px+.5,0,1);z=np.sqrt(np.clip(1-r2,0,1))
    L=-.45*X-.8*Y                                  # towards the light, up and to the left
    dark=(.10+.60*np.clip(L,0,1)**1.4*(1-z)**.5+.30*np.clip(r-.72,0,1)/.28*(.4+.6*np.clip(L+.2,0,1)))
    lit=1.05*np.clip(-L-.18,0,1)**1.4*(1-.55*z)+.10         # the light gathered at the far side
    spec=np.exp(-(((X+.36)/.17)**2+((Y+.42)/.13)**2)/1.)+.5*np.exp(-(((X-.42)/.12)**2+((Y-.5)/.08)**2))
    white=np.clip(lit+spec,0,1);dk=np.clip(dark,0,.85)*(1-white)
    alp=(white+dk)*ins
    if not free:
      d=np.sqrt((X-.10)**2+(Y-.26)**2);shd=.34*np.clip((1.18-d)/.5,0,1)*(1-ins);alp=alp+shd
    P=np.zeros(X.shape+(4,),np.float32);P[...,0]=white*ins*.97+dk*ins*.10;P[...,1]=white*ins*.99+dk*ins*.13;P[...,2]=white*ins+dk*ins*.2;P[...,3]=alp
    P=P.reshape(2*R,S,2*R,S,4).mean((1,3))*al;s.over(i,x0,y0,P)
  def ring(s,i,x,y,rx,ry,th,al):
    k=s.k;R=int(rx*k+4);Q=int(ry*k+4);x0,y0=int(x*k)-R,int(y*k)-Q;S=2
    X,Y=np.meshgrid((np.arange(2*R*S)+.5)/S+x0-x*k,(np.arange(2*Q*S)+.5)/S+y0-y*k)
    q=np.sqrt((X/(rx*k))**2+(Y/(ry*k))**2);d=(q-1)*ry*k/(th*k)
    hi=np.exp(-(d*1.6)**2);lo=np.exp(-((d+1.25)*1.3)**2)*.55   # a bright crest and the dark hollow inside it
    face=.55+.45*np.clip(-Y/(ry*k),-1,1);w=hi*face;b=lo*(1-w)
    P=np.dstack([w*.93+b*.05,w*.97+b*.09,w+b*.14,w+b]).astype(np.float32);P=P.reshape(2*Q,S,2*R,S,4).mean((1,3))*al;s.over(i,x0,y0,P)
  def save(s,name,q=50,fps=FPS,aq=60):
    F=[]
    for f in s.f:
      a=np.clip(f[...,3:],0,1);c=np.where(a>.004,f[...,:3]/np.maximum(a,.004),.9);F.append(Image.fromarray((np.dstack([np.clip(c,0,1),a])*255).astype(np.uint8)))
    F[0].save(A+name,save_all=True,append_images=F[1:],duration=round(1000/fps),loop=0,quality=q,alpha_quality=aq,method=4);return F
G=560.
def fly(f,i0,x,y,vx,vy,r,n,life=.5):
  for j in range(int(life*FPS)):
    t=j/FPS;v=np.hypot(vx,vy+G*t);st=1+min(1.2,v/260);f.drop((i0+j)%n,x+vx*t,y+vy*t+G*t*t/2,r/st**.4,r*st**.6,al=1-(t/life)**4,tilt=np.arctan2(-vx,vy+G*t) if v>40 else 0,free=True)
def hit(f,i0,x,y,rng,n,s=1.,surf=True):
  """a raindrop strikes: a thin crown opens and little drops fly"""
  for j in range(6):
    u=(j+1)/6;f.ring((i0+j)%n,x,y+.6*u,1.2+5.2*s*u,.5+1.5*s*u,.42,.95*(1-u)**.8)
  for _ in range(rng.integers(4,7)):
    fly(f,i0+1,x+rng.uniform(-1,1),y-1,rng.uniform(-62,62)*s,rng.uniform(-105,-45)*s,rng.uniform(.45,.95)*s,n,rng.uniform(.26,.42))
def bead(seed,name):
  rng=np.random.default_rng(seed);W,H=84,150;CX,CY,R=42,44,25;f=Film(W,H,2.6)
  # drops that stay: many small, a few large, thinned towards the edge of the bead
  st=[]
  for _ in range(600):
    if len(st)>=32:break
    r=rng.choice([rng.uniform(.6,1.1),rng.uniform(1.2,2.),rng.uniform(2.3,3.7)],p=[.52,.30,.18]);a=rng.uniform(0,6.283);d=R*np.sqrt(rng.uniform(0,.86))
    x,y=d*np.cos(a),d*np.sin(a)
    if all(np.hypot(x-q[0],y-q[1])>(r+q[2])*1.35 for q in st):st.append((x,y,r))
  runs=[]
  for j,(x0,T0) in enumerate(((rng.uniform(-13,-5),0),(rng.uniform(4,13),37))):
    # grows near the top, lets go, runs down the curve of the bead, gathers below, falls
    for i in range(N):
      t=((i-T0)%N)/FPS;r=3.2
      if t<.75: u=t/.75;y=-14;rr=.5+(r-.5)*u;st_=1
      elif t<1.5: u=(t-.75)/.75;y=-14+(R-1.5+14)*(u*u*.75+u*.25);rr=r;st_=1+.55*np.sin(3.14*u)
      elif t<2.1: u=(t-1.5)/.6;y=R-1.5+1.6*u;rr=r*(1+.1*u);st_=1+.35*u
      else: 
        q=t-2.1;y=R+.2+G*.55*q*q;rr=r*.95;st_=1.3
      m=np.clip(y/R,-1,1);x=x0*(np.sqrt(max(0,1-min(1,m*m)))**.8 if y>0 else 1)
      if t>=1.5:x=x0*.08
      al=1 if y<70 else max(0,1-(y-70)/25)
      runs.append((i,x,y,rr*(1/st_**.4),rr*st_**.6,al,t>=2.1,j))
  path={(i,j):(x,y) for i,x,y,_,_,_,fr,j in runs}
  for x,y,r in st:
    # a runner takes the drops on its way; they gather again
    gone=None
    for j in(0,1):
      for i in range(N):
        px,py=path[(i,j)]
        if py<R and np.hypot(px-x,py-y)<r+3: gone=i if gone is None else gone;break
    fx=max(.5,np.sqrt(max(0,1-(x/R)**2)));fy=max(.55,np.sqrt(max(0,1-(y/R)**2)))
    for i in range(N):
      k=1.
      if gone is not None: dt=((i-gone)%N)/FPS;k=0 if dt<.25 else min(1,.25+(dt-.25)/1.5)
      if k>0:f.drop(i,CX+x,CY+y,r*k*fx**.5,r*k*fy**.5*1.06)
  for i,x,y,a,b,al,fr,_ in runs:
    if al>0:f.drop(i,CX+x,CY+y,a,b,al=al,free=fr or y>R-2)
  for T in(6,31,55):
    o=rng.uniform(-13,13);hit(f,T+int(rng.integers(0,5)),CX+o,CY-np.sqrt(R*R-o*o),rng,N)
  return f.save(name)
def tassel(name):
  # threads up: a fan 100 wide at the top (y 14), 22 wide at the neck (y 104)
  rng=np.random.default_rng(12);W,H=128,170;CX=64;f=Film(W,H,2.6)
  half=lambda y:11+39*np.clip((104-y)/90,0,1)**1.25
  top=lambda u:14+11*u*u
  st=[]
  for _ in range(900):
    if len(st)>=44:break
    u=rng.uniform(-.92,.92);y=rng.uniform(top(u)+1,100);r=rng.choice([rng.uniform(.8,1.3),rng.uniform(1.5,2.5)],p=[.6,.4]);x=u*half(y)
    if all(np.hypot(x-q[0],y-q[1])>(r+q[2])*1.5 for q in st):st.append((x,y,r,u))
  R=[(-.75,0),(.5,9),(-.3,22),(.85,31),(.1,44),(-.55,55),(.32,63)]
  P={}
  for j,(u,T0) in enumerate(R):
    for i in range(N):
      t=((i-T0)%N)/FPS;y0=top(u)+1
      if t<.55:y=y0;r=.8+2.2*t/.55;s=1.15
      else:
        q=t-.55;y=y0+16*q+30*q*q;r=3.;s=1.45
      P[(i,j)]=(u*half(y),y,r,s)
  for x,y,r,u in st:
    gone=None
    for j in range(len(R)):
      for i in range(N):
        a=P[(i,j)]
        if a[1]<104 and np.hypot(a[0]-x,a[1]-y)<r+2.4:gone=i;break
    for i in range(N):
      k=1.
      if gone is not None:dt=((i-gone)%N)/FPS;k=0 if dt<.2 else min(1,.25+(dt-.2)/1.4)
      if k>0:f.drop(i,CX+x,y,r*k*.9,r*k*1.15)
  for (i,j),(x,y,r,s) in P.items():
    if y<118:f.drop(i,CX+x,y,r/s**.5,r*s**.6,al=min(1,(118-y)/10),tilt=-np.arctan(R[j][0]*.42))
  for T in(3,17,29,41,58,66):
    u=rng.uniform(-.85,.85);hit(f,T,CX+u*50,top(u),rng,N,.95)
  return f.save(name)
def pool(name):
  # rain on the pool, in the photo's own perspective: small and close together far away
  rng=np.random.default_rng(5);n=48;W,H=306,210;f=Film(W,H,1.7,n)
  for j in range(270):
    d=rng.uniform(0,1)**1.35;y=6+d*198;s=.32+1.35*d;x=rng.uniform(0,W)
    if y<40 and(x<78-y*.9 or x>222+y*.5):continue      # the rocks at both sides
    if y<74 and x>228:continue
    T=int(rng.integers(0,n));L=int(rng.integers(13,19));big=rng.uniform(6.5,11.5)*s
    for q in range(L):
      u=(q+1)/L;e=1-(1-u)**1.7
      f.ring((T+q)%n,x,y,.7*s+big*e,(.7*s+big*e)*.34,(.42+.30*u)*s,.98*(1-u)**.8)
      if u>.28:
        e2=1-(1-(u-.28)/.72)**1.7;f.ring((T+q)%n,x,y,.5*s+big*.62*e2,(.5*s+big*.62*e2)*.34,.28*s,.75*(1-u)**.8)
    if s>.6:
      for q in range(6):                                # the little column that jumps up
        t=q/FPS;yy=y-(60*t-200*t*t)*s*1.1;f.drop((T+1+q)%n,x,yy-1.2*s,.8*s,1.6*s if q<3 else .95*s,al=1-q/9,free=True)
  return f.save(name,q=30,aq=45)
def bits():
  # what flies off at a tap: clusters of drops, spread by the app as they fly
  rng=np.random.default_rng(3)
  for m in range(3):
    f=Film(44,44,4,1)
    for _ in range(9):
      a,d=rng.uniform(0,6.28),rng.uniform(2,17);r=rng.uniform(.6,1.7);f.drop(0,22+d*np.cos(a),22+d*np.sin(a),r*.85,r*1.35,tilt=-np.cos(a)*.6,free=True)
    c=f.f[0];al=np.clip(c[...,3:],0,1);Image.fromarray((np.dstack([np.clip(c[...,:3]/np.maximum(al,.004),0,1),al])*255).astype(np.uint8)).save(A+f'spray_{m}.webp',quality=85)
if __name__=='__main__':
  B=[bead(s,f'wet_{i}.webp') for i,s in enumerate((2,8,21))];T=tassel('wet_tassel.webp');P=pool('rings.webp');bits()
  # look: on pearl, amber and a dark bead, enlarged
  O=Image.new('RGB',(1500,1180),'#4a5a6a');X=0
  for k,(b,F) in enumerate(zip(('pearl','amber','aqeeq'),B)):
    im=Image.open(f'/home/claude/daily-zikr-app/assets/beads/b_{b}.webp').convert('RGBA').resize((300,300),Image.LANCZOS)
    for z,i in enumerate((8,30)):
      O.paste(im,(500*k+15+z*240,(44-25)*6+0),im) if 0 else None
    fr=F[30].resize((504,900),Image.LANCZOS);O.paste(im,(500*k+102,114),im);O.paste(fr,(500*k,0),fr)
  t=Image.open('/home/claude/daily-zikr-app/assets/beads/t_pearl.webp').convert('RGBA');t=t.resize((230*2,394*2));O2=Image.new('RGB',(1500,800),'#55657a');O2.paste(t,(26,56),t);w=T[20].resize((512,680),Image.LANCZOS);O2.paste(w,(0,0),w)
  ph=Image.open(A+'wf_day.jpg').crop((0,934,864,1525)).resize((960,656));O2.paste(ph,(530,60));w=P[10].resize((960,656),Image.LANCZOS);O2.paste(w,(530,60),w)
  O.crop((0,0,1500,820)).save('/tmp/w1.jpg',quality=92);O2.save('/tmp/w2.jpg',quality=92)
