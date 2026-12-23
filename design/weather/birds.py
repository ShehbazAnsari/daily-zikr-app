import cv2,numpy as np,glob,json
from PIL import Image
O='/home/claude/mzt/design/mausam/';Z=1344/380
def load(k):
  im=cv2.imread(glob.glob(f'/tmp/claude-tool-results/*/mcp-creative-claw-blob-{k}*.jpg')[0])[...,::-1].astype(np.float32)
  # the render mixed up two colour standards; put it back (encoded 601, read as 709 or the reverse)
  def M(kr,kb):
    kg=1-kr-kb;return np.array([[kr,kg,kb],[-kr/(2*(1-kb)),-kg/(2*(1-kb)),.5],[.5,-kg/(2*(1-kr)),-kb/(2*(1-kr))]])
  a,b=M(.2126,.0722),M(.299,.114);best=None
  g=np.median(im[-40:,-60:].reshape(-1,3),0)
  for X,n in((np.eye(3),'none'),(np.linalg.inv(a)@b,'1'),(np.linalg.inv(b)@a,'2')):
    d=np.abs(X@g-[2,168,59]).sum()
    if best is None or d<best[0]:best=(d,X,n)
  print(g,best[2],best[1]@g);return (im@best[1].T.astype(np.float32)).clip(0,255)
def wire(c,wy):
  best=None
  lum=c[...,1]-np.maximum(c[...,0],c[...,2])
  cols=np.r_[2:22,-40:-2]
  for y in range(int(wy)-10,int(wy)+9):
    if y<4 or y>=c.shape[0]-3:continue
    v=np.median(lum[y,cols])-(np.median(lum[y-3,cols])+np.median(lum[y+2,cols]))/2
    if best is None or v<best[0]:best=(v,y)
  return best[1] if best and best[0]<-5 else None
def key(c,wy,fade=0,tol=15):
  c=c/255;r,g,b=c[...,0],c[...,1],c[...,2];ex=g-np.maximum(r,b)
  bgv=np.median(ex); a=np.clip(1-(ex-.03)/(bgv*.80-.03),0,1)
  BG=np.array([.008,.659,.231],np.float32)
  u=((c-(1-a[...,None])*BG)/np.maximum(a[...,None],.08)).clip(0,1)
  u[...,1]=np.minimum(u[...,1],np.maximum(u[...,0],u[...,2])*1.0)
  low=np.clip((.85-a)/.5,0,1); u[...,1]=u[...,1]*(1-low)+np.maximum(u[...,1],(u[...,0]+u[...,2])*.485)*low
  w=wy
  if w is not None and 4<w<c.shape[0]-6:
    t,l=w-3,w+4
    for y in range(t+1,l):
      f=(y-t)/(l-t); a[y]=np.minimum(a[t],a[l]) if True else 0; u[y]=u[t]*(1-f)+u[l]*f
  a[a<.06]=0
  n,lb,st,_=cv2.connectedComponentsWithStats((a>.25).astype(np.uint8))
  if n>1:
    k=1+np.argmax(st[1:,4]); near=cv2.dilate((lb==k).astype(np.uint8),np.ones((tol,tol))); keep=near.astype(bool)
    for j in range(1,n):
      if j!=k and near[lb==j].any(): keep|=cv2.dilate((lb==j).astype(np.uint8),np.ones((5,5))).astype(bool)
    a=a*keep
  if fade: a[:,:fade]*=np.linspace(0,1,fade)
  return (np.dstack([u,a])*255).astype(np.uint8)
s1,s2,s3,s4=[load(k) for k in('1798055892318','1798055892299','1798055892474','1798055892390')]
WY=553;feet=dict(sun=787.5,kin=498.8,fly=196.9)
def path(b,n):
  if b=='sun':x,y,oy=226+5.8*max(0,n-15),128-3.2*max(0,n-14),175
  if b=='kin':x,y,oy=143+6*max(0,n-9),max(62,132-3.6*max(0,n-8)),175
  if b=='fly':x,y,oy=61+5.4*max(0,n-22),128-2.6*max(0,n-24),230
  return x*Z-220,y*Z-oy
info={}
for b,S,N,h,sx in(('sun',s1,37,210,2),('kin',s2,42,210,1),('fly',s3,55,240,0)):
  C=[];A=[];off=0
  for n in range(N):
    x0,y0=path(b,n);c=S[n//7*h:n//7*h+h,n%7*264:n%7*264+264]
    g=.6*(WY-y0);w=wire(c,g+off);off=w-g if w is not None else off
    C.append(key(c,w,int(.6*max(0,-x0))+14 if b=='fly' and x0<-2 and n<24 else 0,3 if n<9 else 15));A.append([round(.6*(feet[b]-x0),1),round(g+off,1)])
  T=[]
  for n in range(27):
    c=s4[n//3*210:n//3*210+210,n%3*528+sx*176:n%3*528+sx*176+176];T.append(key(c,wire(s4[n//3*210:n//3*210+210,n%3*528:n%3*528+528],.6*(WY-106*Z)),0,3))
  sit=[round(.6*(feet[b]-18*Z)-sx*176,1),round(.6*(WY-106*Z),1)]
  rows=(N+6)//7; W=1848; H=rows*h+3*210; sh=np.zeros((H,W,4),np.uint8)
  for n,c in enumerate(C): sh[n//7*h:n//7*h+h,n%7*264:n%7*264+264]=c
  for n,c in enumerate(T): sh[rows*h+n//10*210:rows*h+n//10*210+210,n%10*176:n%10*176+176]=c
  Image.fromarray(sh).save(O+f'ch_{b}.webp',quality=80,method=4)
  info[b]=dict(n=N,h=h,at=A,sy=rows*h,sit=sit)
  bg=Image.new('RGBA',(W,H),(120,150,190,255));bg.alpha_composite(Image.fromarray(sh));bg.convert('RGB').save(f'/tmp/ch_{b}.jpg',quality=88)
json.dump(info,open('/tmp/birds.json','w'),separators=(',',':'));print({k:v['sit'] for k,v in info.items()},len(json.dumps(info)))
