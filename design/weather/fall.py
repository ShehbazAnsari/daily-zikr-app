import cv2,numpy as np,glob
O='/home/claude/mzt/design/mausam/'
T=[]
for s in ('1798054516293','1798054560099','1798054560315'):
  im=cv2.resize(cv2.imread(glob.glob(f'/tmp/claude-tool-results/*/mcp-creative-claw-blob-{s}*.jpg')[0]),(1842,2120),interpolation=cv2.INTER_CUBIC)
  for r in range(4):
    for c in range(6): T.append(im[r*530:r*530+530,c*307:c*307+307])
# where the video sits on the photo: match the still cliff
ph=cv2.imread(O+'wf_day.jpg'); f=T[0][4:316,4:303]
best=None
for k in np.arange(1.09,1.16,.0025):
  t=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
  m=cv2.matchTemplate(ph,t,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(m)
  if best is None or v>best[0]:best=(v,k,p)
print('fall',best)
g=T[0][324:526,4:303];b2=None
for k in np.arange(2.7,2.95,.01):
  t=cv2.resize(g,None,fx=k,fy=k); 
  if t.shape[1]>ph.shape[1]:break
  m=cv2.matchTemplate(ph,t,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(m)
  if b2 is None or v>b2[0]:b2=(v,k,p)
print('pool',b2)
np.save('/tmp/T.npy',np.array(T))
d=np.abs(np.diff(np.array(T)[:,:320].astype(np.int16),axis=0)).mean((1,2,3));print(d.round(1))
