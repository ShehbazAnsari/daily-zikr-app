import sys,time
from lib import *
from post import grade
YAW={'salam':62};PIT={'qiyam':26,'ruku':74,'sajdah':62,'jalsa':24,'salam':6,'dua':12,'tasbeeh':26,'rising':6,'takbir':4}
LOW=('jalsa','dua','salam','tasbeeh','sajdah')
def shot(who,pose,night=False,w=760,h=400,aa=2):
    s=S(w,h,aa);sit=pose in LOW
    if sit: s.a('cam',.92,.95,3.35,-.36,.535,-.15,23)
    else: s.a('cam',.88,1.2,3.9,-.5,.92,-.15,29.8)
    light(s,night);masjid(s,night)
    (man if who=='m' else woman)(s,('w_'+pose) if who=='w' and pose in('qiyam','sajdah') else pose,yaw=YAW.get(pose,8),pitch=PIT[pose])
    if pose=='tasbeeh':
        c=V(.36,.42,.0);s.g(s.mat(hexc('#7A2E1E'),.9,.15),0)
        for i in range(24):
            a=i/24*2*math.pi;s.ell((c[0]+.05*math.sin(a)*.5,c[1]-.1+.1*math.cos(a)-.02,c[2]+.045*math.sin(a)),(.0105,.0105,.0105))
    im=s.render();return grade(im,[(.95,0,.62,1,.1,.2 if not night else .1)],vig=.4,warm=(1.03,1,.95) if not night else (1,1,1.04))
ALL=('qiyam','takbir','ruku','rising','sajdah','jalsa','salam','dua','tasbeeh')
def sheet(who,night,w=760,h=400,aa=3):
    ims=[shot(who,p,night,w,h,aa) for p in ALL];return np.concatenate([np.concatenate(ims[i:i+3],1) for i in(0,3,6)],0)
if __name__=='__main__':
    from PIL import Image
    for n in(0,1):
        for w in'mw':
            im=sheet(w,bool(n));Image.fromarray(im).save(f"/home/claude/daily-zikr-app/assets/ui/pray_{w}_{'night' if n else 'day'}.webp",quality=84,method=6);print(w,n,flush=True)
