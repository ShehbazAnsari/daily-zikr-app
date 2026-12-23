import cv2,numpy as np
from PIL import Image
O='/home/claude/mzt/design/mausam/'
z=np.load('/tmp/L.npz');F,P=z['F'],z['P'];N=60
m=np.zeros((320,307),np.uint8)
cv2.fillPoly(m,[np.array([(44,12),(110,12),(140,110),(158,225),(175,238),(290,238),(290,312),(52,312),(58,230),(48,90)])],255)
m=cv2.GaussianBlur(m,(0,0),6)
pm=np.zeros((210,307),np.float32);pm[:]=np.clip((np.arange(210)[:,None]-4)/14,0,1)
# night: same moving water, graded to the night photo by its own local colour
def reg(ph,s,y0,x0,w,h): # photo area under the tile, in tile pixels
  M=np.float32([[1/s[0],0,-x0/s[0]],[0,1/s[1],-y0/s[1]]]);return cv2.warpAffine(ph,M,(w,h),flags=cv2.INTER_AREA)
fg=(1.125,1.125),520*1.125+12,130*1.125; pg=(2.8125,2.8125),328*2.8125+12,0
def blur(a,s):return cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def pack(A,mask,geo,name,W,H,cols,q):
  for tm in('day','night'):
    ph=reg(cv2.imread(O+f'wf_{tm}.jpg'),geo[0],geo[1],geo[2],A.shape[2],A.shape[1])
    mean=A.astype(np.float32).mean(0); s=10
    lo=blur(ph,s)/np.maximum(blur(mean,s),4)
    S=np.zeros((H*((N+cols-1)//cols),W*cols,3),np.uint8)
    for i in range(N):
      f=A[i].astype(np.float32)
      if tm=='night': f=f*lo+ (0)
      else: f=f+blur(ph.astype(np.float32)-mean,s)
      S[i//cols*H:i//cols*H+H,i%cols*W:i%cols*W+W]=cv2.resize(f.clip(0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)
    Image.fromarray(S[...,::-1]).save(O+f'{name}_{tm}.webp',quality=q,method=4)
  Image.fromarray(np.dstack([np.full((H,W,3),255,np.uint8),cv2.resize(mask,(W,H))])).save(O+name+'_m.webp')
pack(F,m,fg,'fall',246,256,10,72)
pack(P,(pm*255).astype(np.uint8),pg,'pool',306,210,10,62)
