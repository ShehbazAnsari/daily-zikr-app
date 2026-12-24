import json,math,random,subprocess,time,sys
import numpy as np,cv2
from PIL import Image,ImageDraw
M='/home/claude/mzt/design/mausam/';A='/home/claude/daily-zikr-app/assets/weather/'
import shutil
for f in('wf_day.jpg','wf_night.jpg','sn_day.jpg','sn_night.jpg'):shutil.copy(M+f,A+f)
# water: one soft-edged film each
for n,w,h,q in(('fall',246,256,62),('pool',306,210,50)):
  m=Image.open(M+n+'_m.webp').convert('RGBA').getchannel('A').resize((w,h))
  for tm in('day','night'):
    S=Image.open(M+f'{n}_{tm}.webp').convert('RGB');F=[]
    for i in range(60):
      c=S.crop((i%10*w,i//10*h,i%10*w+w,i//10*h+h)).convert('RGBA');c.putalpha(m);F.append(c)
    F[0].save(A+f'{n}_{tm}.webp',save_all=True,append_images=F[1:],duration=42,loop=0,quality=q,alpha_quality=60,method=4,minimize_size=False)
# clouds in three moods
c=Image.open(M+'cloud.webp').convert('RGBA');print('cloud',c.size)
c=c.resize((760,round(760*c.height/c.width)),Image.LANCZOS);a=np.array(c).astype(np.float32)
for k,t,o in(('fair',None,0),('dark',(38,46,62),.70),('night',(20,28,56),.72)):
  b=a.copy()
  if t: b[...,:3]=b[...,:3]*(1-o)+np.array(t)*o
  Image.fromarray(b.astype(np.uint8)).save(A+f'cloud_{k}.webp',quality=70,method=4)
print('cloud h',c.height)
# rain: streaks on a tile that repeats every 844 down (and 110 across, the slant)
random.seed(4);K=2
def rain(name,n,z0,z1,al):
  W,H,SL=620,844,110;im=np.zeros((H*K,W*K),np.uint8)
  for _ in range(n):
    x,y,z=random.uniform(0,W),random.uniform(0,H),random.uniform(z0,z1);L=12+30*z
    for oy in(-H,0,H):
      ox=-oy*SL/H
      cv2.line(im,(int((x+ox)*K*16),int((y+oy)*K*16)),(int((x+ox-L*SL/H)*K*16),int((y+oy+L)*K*16)),int(255*(al*(.5+.5*z))),max(1,round((.5+z*.8)*K*.8)),cv2.LINE_AA,4)
  Image.fromarray(np.dstack([np.full_like(im,222),np.full_like(im,234),np.full_like(im,252),im])).save(A+name,quality=60,method=4)
rain('rain_far.webp',69,.35,.7,.5);rain('rain_near.webp',31,.75,1,.72)
def snow(name,n,r0,r1,al):
  W,H=460,844;im=np.zeros((H*K,W*K),np.float32)
  for _ in range(n):
    x,y,r=random.uniform(0,W),random.uniform(0,H),random.uniform(r0,r1);lay=np.zeros((H*K,W*K),np.uint8)
    for ox in(0,):
      for oy in(-H,0,H):
        cv2.circle(lay,(int((x+ox)*K*16),int((y+oy)*K*16)),int(r*K*16),255,-1,cv2.LINE_AA,4)
    im=np.maximum(im,lay*random.uniform(al*.7,al))
  im=cv2.GaussianBlur(im,(0,0),.8).clip(0,255).astype(np.uint8)
  Image.fromarray(np.dstack([np.full_like(im,255)]*3+[im])).save(A+name,quality=60,method=4)
snow('snow_far.webp',61,.9,1.7,.7);snow('snow_near.webp',26,1.9,3.1,.95)
# birds: every cell the same size, flight first, then 19 sitting
d=json.load(open('/tmp/birds.json'));J={}
for k,v in d.items():
  S=Image.open(M+f'ch_{k}.webp').convert('RGBA');h=v['h'];n=v['n'];N=n+19;R=(N+6)//7
  O=Image.new('RGBA',(1848,R*h))
  O.paste(S.crop((0,0,1848,v['sy'])),(0,0))
  if n%7:O.paste(Image.new('RGBA',((7-n%7)*264,h)),(n%7*264,(n//7)*h))
  at=[[a[0],a[1]] for a in v['at']]
  dy=max(0,min(h-210,30)) if h>210 else 0
  for i in range(19):
    c=S.crop((i%10*176,v['sy']+i//10*210,i%10*176+176,v['sy']+i//10*210+210));j=n+i
    O.paste(c,(j%7*264,j//7*h+dy))
  O.save(A+f'bird_{k}.webp',quality=80,method=6);J[k]=dict(n=n,h=h,rows=R,at=at,sit=[v['sit'][0],v['sit'][1]+dy])
json.dump(J,open('/tmp/birds_app.json','w'),separators=(',',':'))
