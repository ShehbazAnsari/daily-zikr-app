from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math
def star(d,cx,cy,r,col,n=8,k=.62,w=0):
    p=[(cx+(r if i%2==0 else r*k)*math.cos(math.pi*i/n+math.pi/n/2*0),cy+(r if i%2==0 else r*k)*math.sin(math.pi*i/n)) for i in range(2*n)]
    d.polygon(p,fill=col) if not w else d.line(p+[p[0],p[1]],fill=col,width=w,joint='curve')
def wall():
    S=1024;im=Image.new('L',(S,S),70);d=ImageDraw.Draw(im);t=S//4
    for i in range(-1,5):
        for j in range(-1,5):
            cx,cy=i*t+t//2,j*t+t//2
            star(d,cx,cy,t*.5,200,8,.76,10);star(d,cx,cy,t*.27,215,8,.7,7)
            for a in range(4):
                x,y=cx+t/2*math.cos(a*math.pi/2+math.pi/4)*1.414,cy+t/2*math.sin(a*math.pi/2+math.pi/4)*1.414;star(d,x,y,t*.2,205,4,.5,7)
    im.filter(ImageFilter.GaussianBlur(1.6)).save('wall.png')
def rug():
    W,H=900,1500;im=Image.new('RGB',(W,H),'#5B1524');d=ImageDraw.Draw(im);g='#C9A24D';c='#EFE2C4';n='#1D2B4A'
    def band(m,w,col): d.rectangle([m,m,W-m,H-m],outline=col,width=w)
    band(0,26,c);band(34,8,g)
    d.rectangle([50,50,W-50,H-50],fill=n)
    for x in range(92,W-60,72):
        for y in(92,H-92): star(d,x,y,28,g,8,.55);star(d,x,y,13,'#8E2436',8,.6)
    for y in range(164,H-110,72):
        for x in(92,W-92): star(d,x,y,28,g,8,.55);star(d,x,y,13,'#8E2436',8,.6)
    d.rectangle([134,134,W-134,H-134],fill='#7A1D2F');band(134,7,g);band(150,4,c)
    # mihrab
    ax,ay=W/2,470;pts=[(210,H-190),(210,560)]
    for i in range(41):
        u=i/40;x=210+(W-420)*u;t=abs(2*u-1);pts.append((x,560-(1-t**1.7)*285-(max(0,1-t*5))*45))
    pts+=[(W-210,560),(W-210,H-190)];d.polygon(pts,fill='#A33246');d.line(pts+[pts[0]],fill=g,width=11);d.line([(x+(18 if x<W/2 else -18),y+20) for x,y in pts],fill=c,width=4)
    for r,col in((92,g),(76,n),(58,c),(40,'#8E2436'),(18,g)): star(d,W/2,860,r*1.35,col,8,.74)
    for y in(640,1090,1200): star(d,W/2,y,36,g,8,.55)
    d.line([(W/2,330),(W/2,520)],fill=g,width=5);d.ellipse([W/2-32,515,W/2+32,600],fill=g);d.ellipse([W/2-18,530,W/2+18,588],fill='#FFE7A8')
    for x in range(230,W-200,64):
        star(d,x,215,20,c,4,.4)
    a=np.asarray(im).astype(float);rn=np.random.RandomState(3);a*=(.93+.1*rn.rand(H,W))[...,None];Image.fromarray(np.clip(a,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)).save('rug.png')
wall();rug()
