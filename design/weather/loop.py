import cv2,numpy as np
from PIL import Image
O='/home/claude/mzt/design/mausam/'
T=np.load('/tmp/T.npy').astype(np.float32);N,X=60,12
L=T[X:X+N].copy()          # frames 12..71; the last 12 melt into 0..11, so 71 flows on to 12
for i in range(X):
  a=(i+1)/(X+1);a=a*a*(3-2*a); L[N-X+i]=T[N+i]*(1-a)+T[i]*a
L=L.clip(0,255)
# fall: photo-scale 1.125; tile covers the water and spray only
F=L[:,:320]; P=L[:,320:530]
# still cliff: where nothing moves keep the photo -> soft mask from motion
mo=F.std(0).mean(2); m=cv2.GaussianBlur((cv2.GaussianBlur(mo,(0,0),2)>5).astype(np.float32),(0,0),5)
H,W=320,307
ed=np.zeros((H,W),np.float32); ed[6:H-2,6:W-8]=1; 
fall_m=np.clip(m*1.6,0,1)
cv2.imwrite('/tmp/mask.png',np.hstack([fall_m*255,np.clip(mo*8,0,255)]))
np.savez('/tmp/L.npz',F=F.astype(np.uint8),P=P.astype(np.uint8),m=fall_m)
d=np.abs(np.diff(np.concatenate([L,L[:1]]),axis=0)).mean((1,2,3));print(d.round(1))
