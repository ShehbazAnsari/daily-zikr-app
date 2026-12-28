import sys;L=sys.argv[1:];sys.argv=['x','s','']
from comp8 import *
import time
a=[]
for it in L:
    n,*ts=it.split(':');r=Reel8(n)
    for t in ts:t0=time.time();x=r.draw(float(t));a.append(cv2.resize(x,(405,720),interpolation=cv2.INTER_AREA))
cv2.imwrite('/tmp/b.jpg',cv2.hconcat(a)[...,::-1]);print(round(time.time()-t0,3))
