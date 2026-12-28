import cv2,numpy as np
def grade(im,shaft=None,vig=.32,bloom=.28,warm=(1.03,1,.96),con=1.06):
    h,w=im.shape[:2];f=im.astype(np.float32)/255
    s=cv2.resize(np.maximum(f-.72,0),(w//4,h//4),interpolation=cv2.INTER_AREA);b=cv2.resize(cv2.GaussianBlur(s,(0,0),w/90),(w,h))
    f=f+b*bloom*3
    if shaft:  # (x0,y0,x1,y1,width,strength) soft beam of light
        m=np.zeros((h//4,w//4),np.float32)
        for x0,y0,x1,y1,wd,st in shaft:
            p=np.array([[x0-wd*.35,y0],[x0+wd*.35,y0],[x1+wd,y1],[x1-wd,y1]],np.float32)*[w/4,h/4];t=np.zeros_like(m);cv2.fillPoly(t,[p.astype(np.int32)],1.0);g=np.linspace(1,.15,h//4)[:,None];m+=t*g*st
        m=cv2.resize(cv2.GaussianBlur(m,(0,0),w/110),(w,h))[...,None];f=f+m*np.array([1,.86,.58],np.float32)*(1-f*.55)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);r=((xx/w-.5)**2*1.1+(yy/h-.48)**2*1.3);f*=(1-vig*np.clip(r*2.6,0,1))[...,None]
    f=(np.clip(f,0,1)-.5)*con+.5;f*=np.array(warm,np.float32);return (np.clip(f,0,1)*255+.5).astype(np.uint8)
