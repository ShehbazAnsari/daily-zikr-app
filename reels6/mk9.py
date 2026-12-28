import sys,json,os;sys.path.insert(0,'/home/claude/vt')
from eng import *;from lines9 import L;import soundfile as sf
VOX,SP=2,float(__import__('os').environ.get('SP','1.06'))
log=json.load(open('v/log.json')) if os.path.exists('v/log.json') else {}
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else L):
    t=L[k]
    if len(sys.argv)<2 and log.get(k,[0,0,0,''])[3]==t:continue
    best=None
    for r in range(3):
        a,sr=sup(t,VOX,SP,12+4*r);x=hear(a,sr);c=cer(t,x)
        if best is None or c<best[0]:best=(c,a,sr,x)
        if c<.02:break
    c,a,sr,x=best;e=np.abs(a);i=np.where(e>.012)[0];a=a[max(0,i[0]-int(.03*sr)):i[-1]+int(.08*sr)]
    sf.write(f'v/{k}.wav',a,sr);log[k]=[round(c,2),round(len(a)/sr,2),x,t];json.dump(log,open('v/log.json','w'),ensure_ascii=False);print(k,log[k][:3],flush=True)
