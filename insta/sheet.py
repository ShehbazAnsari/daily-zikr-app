import sys,cv2,numpy as np
a=[int(x) for x in sys.argv[2].split(',')];c=int(sys.argv[3]);w=int(sys.argv[4]);h=w*5//4
s=np.full((-(-len(a)//c)*(h+8),c*(w+8),3),255,np.uint8)
for k,n in enumerate(a):s[k//c*(h+8):k//c*(h+8)+h,k%c*(w+8):k%c*(w+8)+w]=cv2.resize(cv2.imread(f'{sys.argv[1]}/{n:02d}.jpg'),(w,h),interpolation=cv2.INTER_AREA)
cv2.imwrite('/tmp/sheet.jpg',s,[1,90])
