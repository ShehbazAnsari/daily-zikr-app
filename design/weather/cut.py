import cv2,numpy as np,glob
im=cv2.imread(glob.glob('/tmp/claude-tool-results/*/mcp-creative-claw-blob-1798054397427*.jpg')[0]).astype(np.float32)/255
b,g,r=cv2.split(im); ex=g-np.maximum(b,r)
bg=np.median(ex[:100]); a=np.clip(1-(ex-.06)/(bg*.85-.06),0,1)
g2=np.minimum(g,np.maximum(b,r))
out=cv2.merge([b,g2,r])
BG=im[:60].reshape(-1,3).mean(0); 
u=(im-(1-a[...,None])*BG)/np.maximum(a[...,None],.05); u=np.clip(u,0,1); u[...,1]=np.minimum(u[...,1],np.maximum(u[...,0],u[...,2]))
rg=np.dstack([u,a]); rg=(rg*255).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats((rg[...,3]>40).astype(np.uint8))
ks=sorted(sorted(range(1,n),key=lambda k:-st[k][4])[:4],key=lambda k:st[k][0])
for i,k in enumerate(ks):
  x,y,w,h=st[k][:4]; m=cv2.dilate((l==k).astype(np.uint8),np.ones((5,5))); c=rg.copy(); c[...,3]*=m
  cv2.imwrite(f'b{i}.png',c[y-4:y+h+4,x-4:x+w+4]); print(i,x-4,y-4,w+8,h+8)
