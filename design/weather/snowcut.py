import cv2,numpy as np,glob
from PIL import Image
A='/home/claude/daily-zikr-app/assets/weather/'
im=cv2.imread(glob.glob('/tmp/claude-tool-results/*/mcp-creative-claw-blob-1798060439558*.jpg')[0])[...,::-1].astype(np.float32)/255
r,g,b=im[...,0],im[...,1],im[...,2];ex=b-r;bg=np.median(ex[:80])
a=np.clip(1-(ex-.10)/(bg*.86-.10),0,1)
BG=np.median(im[:80].reshape(-1,3),0)
u=((im-(1-a[...,None])*BG)/np.maximum(a[...,None],.12)).clip(0,1)
u[...,2]=np.minimum(u[...,2],u[...,1]*1.03+.01);u[...,1]=np.minimum(u[...,1],u[...,0]*1.03+.012);
u=1-(1-u)**1.45;u=u*.96+u.mean(2,keepdims=True)*.04;R=np.dstack([u,a]);R[...,3][a<.05]=0
def save(P,name,night=True):
  for n in((0,1) if night else(0,)):
    q=P.copy()
    if n:q[...,:3]*=np.array([.74,.80,.94])
    Image.fromarray((q.clip(0,1)*255).astype(np.uint8)).save(A+name+(('_night' if n else '_day') if night else '')+'.webp',quality=88)
def fit(box,sx,sy,W,H,cx,ty,bend=0,K=4):
  """box of the sheet, scaled, its middle at cx and its top at ty (design units)"""
  x0,y0,x1,y1=box;c=R[y0:y1,x0:x1].copy();c[...,:3]*=c[...,3:]
  yy,xx=np.mgrid[0:H*K,0:W*K].astype(np.float32);X=(xx+.5)/K;Y=(yy+.5)/K
  uu=(X-cx)/((x1-x0)*sx/2);mx=(X-cx)/sx+(x1-x0)/2;my=(Y-ty-bend*uu*uu)/sy
  s=1/(sx*K);c=cv2.GaussianBlur(c,(0,0),max(.01,s*.45))
  o=cv2.remap(c,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderValue=0)
  o[...,:3]/=np.maximum(o[...,3:],1e-3);return o
save(fit((105,215,600,550),.106,.074,64,64,32,.5),'cap_a');save(fit((690,240,1190,540),.106,.074,64,64,32,1.2),'cap_b')
save(fit((1245,335,1945,570),.148,.105,110,50,55,1,bend=11),'top')
for i,x in enumerate((425,665,890,1118,1820)):
  c=R[752:972,x-110:x+110];Image.fromarray((c.clip(0,1)*255).astype(np.uint8)).resize((132,132),Image.LANCZOS).save(A+f'clump_{i}.webp',quality=85)
# the puff of powder: soft noise in a round cloud
rng=np.random.default_rng(1);n=sum(cv2.resize(rng.random((k,k)).astype(np.float32),(160,160),interpolation=cv2.INTER_CUBIC)/2**j for j,k in enumerate((5,10,20,60)))
n=(n-n.min())/(n.max()-n.min());yy,xx=np.mgrid[0:160,0:160];d=np.hypot(xx-80,yy-80)/80;p=np.clip(1-d,0,1)**1.2*np.clip(n*1.7-.35,0,1)
Image.fromarray((np.dstack([np.ones_like(p)*.98,np.ones_like(p)*.99,np.ones_like(p),p*.9])*255).astype(np.uint8)).save(A+'powder.webp',quality=80)
O=Image.new('RGB',(1500,700),'#4a5a6a')
B='/home/claude/daily-zikr-app/assets/beads/'
for k,(b,c) in enumerate((('pearl','cap_a_day'),('amber','cap_b_night'),('aqeeq','cap_a_day'))):
  i=Image.open(B+f'b_{b}.webp').convert('RGBA').resize((250,250),Image.LANCZOS);O.paste(i,(20+k*330+35,60),i);j=Image.open(A+c+'.webp').resize((320,320));O.paste(j,(20+k*330,25),j)
t=Image.open(B+'t_pearl.webp').convert('RGBA').resize((460,788));O.paste(t,(1020,120),t);j=Image.open(A+'top_day.webp').resize((440,200));O.paste(j,(1030,120-88),j)
for i in range(5):
  j=Image.open(A+f'clump_{i}.webp').resize((150,150));O.paste(j,(20+i*160,420),j)
j=Image.open(A+'powder.webp');O.paste(j,(820,420),j)
O.save('/tmp/sn.jpg',quality=92)
